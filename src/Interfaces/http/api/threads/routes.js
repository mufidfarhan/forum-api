const routes = (handler) => ([
  {
    method: 'POST',
    path: '/threads',
    handler: handler.postThreadHandler,
    options: {
      auth: 'forumapp_jwt',
    },
  },
  {
    method: 'GET',
    path: '/threads',
    handler: handler.getThreadsHandler,
  },
  {
    method: 'GET',
    path: '/threads/{threadId}',
    handler: handler.getThreadByIdHandler,
    options: {
      auth: {
        strategy: 'forumapp_jwt',
        mode: 'try',
      },
    },
  },
]);

module.exports = routes;
