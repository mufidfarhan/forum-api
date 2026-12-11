const ThreadSummary = require('../../../Domains/threads/entities/ThreadSummary');

class GetThreadsUseCase {
  constructor({ threadRepository }) {
    this._threadRepository = threadRepository;
  }

  async execute() {
    const threads = await this._threadRepository.getThreads();

    return threads.map((thread) => new ThreadSummary({
      id: thread.thread_id,
      title: thread.thread_title,
      username: thread.thread_username,
      date: thread.thread_date,
      commentCount: Number(thread.thread_comment_count),
    }));
  }
}

module.exports = GetThreadsUseCase;