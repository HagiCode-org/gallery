// The player of /videos/. A plain module: it turns the links to the files into a modal dialog with a <video>.
// AV1 is listed first and H.264 second, because Safari plays AV1 only where the hardware decodes it.
import { AV1_TYPE, H264_TYPE } from "../lib/videos.ts"

const dialog = document.querySelector<HTMLDialogElement>("[data-video-dialog]")
const video = dialog?.querySelector<HTMLVideoElement>("[data-video-player]")
const title = dialog?.querySelector<HTMLElement>("[data-video-title]")

function source(src: string, type: string): HTMLSourceElement {
  const element = document.createElement("source")
  element.src = src
  element.type = type
  return element
}

if (dialog && video && title) {
  document.addEventListener("click", (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[data-video]")
    // A modified click still opens the file in a new tab or downloads it.
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    title.textContent = link.dataset.title ?? ""
    dialog.dataset.shape = link.dataset.video
    video.poster = link.dataset.poster ?? ""
    video.replaceChildren(
      source(link.dataset.av1 ?? "", AV1_TYPE),
      source(link.href, H264_TYPE),
    )
    video.load()
    dialog.showModal()
    // A browser that refuses to start playback leaves the poster and the controls.
    video.play().catch(() => {})
  })
  dialog.querySelector("[data-video-close]")?.addEventListener("click", () => dialog.close())
  // A click on the backdrop lands on the dialog itself.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close()
  })
  dialog.addEventListener("close", () => {
    video.pause()
    video.replaceChildren()
    video.removeAttribute("poster")
    video.load()
  })
}
