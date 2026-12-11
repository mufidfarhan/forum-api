const createServer = require('../createServer');

describe('HTTP server', () => {
  it('should response 404 when request unregistered route', async () => {
    // Arrange
    const server = await createServer({});

    // Action
    const response = await server.inject({
      method: 'GET',
      url: '/unregisteredRoute',
    });

    // Assert
    expect(response.statusCode).toEqual(404);
  });

  it('should handle server error correctly', async () => {
    // Arrange
    const requestPayload = {
      username: 'dicoding',
      fullname: 'Dicoding Indonesia',
      password: 'super_secret',
    };
    const server = await createServer({}); // fake injection

    // Action
    const response = await server.inject({
      method: 'POST',
      url: '/users',
      payload: requestPayload,
    });

    // Assert
    const responseJson = JSON.parse(response.payload);
    expect(response.statusCode).toEqual(500);
    expect(responseJson.status).toEqual('error');
    expect(responseJson.message).toEqual('terjadi kegagalan pada server kami');
  });

  describe('when GET /', () => {
    it('should return 200 and hello world', async () => {
      // Arrange
      const server = await createServer({});

      // Action
      const response = await server.inject({
        method: 'GET',
        url: '/',
      });

      // Assert
      const responseJson = JSON.parse(response.payload);
      expect(response.statusCode).toEqual(200);
      expect(responseJson.value).toEqual('Hello world!');
    });
  });

  describe('CORS', () => {
    const originalCorsOrigin = process.env.CORS_ORIGIN;

    // config dibaca saat modul dimuat, jadi modul dimuat ulang untuk tiap nilai CORS_ORIGIN
    const createServerWithCorsOrigin = async (corsOrigin) => {
      process.env.CORS_ORIGIN = corsOrigin;
      jest.resetModules();
      // eslint-disable-next-line global-require
      return require('../createServer')({});
    };

    afterEach(() => {
      if (originalCorsOrigin === undefined) {
        delete process.env.CORS_ORIGIN;
      } else {
        process.env.CORS_ORIGIN = originalCorsOrigin;
      }
    });

    it('should add CORS headers when the origin is allowed', async () => {
      // Arrange
      const server = await createServerWithCorsOrigin('https://forum-app.vercel.app');

      // Action
      const response = await server.inject({
        method: 'GET',
        url: '/',
        headers: { origin: 'https://forum-app.vercel.app' },
      });

      // Assert
      expect(response.statusCode).toEqual(200);
      expect(response.headers['access-control-allow-origin']).toEqual('https://forum-app.vercel.app');
      expect(response.headers['access-control-allow-credentials']).toBeUndefined();
      expect(response.headers.vary).toContain('origin');
    });

    it('should add CORS headers to error responses', async () => {
      // Arrange
      const server = await createServerWithCorsOrigin('https://forum-app.vercel.app');

      // Action
      const response = await server.inject({
        method: 'POST',
        url: '/threads',
        headers: { origin: 'https://forum-app.vercel.app' },
        payload: { title: 'judul', body: 'isi' },
      });

      // Assert
      expect(response.statusCode).toEqual(401);
      expect(response.headers['access-control-allow-origin']).toEqual('https://forum-app.vercel.app');
    });

    it('should not add CORS headers when the origin is not allowed', async () => {
      // Arrange
      const server = await createServerWithCorsOrigin('https://forum-app.vercel.app');

      // Action
      const response = await server.inject({
        method: 'GET',
        url: '/',
        headers: { origin: 'https://evil.example.com' },
      });

      // Assert
      expect(response.statusCode).toEqual(200);
      expect(JSON.parse(response.payload).value).toEqual('Hello world!');
      expect(response.headers['access-control-allow-origin']).toBeUndefined();
    });

    it.each([
      ['GET', '/threads'],
      ['POST', '/threads'],
      ['PUT', '/threads/thread-123/comments/comment-123/likes'],
      ['DELETE', '/threads/thread-123/comments/comment-123'],
    ])('should answer %s preflight for an allowed origin with the headers used by the frontend', async (method, url) => {
      // Arrange
      const server = await createServerWithCorsOrigin('https://forum-app.vercel.app');

      // Action
      const response = await server.inject({
        method: 'OPTIONS',
        url,
        headers: {
          origin: 'https://forum-app.vercel.app',
          'access-control-request-method': method,
          'access-control-request-headers': 'authorization,content-type',
        },
      });

      // Assert
      expect(response.statusCode).toEqual(204);
      expect(response.headers['access-control-allow-origin']).toEqual('https://forum-app.vercel.app');
      expect(response.headers['access-control-allow-methods']).toContain(method);
      expect(response.headers['access-control-allow-headers'].toLowerCase()).toContain('authorization');
      expect(response.headers['access-control-allow-headers'].toLowerCase()).toContain('content-type');
      expect(response.headers['access-control-allow-credentials']).toBeUndefined();
    });
    it('should not grant preflight for an origin that is not allowed', async () => {
      // Arrange
      const server = await createServerWithCorsOrigin('https://forum-app.vercel.app');

      // Action
      const response = await server.inject({
        method: 'OPTIONS',
        url: '/threads',
        headers: {
          origin: 'https://evil.example.com',
          'access-control-request-method': 'DELETE',
          'access-control-request-headers': 'authorization',
        },
      });

      // Assert
      expect(response.headers['access-control-allow-origin']).toBeUndefined();
      expect(response.headers['access-control-allow-methods']).toBeUndefined();
    });

    it('should accept several origins separated by commas and ignore spaces and trailing slashes', async () => {
      // Arrange
      const server = await createServerWithCorsOrigin(' http://localhost:5173 , https://forum-app.vercel.app/ ');

      // Action
      const localResponse = await server.inject({
        method: 'GET',
        url: '/',
        headers: { origin: 'http://localhost:5173' },
      });
      const vercelResponse = await server.inject({
        method: 'GET',
        url: '/',
        headers: { origin: 'https://forum-app.vercel.app' },
      });

      // Assert
      expect(localResponse.headers['access-control-allow-origin']).toEqual('http://localhost:5173');
      expect(vercelResponse.headers['access-control-allow-origin']).toEqual('https://forum-app.vercel.app');
    });

    it('should not enable CORS when CORS_ORIGIN is empty', async () => {
      // Arrange
      const server = await createServerWithCorsOrigin('');

      // Action
      const response = await server.inject({
        method: 'GET',
        url: '/',
        headers: { origin: 'https://forum-app.vercel.app' },
      });

      // Assert
      expect(response.statusCode).toEqual(200);
      expect(response.headers['access-control-allow-origin']).toBeUndefined();
    });
  });
});