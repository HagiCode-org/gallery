// Search on the video pages: every typed word must be in the film's title or description. The query is kept in the
// address, so a result can be shared.
import { markWatched } from "./video-store.ts"

const form = document.querySelector<HTMLFormElement>("[data-video-search]")
const input = form?.querySelector("input")
const none = document.querySelector<HTMLElement>("[data-video-none]")
const cards = [...document.querySelectorAll<HTMLElement>(".video-card")]

markWatched()

if (form && input && none) {
  const filter = () => {
    const words = input.value.toLowerCase().split(/\s+/u).filter(Boolean)
    let shown = 0
    for (const card of cards) {
      const text = (card.dataset.search ?? "").toLowerCase()
      card.hidden = !words.every((word) => text.includes(word))
      if (!card.hidden) shown += 1
    }
    none.hidden = shown > 0
    const url = new URL(location.href)
    if (words.length > 0) url.searchParams.set("q", input.value)
    else url.searchParams.delete("q")
    history.replaceState(null, "", url)
  }
  form.hidden = false
  input.value = new URL(location.href).searchParams.get("q") ?? ""
  if (input.value) filter()
  input.addEventListener("input", filter)
  form.addEventListener("submit", (event) => event.preventDefault())
  none.querySelector("[data-video-clear]")?.addEventListener("click", () => {
    input.value = ""
    filter()
    input.focus()
  })
}
