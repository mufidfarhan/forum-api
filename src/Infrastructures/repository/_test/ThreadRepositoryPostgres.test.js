/* eslint-disable camelcase */
const ThreadTableTestHelper = require('../../../../tests/ThreadsTableTestHelper');
const NewThread = require('../../../Domains/threads/entities/NewThread');
const AddedThread = require('../../../Domains/threads/entities/AddedThread');
const pool = require('../../database/postgres/pool');
const ThreadRepositoryPostgres = require('../ThreadRepositoryPostgres');
const UsersTableTestHelper = require('../../../../tests/UsersTableTestHelper');
const NotFoundError = require('../../../Commons/exceptions/NotFoundError');
const CommentsTableTestHelper = require('../../../../tests/CommentsTableTestHelper');

describe('ThreadRepositoryPostgres', () => {
  const userId = 'user-123';

  beforeAll(async () => {
    await UsersTableTestHelper.addUser({ id: userId });
  });

  afterEach(async () => {
    await ThreadTableTestHelper.cleanTable();
  });

  afterAll(async () => {
    await UsersTableTestHelper.cleanTable();
    await pool.end();
  });

  describe('addThread function', () => {
    it('should persist new thread', async () => {
      // Arrange
      const newThread = new NewThread({
        title: 'A thread',
        body: 'this is a thread',
      });
      const fakeIdGenerator = () => '123';

      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool, fakeIdGenerator);

      // Action
      await threadRepositoryPostgres.addThread(newThread, userId);

      // Assert
      const threads = await ThreadTableTestHelper.findThreadById('thread-123');

      expect(threads).toHaveLength(1);
    });

    it('should return added thread correctly', async () => {
      // Arrange
      const newThread = new NewThread({
        title: 'A thread',
        body: 'this is a thread',
        owner: 'user-123',
      });
      const fakeIdGenerator = () => '123';

      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool, fakeIdGenerator);

      // Action
      const addedThread = await threadRepositoryPostgres.addThread(newThread, userId);

      // Assert
      expect(addedThread).toStrictEqual(new AddedThread({
        id: 'thread-123',
        title: 'A thread',
        body: 'this is a thread',
        owner: 'user-123',
      }));
    });
  });

  describe('getThreadById function', () => {
    it('should return thread data correctly', async () => {
      // Arrange
      await ThreadTableTestHelper.addThread({
        id: 'thread-234',
        title: 'A Thread',
        body: 'A thread body',
        owner: userId,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01',
      });

      await CommentsTableTestHelper.addComment({
        id: 'comment-123',
        userId: userId,
        threadId: 'thread-234',
        content: 'a comment',
        isDelete: false,
        parentId: null,
        createdAt: '2025-01-01',
        updatedAt: '2025-01-01',
      });

      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool, {});

      // Action
      const thread = await threadRepositoryPostgres.getThreadById('thread-234');

      // Assert
      expect(thread).toEqual([
        {
          thread_id: 'thread-234',
          thread_title: 'A Thread',
          thread_body: 'A thread body',
          thread_date: expect.any(String),
          thread_username: 'dicoding',
          comment_id: 'comment-123',
        }
      ]);
    });
  });

  describe('getThreads function', () => {
    it('should return empty array when there are no threads', async () => {
      // Arrange
      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool, {});

      // Action
      const threads = await threadRepositoryPostgres.getThreads();

      // Assert
      expect(threads).toEqual([]);
    });

    it('should return threads with owner username, newest first', async () => {
      // Arrange
      await ThreadTableTestHelper.addThread({
        id: 'thread-old',
        title: 'Old Thread',
        owner: userId,
        createdAt: '2025-01-01T00:00:00.000Z',
      });
      await ThreadTableTestHelper.addThread({
        id: 'thread-new',
        title: 'New Thread',
        owner: userId,
        createdAt: '2025-01-02T00:00:00.000Z',
      });
      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool, {});

      // Action
      const threads = await threadRepositoryPostgres.getThreads();

      // Assert
      expect(threads).toEqual([
        {
          thread_id: 'thread-new',
          thread_title: 'New Thread',
          thread_date: '2025-01-02T00:00:00.000Z',
          thread_username: 'dicoding',
          thread_comment_count: '0',
        },
        {
          thread_id: 'thread-old',
          thread_title: 'Old Thread',
          thread_date: '2025-01-01T00:00:00.000Z',
          thread_username: 'dicoding',
          thread_comment_count: '0',
        },
      ]);
    });

    it('should count top-level comments including deleted ones, but not replies', async () => {
      // Arrange
      await ThreadTableTestHelper.addThread({ id: 'thread-123', owner: userId });
      await CommentsTableTestHelper.addComment({
        id: 'comment-1',
        userId,
        threadId: 'thread-123',
      });
      await CommentsTableTestHelper.addComment({
        id: 'comment-2',
        userId,
        threadId: 'thread-123',
        isDelete: true,
      });
      await CommentsTableTestHelper.addComment({
        id: 'reply-1',
        userId,
        threadId: 'thread-123',
        parentId: 'comment-1',
      });
      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool, {});

      // Action
      const threads = await threadRepositoryPostgres.getThreads();

      // Assert
      expect(threads).toHaveLength(1);
      expect(threads[0].thread_comment_count).toEqual('2');
    });

    it('should return at most 50 threads', async () => {
      // Arrange
      for (let i = 0; i < 51; i += 1) {
        await ThreadTableTestHelper.addThread({
          id: `thread-${i}`,
          owner: userId,
          createdAt: new Date(Date.UTC(2025, 0, 1, 0, 0, i)).toISOString(),
        });
      }
      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool, {});

      // Action
      const threads = await threadRepositoryPostgres.getThreads();

      // Assert
      expect(threads).toHaveLength(50);
      expect(threads[0].thread_id).toEqual('thread-50');
      expect(threads[49].thread_id).toEqual('thread-1');
    });
  });

  describe('verifyThreadAvailability function', () => {
    it('should throw NotFoundError when thread is not found', async () => {
      // Arrange
      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool, {});

      // Action & Assert
      await expect(threadRepositoryPostgres.verifyThreadAvailability('wrong-id')).rejects.toThrowError(NotFoundError);
    });

    it('should not throw error when thread found', async () => {
      // Arrange
      const threadId = 'thread-123';
      await ThreadTableTestHelper.addThread({ id: threadId, userId: userId });

      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool, {});

      // Action & Assert
      await expect(threadRepositoryPostgres.verifyThreadAvailability(threadId)).resolves.not.toThrowError(NotFoundError);
    });
  });
});

