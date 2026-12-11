const CommentDetails = require('../CommentDetails');

describe('a CommentDetails entities', () => {
  it('should throw error when payload did not contain needed property', () => {
    // Arrange
    const payload = {
      id: 'comment-123',
      username: 'dicoding',
    };

    // Action and Assert
    expect(() => new CommentDetails(payload)).toThrowError('COMMENT_DETAILS.NOT_CONTAIN_NEEDED_PROPERTY');
  });

  it('should throw error when payload did not meet data type specification', () => {
    // Arrange
    const payload = {
      id: 123,
      username: true,
      date: '2024-04-04',
      content: 'a comment',
      replies: [],
      likeCount: 0,
    };

    // Action & Assert
    expect(() => new CommentDetails(payload)).toThrowError('COMMENT_DETAILS.NOT_MEET_DATA_TYPE_SPECIFICATION');
  });

  it('should throw error when isLiked or isOwner is not a boolean', () => {
    // Arrange
    const payload = {
      id: 'comment-123',
      username: 'dicoding',
      date: '2024-04-04',
      content: 'a comment',
      replies: [],
      likeCount: 0,
      isLiked: 'true',
      isOwner: false,
    };
    // Action & Assert
    expect(() => new CommentDetails(payload)).toThrowError('COMMENT_DETAILS.NOT_MEET_DATA_TYPE_SPECIFICATION');
    expect(() => new CommentDetails({ ...payload, isLiked: false, isOwner: 1 }))
      .toThrowError('COMMENT_DETAILS.NOT_MEET_DATA_TYPE_SPECIFICATION');
  });
  it('should create commentDetails object correctly', () => {
    // Arrange
    const payload = {
      id: 'comment-123',
      username: 'dicoding',
      date: '2024-04-04',
      content: 'a comment',
      replies: [],
      likeCount: 0,
    };

    // Action
    const commentDetails = new CommentDetails(payload);

    // Assert
    expect(commentDetails.id).toEqual(payload.id);
    expect(commentDetails.username).toEqual(payload.username);
    expect(commentDetails.date).toEqual(payload.date);
    expect(commentDetails.content).toEqual(payload.content);
    expect(commentDetails.replies).toEqual(payload.replies);
    expect(commentDetails.likeCount).toEqual(payload.likeCount);
    expect(commentDetails.isLiked).toEqual(false);
    expect(commentDetails.isOwner).toEqual(false);
  });
  it('should create commentDetails object with isLiked and isOwner when given', () => {
    // Arrange
    const payload = {
      id: 'comment-123',
      username: 'dicoding',
      date: '2024-04-04',
      content: 'a comment',
      replies: [],
      likeCount: 1,
      isLiked: true,
      isOwner: true,
    };
    // Action
    const commentDetails = new CommentDetails(payload);
    // Assert
    expect(commentDetails.isLiked).toEqual(true);
    expect(commentDetails.isOwner).toEqual(true);
  });
});