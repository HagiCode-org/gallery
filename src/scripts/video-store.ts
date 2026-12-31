// What this browser remembers about the films: which were watched to the end, and where each unfinished one stopped.
// Storage that is blocked or full only loses the memory, never the playback.
export function read<T>(key: string, fallback: T): T {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? "null") as T | null) ?? fallback
  } catch {
    return fallback
  }
}

export function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

export const WATCHED = "gallery-watched-films"
export const POSITIONS = "gallery-film-positions"

export function markWatched(): void {
  const watched = new Set(read<string[]>(WATCHED, []))
  for (const item of document.querySelectorAll<HTMLElement>("[data-video-id]")) {
    if (!watched.has(item.dataset.videoId ?? "")) continue
    item.querySelector("[data-watched]")?.removeAttribute("hidden")
  }
}
