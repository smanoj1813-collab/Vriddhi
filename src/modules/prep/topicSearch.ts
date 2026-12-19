// A result must not restart the queue. Stop scheduling when the view changes.
export async function loadSearchTopics<T>(
  ids: string[], fetchTopics: (id: string) => Promise<T>,
  save: (id: string, topics: T) => void, cancelled: () => boolean,
) {
  const queue = [...new Set(ids)]
  let limited = false
  async function worker() {
    while (!limited && !cancelled()) {
      const id = queue.shift()
      if (!id) return
      try {
        const topics = await fetchTopics(id)
        if (!cancelled()) save(id, topics)
      } catch (err) {
        // Leave failures uncached. Never retry a throttled batch automatically.
        if ((err as { status?: number })?.status === 429) limited = true
      }
    }
  }
  await Promise.all([worker(), worker(), worker()])
}
