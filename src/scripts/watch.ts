// The watch page's player: the shape that suits the screen, resume, watched films, and a countdown to the next one.
import { AV1_TYPE, H264_TYPE, type VideoFiles } from "../lib/videos.ts"
import { POSITIONS, WATCHED, markWatched, read, write } from "./video-store.ts"

const SHAPE = "gallery-film-shape"
const COUNTDOWN = 5

function setupWatch(root: HTMLElement, video: HTMLVideoElement): void {
  const id = root.dataset.videoId ?? ""
  const screen = video.parentElement as HTMLElement
  const next = root.querySelector<HTMLElement>("[data-watch-next]")!
  const count = next.querySelector<HTMLElement>("[data-watch-count]")!
  const nextLink = next.querySelector<HTMLAnchorElement>("[data-watch-next-link]")!
  const error = root.querySelector<HTMLElement>("[data-watch-error]")!
  const links = [...root.querySelectorAll<HTMLAnchorElement>("[data-watch-shape]")]
  const query = new URL(location.href).searchParams
  let timer = 0

  // Watching a collection: its list takes the topic's place, the next film follows it, and it ends with its last film.
  let ends = root.dataset.ends !== undefined
  const asked = query.get("list")
  const list = [...root.querySelectorAll<HTMLElement>("[data-watch-list]")].find((entry) => asked && entry.dataset.watchList === asked)
  if (list) {
    for (const entry of root.querySelectorAll<HTMLElement>("[data-watch-list]")) entry.hidden = entry !== list
    const following = list.querySelector("[aria-current]")?.closest("li")?.nextElementSibling?.querySelector("a")
    if (following) {
      const url = new URL(following.href)
      url.searchParams.set("autoplay", "1")
      nextLink.href = url.href
      next.querySelector("[data-watch-next-title]")!.textContent = following.querySelector("span")?.textContent ?? ""
    } else ends = true
  }

  function sources(files: VideoFiles): void {
    video.poster = files.poster
    video.replaceChildren(
      ...[
        [files.av1, AV1_TYPE],
        [files.h264, H264_TYPE],
      ].map(([src = "", type = ""]) => Object.assign(document.createElement("source"), { src, type })),
    )
    // Only the last source reports that none of them could be loaded.
    video.lastElementChild?.addEventListener("error", () => (error.hidden = false))
    video.load()
  }

  function shape(name: "landscape" | "portrait", at = 0): void {
    const files = JSON.parse(video.dataset[name] ?? "") as VideoFiles
    screen.dataset.shape = name
    error.hidden = true
    error.querySelector("a")?.setAttribute("href", files.h264)
    for (const link of links) link.setAttribute("aria-pressed", String(link.dataset.watchShape === name))
    sources(files)
    if (at > 0) video.addEventListener("loadedmetadata", () => (video.currentTime = at), { once: true })
  }

  function stopCountdown(): void {
    window.clearInterval(timer)
    next.hidden = true
  }

  const stored = read<string>(SHAPE, "")
  const phone = window.matchMedia("(orientation: portrait) and (max-width: 47.99rem)").matches
  const position = read<Record<string, number>>(POSITIONS, {})[id] ?? 0
  shape(stored === "portrait" || stored === "landscape" ? stored : phone ? "portrait" : "landscape", position)
  markWatched()
  // A long list scrolls by itself; bring the film on screen into it without moving the page.
  const current = [...root.querySelectorAll<HTMLElement>("[data-watch-list]:not([hidden]) [aria-current]")][0]
  const scroller = current?.closest("ol")
  if (current && scroller) scroller.scrollTop = current.offsetTop - scroller.offsetTop

  for (const link of links) {
    link.setAttribute("role", "button")
    link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      const name = link.dataset.watchShape === "portrait" ? "portrait" : "landscape"
      if (screen.dataset.shape === name) return
      const playing = !video.paused
      stopCountdown()
      write(SHAPE, name)
      shape(name, video.currentTime)
      if (playing) video.play().catch(() => {})
    })
  }

  let saved = 0
  video.addEventListener("timeupdate", () => {
    if (Math.abs(video.currentTime - saved) < 2) return
    saved = video.currentTime
    const positions = read<Record<string, number>>(POSITIONS, {})
    // The first and last seconds are not worth coming back to.
    if (saved > 5 && saved < video.duration - 5) positions[id] = saved
    else delete positions[id]
    write(POSITIONS, positions)
  })
  video.addEventListener("play", stopCountdown)
  video.addEventListener("ended", () => {
    write(WATCHED, [...new Set([...read<string[]>(WATCHED, []), id])])
    const positions = read<Record<string, number>>(POSITIONS, {})
    delete positions[id]
    write(POSITIONS, positions)
    markWatched()
    if (ends) return
    let left = COUNTDOWN
    count.textContent = String(left)
    next.hidden = false
    timer = window.setInterval(() => {
      left -= 1
      count.textContent = String(left)
      if (left > 0) return
      stopCountdown()
      location.assign(nextLink.href)
    }, 1000)
  })
  next.querySelector("[data-watch-cancel]")?.addEventListener("click", () => {
    stopCountdown()
    video.focus()
  })
  window.addEventListener("pagehide", stopCountdown)

  // A browser that refuses to start playback leaves the poster and the controls.
  if (query.has("autoplay")) video.play().catch(() => {})
}

const root = document.querySelector<HTMLElement>("[data-watch]")
const player = root?.querySelector<HTMLVideoElement>("[data-watch-player]")
if (root && player) setupWatch(root, player)
