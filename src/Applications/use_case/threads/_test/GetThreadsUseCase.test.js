/* eslint-disable camelcase */
const ThreadSummary = require('../../../../Domains/threads/entities/ThreadSummary');
const ThreadRepository = require('../../../../Domains/threads/ThreadRepository');
const GetThreadsUseCase = require('../GetThreadsUseCase');

describe('GetThreadsUseCase', () => {
  it('should orchestrating the get threads action correctly', async () => {
    // Arrange
    const mockThreadsFromDb = [
      {
        thread_id: 'thread-456',
        thread_title: 'Second Thread',
        thread_username: 'john',
        thread_date: '2025-01-02T00:00:00.000Z',
        thread_comment_count: '0',
      },
      {
        thread_id: 'thread-123',
        thread_title: 'First Thread',
        thread_username: 'dicoding',
        thread_date: '2025-01-01T00:00:00.000Z',
        thread_comment_count: '2',
      },
    ];

    /** creating dependency of use case */
    const mockThreadRepository = new ThreadRepository();

    /** mocking needed function */
    mockThreadRepository.getThreads = jest.fn()
      .mockImplementation(() => Promise.resolve(mockThreadsFromDb));

    /** creating use case instance */
    const getThreadsUseCase = new GetThreadsUseCase({
      threadRepository: mockThreadRepository,
    });

    // Action
    const threads = await getThreadsUseCase.execute();

    // Assert
    expect(mockThreadRepository.getThreads).toBeCalledTimes(1);
    expect(threads).toEqual([
      new ThreadSummary({
        id: 'thread-456',
        title: 'Second Thread',
        username: 'john',
        date: '2025-01-02T00:00:00.000Z',
        commentCount: 0,
      }),
      new ThreadSummary({
        id: 'thread-123',
        title: 'First Thread',
        username: 'dicoding',
        date: '2025-01-01T00:00:00.000Z',
        commentCount: 2,
      }),
    ]);
  });

  it('should return an empty array when there are no threads', async () => {
    // Arrange
    const mockThreadRepository = new ThreadRepository();
    mockThreadRepository.getThreads = jest.fn()
      .mockImplementation(() => Promise.resolve([]));

    const getThreadsUseCase = new GetThreadsUseCase({
      threadRepository: mockThreadRepository,
    });

    // Action
    const threads = await getThreadsUseCase.execute();

    // Assert
    expect(mockThreadRepository.getThreads).toBeCalledTimes(1);
    expect(threads).toEqual([]);
  });
});