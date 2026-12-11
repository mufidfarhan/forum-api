/* eslint-disable camelcase */
const ThreadDetails = require('../../../../Domains/threads/entities/ThreadDetails');
const ThreadRepository = require('../../../../Domains/threads/ThreadRepository');
const CommentRepository = require('../../../../Domains/comments/CommentRepository');
const GetThreadUseCase = require('../GetThreadUseCase');
const CommentDetails = require('../../../../Domains/comments/entities/CommentDetails');
const ReplyDetails = require('../../../../Domains/comments/entities/ReplyDetails');
const NotFoundError = require('../../../../Commons/exceptions/NotFoundError');

describe('GetThreadUseCase', () => {
  it('should orchestrating the get thread action correctly when there are comments', async () => {
    // Arrange
    const threadId = 'thread-123';

    const mockThreadsFromDb = [
      {
        thread_id: 'thread-123',
        thread_title: 'Thread Title',
        thread_body: 'Thread Body',
        thread_date: '2025-01-01',
        thread_username: 'dicoding',
        comment_id: 'comment-456',
      },
      {
        thread_id: 'thread-123',
        thread_title: 'Thread Title',
        thread_body: 'Thread Body',
        thread_date: '2025-01-01',
        thread_username: 'dicoding',
        comment_id: 'comment-789',
      },
    ];

    const mockCommentsFromDb = {
      'comment-456': [
        {
          comment_id: 'comment-456',
          comment_content: 'a comment',
          comment_username: 'dicoding',
          comment_date: '2025-01-01',
          comment_deleted: false,
          comment_like_count: '0',
          reply_id: 'reply-456',
          reply_content: 'a comment reply',
          reply_username: 'john',
          reply_date: '2025-01-01',
          reply_deleted: false,
          reply_like_count: '0',
        },
        {
          comment_id: 'comment-456',
          comment_content: 'a comment',
          comment_username: 'dicoding',
          comment_date: '2025-01-01',
          comment_deleted: false,
          comment_like_count: '0',
          reply_id: 'reply-789',
          reply_content: 'a comment reply',
          reply_username: 'dicoding',
          reply_date: '2025-01-01',
          reply_deleted: true,
          reply_like_count: '0',
        },
      ],
      'comment-789': [
        {
          comment_id: 'comment-789',
          comment_content: 'a comment',
          comment_username: 'dicoding',
          comment_date: '2025-01-01',
          comment_deleted: true,
          comment_like_count: '0',
          reply_id: null,
          reply_content: null,
          reply_username: null,
          reply_date: null,
          reply_deleted: null,
          reply_like_count: null,
        },
      ]
    };

    /** creating dependency of use case */
    const mockThreadRepository = new ThreadRepository();
    const mockCommentRepository = new CommentRepository();

    /** mocking needed function */
    mockThreadRepository.verifyThreadAvailability = jest.fn().mockImplementation(() => Promise.resolve());
    mockThreadRepository.getThreadById = jest.fn()
      .mockImplementation(() => Promise.resolve(mockThreadsFromDb));
    mockCommentRepository.getCommentById = jest.fn()
      .mockImplementation((commentId) => Promise.resolve(mockCommentsFromDb[commentId]));

    /** creating use case instance */
    const getThreadUseCase = new GetThreadUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });

    const mockThreadDetails = new ThreadDetails({
      id: 'thread-123',
      title: 'Thread Title',
      body: 'Thread Body',
      date: '2025-01-01',
      username: 'dicoding',
      comments: [
        new CommentDetails({
          id: 'comment-456',
          username: 'dicoding',
          date: '2025-01-01',
          replies: [
            new ReplyDetails({
              id: 'reply-456',
              content: 'a comment reply',
              date: '2025-01-01',
              username: 'john',
              likeCount: 0,
            }),
            new ReplyDetails({
              id: 'reply-789',
              content: '**balasan telah dihapus**',
              date: '2025-01-01',
              username: 'dicoding',
              likeCount: 0,
            }),
          ],
          content: 'a comment',
          likeCount: 0,
        }),
        new CommentDetails({
          id: 'comment-789',
          username: 'dicoding',
          date: '2025-01-01',
          replies: [],
          content: '**komentar telah dihapus**',
          likeCount: 0,
        }),
      ]
    });

    // Action
    const threadDetails = await getThreadUseCase.execute(threadId);

    // Assert
    expect(mockThreadRepository.verifyThreadAvailability).toBeCalledWith(threadId);
    expect(mockThreadRepository.getThreadById).toBeCalledWith(threadId);
    expect(mockCommentRepository.getCommentById).toBeCalledWith('comment-456', null);
    expect(mockCommentRepository.getCommentById).toBeCalledWith('comment-789', null);
    expect(mockCommentRepository.getCommentById).toHaveBeenCalledTimes(2);
    expect(threadDetails).toEqual(mockThreadDetails);
  });

  it('should pass viewer id and resolve isLiked and isOwner for comments and replies', async () => {
    // Arrange
    const threadId = 'thread-123';
    const userId = 'user-123';
    const threadRow = {
      thread_id: 'thread-123',
      thread_title: 'Thread Title',
      thread_body: 'Thread Body',
      thread_date: '2025-01-01',
      thread_username: 'dicoding',
    };
    const commentRow = {
      comment_date: '2025-01-01',
      comment_username: 'dicoding',
      comment_like_count: '1',
      reply_content: null,
      reply_username: null,
      reply_date: null,
      reply_deleted: null,
      reply_like_count: null,
    };
    const mockCommentsFromDb = {
      'comment-456': [
        {
          ...commentRow,
          comment_id: 'comment-456',
          comment_content: 'a comment',
          comment_deleted: false,
          comment_is_liked: true,
          comment_is_owner: true,
          reply_id: 'reply-456',
          reply_content: 'a comment reply',
          reply_username: 'john',
          reply_date: '2025-01-01',
          reply_deleted: false,
          reply_like_count: '2',
          reply_is_liked: true,
          reply_is_owner: false,
        },
        {
          ...commentRow,
          comment_id: 'comment-456',
          comment_content: 'a comment',
          comment_deleted: false,
          comment_is_liked: true,
          comment_is_owner: true,
          reply_id: 'reply-789',
          reply_content: 'second reply',
          reply_username: 'dicoding',
          reply_date: '2025-01-01',
          reply_deleted: false,
          reply_like_count: '0',
          reply_is_liked: false,
          reply_is_owner: true,
        },
      ],
      'comment-789': [
        {
          ...commentRow,
          comment_id: 'comment-789',
          comment_content: 'another comment',
          comment_deleted: false,
          comment_is_liked: false,
          comment_is_owner: false,
          reply_id: null,
          reply_is_liked: false,
          reply_is_owner: false,
        },
      ],
    };
    const mockThreadRepository = new ThreadRepository();
    const mockCommentRepository = new CommentRepository();
    mockThreadRepository.verifyThreadAvailability = jest.fn().mockImplementation(() => Promise.resolve());
    mockThreadRepository.getThreadById = jest.fn().mockImplementation(() => Promise.resolve([
      { ...threadRow, comment_id: 'comment-456' },
      { ...threadRow, comment_id: 'comment-789' },
    ]));
    mockCommentRepository.getCommentById = jest.fn()
      .mockImplementation((commentId) => Promise.resolve(mockCommentsFromDb[commentId]));
    const getThreadUseCase = new GetThreadUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });
    // Action
    const threadDetails = await getThreadUseCase.execute(threadId, userId);
    // Assert
    expect(mockCommentRepository.getCommentById).toBeCalledWith('comment-456', userId);
    expect(mockCommentRepository.getCommentById).toBeCalledWith('comment-789', userId);
    expect(threadDetails.comments).toEqual([
      new CommentDetails({
        id: 'comment-456',
        username: 'dicoding',
        date: '2025-01-01',
        replies: [
          new ReplyDetails({
            id: 'reply-456',
            content: 'a comment reply',
            date: '2025-01-01',
            username: 'john',
            likeCount: 2,
            isLiked: true,
            isOwner: false,
          }),
          new ReplyDetails({
            id: 'reply-789',
            content: 'second reply',
            date: '2025-01-01',
            username: 'dicoding',
            likeCount: 0,
            isLiked: false,
            isOwner: true,
          }),
        ],
        content: 'a comment',
        likeCount: 1,
        isLiked: true,
        isOwner: true,
      }),
      new CommentDetails({
        id: 'comment-789',
        username: 'dicoding',
        date: '2025-01-01',
        replies: [],
        content: 'another comment',
        likeCount: 1,
        isLiked: false,
        isOwner: false,
      }),
    ]);
    expect(threadDetails.comments[0].isLiked).toEqual(true);
    expect(threadDetails.comments[0].isOwner).toEqual(true);
    expect(threadDetails.comments[0].replies[0].isLiked).toEqual(true);
    expect(threadDetails.comments[0].replies[1].isOwner).toEqual(true);
  });
  it('should set isLiked and isOwner to false for deleted comments and replies', async () => {
    // Arrange
    const threadId = 'thread-123';
    const userId = 'user-123';
    const mockThreadRepository = new ThreadRepository();
    const mockCommentRepository = new CommentRepository();
    mockThreadRepository.verifyThreadAvailability = jest.fn().mockImplementation(() => Promise.resolve());
    mockThreadRepository.getThreadById = jest.fn().mockImplementation(() => Promise.resolve([
      {
        thread_id: 'thread-123',
        thread_title: 'Thread Title',
        thread_body: 'Thread Body',
        thread_date: '2025-01-01',
        thread_username: 'dicoding',
        comment_id: 'comment-456',
      },
    ]));
    mockCommentRepository.getCommentById = jest.fn().mockImplementation(() => Promise.resolve([
      {
        comment_id: 'comment-456',
        comment_content: 'a comment',
        comment_username: 'dicoding',
        comment_date: '2025-01-01',
        comment_deleted: true,
        comment_like_count: '1',
        comment_is_liked: true,
        comment_is_owner: true,
        reply_id: 'reply-456',
        reply_content: 'a comment reply',
        reply_username: 'dicoding',
        reply_date: '2025-01-01',
        reply_deleted: true,
        reply_like_count: '1',
        reply_is_liked: true,
        reply_is_owner: true,
      },
    ]));
    const getThreadUseCase = new GetThreadUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });
    // Action
    const threadDetails = await getThreadUseCase.execute(threadId, userId);
    // Assert
    const [comment] = threadDetails.comments;
    expect(comment.content).toEqual('**komentar telah dihapus**');
    expect(comment.isLiked).toEqual(false);
    expect(comment.isOwner).toEqual(false);
    expect(comment.replies[0].content).toEqual('**balasan telah dihapus**');
    expect(comment.replies[0].isLiked).toEqual(false);
    expect(comment.replies[0].isOwner).toEqual(false);
  });
  it('should orchestrating the get thread action correctly when there are no comments', async () => {
    // Arrange
    const threadId = 'thread-123';

    const mockThreadsFromDb = [
      {
        thread_id: 'thread-123',
        thread_title: 'Thread Title',
        thread_body: 'Thread Body',
        thread_date: '2025-01-01',
        thread_username: 'dicoding',
        comment_id: null,
      },
    ];

    /** creating dependency of use case */
    const mockThreadRepository = new ThreadRepository();
    const mockCommentRepository = new CommentRepository();

    /** mocking needed function */
    mockThreadRepository.verifyThreadAvailability = jest.fn().mockImplementation(() => Promise.resolve());
    mockThreadRepository.getThreadById = jest.fn()
      .mockImplementation(() => Promise.resolve(mockThreadsFromDb));

    /** creating use case instance */
    const getThreadUseCase = new GetThreadUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });

    const mockThreadDetails = new ThreadDetails({
      id: 'thread-123',
      title: 'Thread Title',
      body: 'Thread Body',
      date: '2025-01-01',
      username: 'dicoding',
      comments: []
    });

    // Action
    const threadDetails = await getThreadUseCase.execute(threadId);

    // Assert
    expect(mockThreadRepository.verifyThreadAvailability).toBeCalledWith(threadId);
    expect(mockThreadRepository.getThreadById).toBeCalledWith(threadId);
    expect(threadDetails).toEqual(mockThreadDetails);
  });

  it('should throw error when thread is not found', async () => {
    // Arrange
    const threadId = 'wrong-id';

    const mockThreadRepository = new ThreadRepository();
    const mockCommentRepository = new CommentRepository();

    mockThreadRepository.verifyThreadAvailability = jest.fn()
      .mockImplementation(() => {
        throw new NotFoundError('Thread tidak ditemukan');
      });

    const getThreadUseCase = new GetThreadUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });

    // Action
    await expect(getThreadUseCase.execute(threadId))
      .rejects.toThrowError(NotFoundError);

    // Assert
    expect(mockThreadRepository.verifyThreadAvailability).toBeCalledWith(threadId);
  });
});