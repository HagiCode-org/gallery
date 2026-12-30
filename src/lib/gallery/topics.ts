// The home page's topics. A topic pairs feature films with picture albums: films join by the first word of their id,
// albums by the `topic` they name in config/albums.ts.

// A film whose first word is listed nowhere falls into the last topic, so a new film is never missing from the home page.
export const TOPICS = [
  { id: "overview", films: ["overview"] },
  { id: "agent", films: ["agent"] },
  { id: "proposal", films: ["proposal"] },
  { id: "session", films: ["session", "voice"] },
  { id: "automation", films: ["automation"] },
  { id: "monitor", films: ["monitor"] },
  { id: "views", films: ["views"] },
  { id: "knowledge", films: ["knowledge", "vault"] },
  { id: "project", films: ["project", "git"] },
  { id: "system", films: ["settings", "data", "cli", "platform", "help", "commerce"] },
] as const

export type TopicId = (typeof TOPICS)[number]["id"]

export interface Topic<V, A> {
  readonly id: TopicId
  readonly films: readonly V[]
  readonly albums: readonly A[]
}

// Topics with something to show, the ones that have both films and pictures first, so the page opens on a full pair.
export function groupTopics<V extends { readonly id: string }, A>(
  videos: readonly V[],
  albums: readonly A[],
  topicOf: (album: A) => TopicId | undefined,
): Topic<V, A>[] {
  const fallback: TopicId = "system"
  const filmTopic = (video: V): TopicId => {
    const [word] = video.id.split("-")
    return TOPICS.find((topic) => (topic.films as readonly string[]).includes(word ?? ""))?.id ?? fallback
  }
  const topics = TOPICS.map(({ id }) => ({
    id,
    films: videos.filter((video) => filmTopic(video) === id),
    albums: albums.filter((album) => topicOf(album) === id),
  })).filter((topic) => topic.films.length > 0 || topic.albums.length > 0)
  const paired = (topic: Topic<V, A>) => Number(topic.films.length > 0 && topic.albums.length > 0)
  return topics.sort((a, b) => paired(b) - paired(a))
}
