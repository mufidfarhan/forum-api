const pool = require('../../database/postgres/pool');
const ThreadsTableTestHelper = require('../../../../tests/ThreadsTableTestHelper');
const container = require('../../container');
const createServer = require('../createServer');
const AuthenticationsTableTestHelper = require('../../../../tests/AuthenticationsTableTestHelper');
const UsersTableTestHelper = require('../../../../tests/UsersTableTestHelper');
const RequestTestHelper = require('../../../../tests/RequestTestHelper');

describe('/threads endpoint', () => {
  let accessToken;

  beforeAll(async () => {
    accessToken = await RequestTestHelper.addUserAndLogin({ username: 'dicoding' });
  });

  afterEach(async () => {
    await ThreadsTableTestHelper.cleanTable();
  });

  afterAll(async () => {
    await AuthenticationsTableTestHelper.cleanTable();
    await UsersTableTestHelper.cleanTable();
    await pool.end();
  });

  describe('when POST /threads', () => {
    it('should response 201 and return the added thread', async () => {
      // Arrange
      const server = await createServer(container);
      const requestPayload = {
        title: 'A Thread',
        body: 'This is a thread',
      };

      // Action
      const response = await server.inject({
        method: 'POST',
        url: '/threads',
        payload: requestPayload,
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      // Assert
      const responseJson = JSON.parse(response.payload);
      expect(response.statusCode).toEqual(201);
      expect(responseJson.status).toEqual('success');
      expect(responseJson.data.addedThread).toBeDefined();
    });

    it('should response 401 when not authorized', async () => {
      // Arrange
      const server = await createServer(container);
      const requestPayload = {
        title: 'A Thread',
        body: 'This is a thread',
      };

      const wrongAccessToken = 'wrong_token';

      // Action
      const response = await server.inject({
        method: 'POST',
        url: '/threads',
        payload: requestPayload,
        headers: {
          Authorization: `Bearer ${wrongAccessToken}`,
        },
      });

      // Assert
      const responseJson = JSON.parse(response.payload);
      expect(response.statusCode).toEqual(401);
      expect(responseJson.error).toEqual('Unauthorized');
    });

    it('should response 400 when request payload not contain needed property', async () => {
      // Arrange
      const server = await createServer(container);
      const requestPayload = {
        body: 'This is a thread',
      };

      // Action
      const response = await server.inject({
        method: 'POST',
        url: '/threads',
        payload: requestPayload,
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      // Assert
      const responseJson = JSON.parse(response.payload);
      expect(response.statusCode).toEqual(400);
      expect(responseJson.status).toEqual('fail');
      expect(responseJson.message).toEqual('tidak dapat membuat thread baru karena properti yang dibutuhkan tidak ada');
    });

    it('should response 400 when request payload not meet data type specification', async () => {
      // Arrange
      const server = await createServer(container);
      const requestPayload = {
        title: 'A Thread',
        body: ['This is a thread'],
      };

      // Action
      const response = await server.inject({
        method: 'POST',
        url: '/threads',
        payload: requestPayload,
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      // Assert
      const responseJson = JSON.parse(response.payload);
      expect(response.statusCode).toEqual(400);
      expect(responseJson.status).toEqual('fail');
      expect(responseJson.message).toEqual('tidak dapat membuat thread baru karena tipe data tidak sesuai');
    });
  });

  describe('when GET /threads', () => {
    it('should response 200 with an empty list when there are no threads', async () => {
      // Arrange
      const server = await createServer(container);

      // Action
      const response = await server.inject({
        method: 'GET',
        url: '/threads',
      });

      // Assert
      const responseJson = JSON.parse(response.payload);
      expect(response.statusCode).toEqual(200);
      expect(responseJson.status).toEqual('success');
      expect(responseJson.data.threads).toEqual([]);
    });

    it('should response 200 and return the threads without authentication', async () => {
      // Arrange
      const server = await createServer(container);
      const olderThreadId = await RequestTestHelper.addThread({ title: 'Older Thread' }, accessToken);
      await new Promise((resolve) => setTimeout(resolve, 5));
      const newerThreadId = await RequestTestHelper.addThread({ title: 'Newer Thread' }, accessToken);
      const commentId = await RequestTestHelper.addComment({}, accessToken, newerThreadId);
      await RequestTestHelper.addReply({}, accessToken, newerThreadId, commentId);

      // Action
      const response = await server.inject({
        method: 'GET',
        url: '/threads',
      });

      // Assert
      const responseJson = JSON.parse(response.payload);
      expect(response.statusCode).toEqual(200);
      expect(responseJson.status).toEqual('success');
      expect(responseJson.data.threads).toEqual([
        {
          id: newerThreadId,
          title: 'Newer Thread',
          username: 'dicoding',
          date: expect.any(String),
          commentCount: 1,
        },
        {
          id: olderThreadId,
          title: 'Older Thread',
          username: 'dicoding',
          date: expect.any(String),
          commentCount: 0,
        },
      ]);
    });
  });

  describe('when GET /threads/{threadId}', () => {
    let threadId;

    beforeAll(async () => {
      threadId = await RequestTestHelper.addThread({}, accessToken);
      await RequestTestHelper.addComment({}, undefined, threadId);
    });

    it('should response 200 if threadId valid', async () => {
      // Arrange
      const server = await createServer(container);

      // Action
      const response = await server.inject({
        method: 'GET',
        url: `/threads/${threadId}`,
      });

      // Assert
      const responseJson = JSON.parse(response.payload);
      expect(response.statusCode).toEqual(200);
      expect(responseJson.status).toEqual('success');
    });

    it('should response 404 when thread not exist', async () => {
      // Arrange
      const server = await createServer(container);

      // Action
      const response = await server.inject({
        method: 'GET',
        url: `/threads/${threadId}`,
      });

      // Assert
      const responseJson = JSON.parse(response.payload);
      expect(response.statusCode).toEqual(404);
      expect(responseJson.status).toEqual('fail');
      expect(responseJson.message).toEqual('Thread tidak ditemukan');
    });
  });
});