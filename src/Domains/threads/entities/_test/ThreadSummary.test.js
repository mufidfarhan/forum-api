const ThreadSummary = require('../ThreadSummary');

describe('a ThreadSummary entities', () => {
  it('should throw error when payload did not contain needed property', () => {
    // Arrange
    const payload = {
      id: 'thread-123',
      title: 'a thread',
    };

    // Action and Assert
    expect(() => new ThreadSummary(payload)).toThrowError('THREAD_SUMMARY.NOT_CONTAIN_NEEDED_PROPERTY');
  });

  it('should thow error when payload did not meet data type specification', () => {
    // Arrange
    const payload = {
      id: 123,
      title: 'a thread',
      username: 'dicoding',
      date: '2024-04-04',
      commentCount: '2',
    };

    // Action and Assert
    expect(() => new ThreadSummary(payload)).toThrowError('THREAD_SUMMARY.NOT_MEET_DATA_TYPE_SPECIFICATION');
  });

  it('should create threadSummary object correctly', () => {
    // Arrange
    const payload = {
      id: 'thread-123',
      title: 'a thread',
      username: 'dicoding',
      date: '2024-04-04',
      commentCount: 0,
    };

    // Action
    const threadSummary = new ThreadSummary(payload);

    // Assert
    expect(threadSummary.id).toEqual(payload.id);
    expect(threadSummary.title).toEqual(payload.title);
    expect(threadSummary.username).toEqual(payload.username);
    expect(threadSummary.date).toEqual(payload.date);
    expect(threadSummary.commentCount).toEqual(payload.commentCount);
  });
});