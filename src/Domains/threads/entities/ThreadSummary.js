class ThreadSummary {
  constructor(payload) {
    this._verifyPayload(payload);

    const { id, title, username, date, commentCount } = payload;

    this.id = id;
    this.title = title;
    this.username = username;
    this.date = date;
    this.commentCount = commentCount;
  }

  _verifyPayload({ id, title, username, date, commentCount }) {
    if (!id || !title || !username || !date || commentCount === undefined || commentCount === null) {
      throw new Error('THREAD_SUMMARY.NOT_CONTAIN_NEEDED_PROPERTY');
    }

    if (typeof id !== 'string' || typeof title !== 'string' || typeof username !== 'string' || typeof date !== 'string' || typeof commentCount !== 'number') {
      throw new Error('THREAD_SUMMARY.NOT_MEET_DATA_TYPE_SPECIFICATION');
    }
  }
}

module.exports = ThreadSummary;