const AddThreadUseCase = require('../../../../Applications/use_case/threads/AddThreadUseCase');
const GetThreadUseCase = require('../../../../Applications/use_case/threads/GetThreadUseCase');
const GetThreadsUseCase = require('../../../../Applications/use_case/threads/GetThreadsUseCase');

class ThreadsHandler {
  constructor(container) {
    this._container = container;

    this.postThreadHandler = this.postThreadHandler.bind(this);
    this.getThreadByIdHandler = this.getThreadByIdHandler.bind(this);
    this.getThreadsHandler = this.getThreadsHandler.bind(this);
  }

  async postThreadHandler(request, h) {
    const addThreadUseCase = this._container.getInstance(AddThreadUseCase.name);

    const { id: credentialId } = request.auth.credentials;

    const addedThread = await addThreadUseCase.execute(request.payload, credentialId);

    const response = h.response({
      status: 'success',
      data: {
        addedThread,
      },
    });
    response.code(201);
    return response;
  }

  async getThreadByIdHandler(request, h) {
    const getThreadUseCase = this._container.getInstance(GetThreadUseCase.name);

    const { threadId } = request.params;

    const userId = request.auth.isAuthenticated ? request.auth.credentials.id : null;
    const thread = await getThreadUseCase.execute(threadId, userId);

    const response = h.response({
      status: 'success',
      data: {
        thread,
      },
    });
    response.code(200);
    return response;
  }

  async getThreadsHandler(request, h) {
    const getThreadsUseCase = this._container.getInstance(GetThreadsUseCase.name);
    const threads = await getThreadsUseCase.execute();

    const response = h.response({
      status: 'success',
      data: {
        threads,
      },
    });
    response.code(200);
    return response;
  }
}

module.exports = ThreadsHandler;
