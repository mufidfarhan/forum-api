class ReplyDetails {
  constructor(payload) {
    this._verifyPayload(payload);

    const { id, username, date, content, likeCount, isLiked = false, isOwner = false } = payload;

    this.id = id;
    this.content = content;
    this.date = date;
    this.username = username;
    this.likeCount = likeCount;
    this.isLiked = isLiked;
    this.isOwner = isOwner;
  }

  _verifyPayload({ id, username, date, content, likeCount, isLiked = false, isOwner = false }) {

    if (!id || !username || !date || !content) {
      throw new Error('REPLY_DETAILS.NOT_CONTAIN_NEEDED_PROPERTY');
    }

    if (typeof id !== 'string' || typeof username !== 'string' || typeof date !== 'string' || typeof content !== 'string' || typeof likeCount !== 'number' || typeof isLiked !== 'boolean' || typeof isOwner !== 'boolean') {
      throw new Error('REPLY_DETAILS.NOT_MEET_DATA_TYPE_SPECIFICATION');
    }
  }
}

module.exports = ReplyDetails;
