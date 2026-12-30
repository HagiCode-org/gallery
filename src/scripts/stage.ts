// The home page's stage. The markup is already a finished page: every topic is shown and every film links to its file.
// This module turns the topics into tabs, lets a film take the screen, plays a muted preview of it and throws the
// preview's colours into the room behind it.

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true

function setupStage(stage: HTMLElement): void {
  const rail = stage.querySelector<HTMLElement>("[data-stage-rail]")
  const tabs = [...stage.querySelectorAll<HTMLAnchorElement>("[data-stage-tab]")]
  const panels = [...stage.querySelectorAll<HTMLElement>("[data-stage-panel]")]
  const ambient = stage.querySelector<HTMLCanvasElement>("[data-stage-ambient]")?.getContext("2d")
  const dialog = document.querySelector<HTMLDialogElement>("[data-video-dialog]")
  if (!rail || tabs.length === 0) return

  const preview = document.createElement("video")
  preview.muted = true
  preview.playsInline = true
  preview.preload = "none"
  preview.setAttribute("aria-hidden", "true")
  preview.tabIndex = -1

  // The visitor's own choice wins; until they make one, motion and data preferences decide.
  let wanted = !reducedMotion && !saveData
  let visible = false
  let loaded = ""
  let ambientTimer = 0

  const active = (): HTMLElement => panels.find((panel) => panel.hasAttribute("data-active")) ?? (panels[0] as HTMLElement)
  const part = <T extends HTMLElement>(selector: string): T | null => active().querySelector<T>(selector)

  function paint(source: HTMLVideoElement | HTMLImageElement, weight: number): void {
    if (!ambient) return
    ambient.globalAlpha = weight
    ambient.drawImage(source, 0, 0, ambient.canvas.width, ambient.canvas.height)
  }

  function paintPoster(): void {
    const poster = part<HTMLImageElement>("[data-stage-screen] img")
    if (!poster) return
    if (poster.complete && poster.naturalWidth > 0) paint(poster, 1)
    else poster.addEventListener("load", () => paint(poster, 1), { once: true })
  }

  function label(): void {
    const toggle = part<HTMLButtonElement>("[data-stage-toggle]")
    if (!toggle) return
    toggle.hidden = false
    toggle.toggleAttribute("data-playing", wanted)
    toggle.setAttribute("aria-label", (wanted ? toggle.dataset.pauseLabel : toggle.dataset.playLabel) ?? "")
  }

  // Loads and plays only while the screen is in view, the tab is visible and the full player is closed.
  function sync(): void {
    label()
    window.clearInterval(ambientTimer)
    const screen = part<HTMLAnchorElement>("[data-stage-screen]")
    if (!screen || !wanted || !visible || document.hidden || dialog?.open) {
      preview.pause()
      return
    }
    if (preview.parentElement !== screen) screen.querySelector("img")?.after(preview)
    if (loaded !== screen.href) {
      loaded = screen.href
      preview.removeAttribute("data-ready")
      preview.replaceChildren(
        ...[
          [screen.dataset.av1 ?? "", 'video/mp4; codecs="av01.0.08M.10, mp4a.40.2"'],
          [screen.href, 'video/mp4; codecs="avc1.640028, mp4a.40.2"'],
        ].map(([src = "", type = ""]) => Object.assign(document.createElement("source"), { src, type })),
      )
      preview.load()
    }
    // A browser that refuses to autoplay leaves the poster, and the button says "play".
    preview.play().catch(() => {
      wanted = false
      label()
    })
    ambientTimer = window.setInterval(() => {
      if (!preview.paused && preview.readyState >= 2) paint(preview, 0.18)
    }, 120)
  }

  function reset(): void {
    loaded = ""
    preview.pause()
    preview.removeAttribute("data-ready")
    preview.remove()
    const progress = part("[data-stage-progress]")
    if (progress) progress.style.transform = ""
  }

  function take(film: HTMLAnchorElement): void {
    const screen = part<HTMLAnchorElement>("[data-stage-screen]")
    if (!screen) return
    reset()
    screen.href = film.href
    Object.assign(screen.dataset, { av1: film.dataset.av1, poster: film.dataset.poster, title: film.dataset.title })
    const poster = screen.querySelector("img")
    if (poster) poster.src = film.dataset.poster ?? ""
    const title = part("[data-stage-title]")
    if (title) title.textContent = film.dataset.title ?? ""
    const description = part("[data-stage-desc]")
    if (description) description.textContent = film.dataset.desc ?? ""
    for (const other of active().querySelectorAll("[data-stage-film]")) other.removeAttribute("aria-current")
    film.setAttribute("aria-current", "true")
    // Only the strip scrolls; scrollIntoView would move the page when the preview moves on by itself.
    const strip = film.closest("ul")
    if (strip) strip.scrollBy({ left: film.getBoundingClientRect().left - strip.getBoundingClientRect().left - 8, behavior: reducedMotion ? "auto" : "smooth" })
    paintPoster()
    sync()
  }

  function show(id: string): void {
    for (const tab of tabs) {
      const selected = tab.dataset.stageTab === id
      tab.setAttribute("aria-selected", String(selected))
      tab.tabIndex = selected ? 0 : -1
    }
    for (const panel of panels) panel.toggleAttribute("data-active", panel.dataset.stagePanel === id)
  }

  function select(tab: HTMLAnchorElement): void {
    const id = tab.dataset.stageTab ?? ""
    if (active().dataset.stagePanel === id) return
    const change = () => {
      reset()
      stage.setAttribute("data-switched", "")
      show(id)
      paintPoster()
    }
    // On a phone the rail is a strip; keep the chosen topic in it without moving the page.
    const reveal = () => rail?.scrollBy({ left: tab.getBoundingClientRect().left - rail.getBoundingClientRect().left - 8 })
    history.replaceState(null, "", tab.hash)
    if (!reducedMotion && "startViewTransition" in document) {
      document.startViewTransition(change).finished.then(() => {
        reveal()
        sync()
      })
    } else {
      change()
      reveal()
      sync()
    }
  }

  rail.setAttribute("role", "tablist")
  for (const tab of tabs) {
    tab.setAttribute("role", "tab")
    tab.setAttribute("aria-controls", `topic-${tab.dataset.stageTab}`)
  }
  for (const panel of panels) {
    panel.setAttribute("role", "tabpanel")
    panel.setAttribute("aria-labelledby", `tab-${panel.dataset.stagePanel}`)
  }
  const asked = tabs.find((tab) => tab.hash === location.hash)
  show((asked ?? tabs[0])?.dataset.stageTab ?? "")
  stage.setAttribute("data-enhanced", "")

  stage.addEventListener("click", (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const target = event.target as Element
    const tab = target.closest<HTMLAnchorElement>("[data-stage-tab]")
    const film = target.closest<HTMLAnchorElement>("[data-stage-film]")
    if (tab) select(tab)
    else if (film) take(film)
    else if (target.closest("[data-stage-toggle]")) {
      wanted = !wanted
      sync()
    } else return
    event.preventDefault()
  })
  rail.addEventListener("keydown", (event) => {
    const at = tabs.indexOf(document.activeElement as HTMLAnchorElement)
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key]
    const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : step && at >= 0 ? (at + step + tabs.length) % tabs.length : -1
    const tab = tabs[next]
    if (!tab) return
    event.preventDefault()
    tab.focus()
    select(tab)
  })

  preview.addEventListener("playing", () => preview.setAttribute("data-ready", ""))
  preview.addEventListener("timeupdate", () => {
    const progress = part("[data-stage-progress]")
    if (progress && preview.duration > 0) progress.style.transform = `scaleX(${preview.currentTime / preview.duration})`
  })
  // The next film of the topic takes the screen; the last one hands back to the first.
  preview.addEventListener("ended", () => {
    const films = [...active().querySelectorAll<HTMLAnchorElement>("[data-stage-film]")]
    const at = films.findIndex((film) => film.getAttribute("aria-current") === "true")
    const next = films[(at + 1) % films.length]
    if (next) take(next)
  })

  new IntersectionObserver(
    (entries) => {
      visible = entries.some((entry) => entry.isIntersecting)
      sync()
    },
    { threshold: 0.35 },
  ).observe(stage.querySelector(".stage-ambient") ?? stage)
  document.addEventListener("visibilitychange", sync)
  if (dialog) new MutationObserver(sync).observe(dialog, { attributes: true, attributeFilter: ["open"] })
  paintPoster()
}

const stage = document.querySelector<HTMLElement>("[data-stage]")
if (stage) setupStage(stage)
