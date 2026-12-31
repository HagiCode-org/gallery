// The hand-picked collections of films, in watching order. The user approved these lists on 2026-12-30; a film is added
// or dropped only when they ask.
export const COLLECTIONS = [
  {
    id: "first-steps",
    films: ["overview-intro", "platform-first-run", "platform-first-run-tour", "agent-connect-cli", "session-create", "proposal-change-flow"],
  },
  {
    id: "daily-sessions",
    films: ["session-scope-mode", "session-send-message", "session-answer-question", "session-parallel", "session-review-changes", "session-continue"],
  },
  {
    id: "hands-off",
    films: ["automation-cadence", "automation-cadence-preflight", "automation-loop", "automation-saga-status", "automation-on-state-error-retry"],
  },
  {
    id: "keep-watch",
    films: ["monitor-status-bar", "views-multi-project-matrix", "monitor-status-notify", "monitor-usage", "monitor-usage-report", "monitor-usage-sources"],
  },
] as const

export type CollectionId = (typeof COLLECTIONS)[number]["id"]

// A collection's films in its order. An id that left the film list is skipped.
export function collectionFilms<V extends { readonly id: string }>(videos: readonly V[], films: readonly string[]): V[] {
  return films.flatMap((id) => videos.filter((video) => video.id === id))
}
