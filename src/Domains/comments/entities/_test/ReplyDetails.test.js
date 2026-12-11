const ReplyDetails = require('../ReplyDetails');

describe('a ReplyDetails entities', () => {
  it('should throw error when payload did not contain needed property', () => {
    // Arrange
    const payload = {
      id: 'comment-123',
      username: 'dicoding',
    };

    // Action and Assert
    expect(() => new ReplyDetails(payload)).toThrowError('REPLY_DETAILS.NOT_CONTAIN_NEEDED_PROPERTY');
  });

  it('should throw error when payload did not meet data type specification', () => {
    // Arrange
    const payload = {
      id: 123,
      username: true,
      date: '2024-04-04',
      content: 'a comment reply',
      likeCount: 0,
    };

    // Action & Assert
    expect(() => new ReplyDetails(payload)).toThrowError('REPLY_DETAILS.NOT_MEET_DATA_TYPE_SPECIFICATION');
  });

  it('should throw error when isLiked or isOwner is not a boolean', () => {
    // Arrange
    const payload = {
      id: 'reply-123',
      username: 'dicoding',
      date: '2024-04-04',
      content: 'a comment reply',
      likeCount: 0,
      isLiked: 'true',
      isOwner: false,
    };
    // Action & Assert
    expect(() => new ReplyDetails(payload)).toThrowError('REPLY_DETAILS.NOT_MEET_DATA_TYPE_SPECIFICATION');
    expect(() => new ReplyDetails({ ...payload, isLiked: false, isOwner: 1 }))
      .toThrowError('REPLY_DETAILS.NOT_MEET_DATA_TYPE_SPECIFICATION');
  });
  it('should create replyDetails object correctly', () => {
    // Arrange
    const payload = {
      id: 'comment-123',
      username: 'dicoding',
      date: '2024-04-04',
      content: 'a comment reply',
      likeCount: 0,
    };

    // Action
    const replyDetails = new ReplyDetails(payload);

    // Assert
    expect(replyDetails.id).toEqual(payload.id);
    expect(replyDetails.username).toEqual(payload.username);
    expect(replyDetails.date).toEqual(payload.date);
    expect(replyDetails.content).toEqual(payload.content);
    expect(replyDetails.likeCount).toEqual(payload.likeCount);
    expect(replyDetails.isLiked).toEqual(false);
    expect(replyDetails.isOwner).toEqual(false);
  });
  it('should create replyDetails object with isLiked and isOwner when given', () => {
    // Arrange
    const payload = {
      id: 'reply-123',
      username: 'dicoding',
      date: '2024-04-04',
      content: 'a comment reply',
      likeCount: 1,
      isLiked: true,
      isOwner: true,
    };
    // Action
    const replyDetails = new ReplyDetails(payload);
    // Assert
    expect(replyDetails.isLiked).toEqual(true);
    expect(replyDetails.isOwner).toEqual(true);
  });
});