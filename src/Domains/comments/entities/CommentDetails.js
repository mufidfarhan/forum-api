class CommentDetails {
  constructor(payload) {
    this._verifyPayload(payload);

    const { id, username, date, content, replies, likeCount, isLiked = false, isOwner = false } = payload;

    this.id = id;
    this.username = username;
    this.date = date;
    this.replies = replies;
    this.content = content;
    this.likeCount = likeCount;
    this.isLiked = isLiked;
    this.isOwner = isOwner;
  }

  _verifyPayload({ id, username, date, content, replies, likeCount, isLiked = false, isOwner = false }) {
    if (!id || !username || !date || !content || !replies) {
      throw new Error('COMMENT_DETAILS.NOT_CONTAIN_NEEDED_PROPERTY');
    }

    if (typeof id !== 'string' || typeof username !== 'string' || typeof date !== 'string' || typeof content !== 'string' || typeof replies !== 'object' || typeof likeCount !== 'number' || typeof isLiked !== 'boolean' || typeof isOwner !== 'boolean') {
      throw new Error('COMMENT_DETAILS.NOT_MEET_DATA_TYPE_SPECIFICATION');
    }
  }
}

module.exports = CommentDetails;
