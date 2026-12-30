import assert from "node:assert/strict"
import { describe, it } from "node:test"

import videos from "../../src/data/videos.json" with { type: "json" }
import { groupTopics } from "../../src/lib/gallery/topics.ts"

void describe("home topics", () => {
  void it("puts every film in exactly one topic, including one with an unknown first word", () => {
    const all = [...videos, { id: "brand-new-thing" }]
    const grouped = groupTopics(all, [], () => undefined)
    assert.deepEqual(grouped.flatMap((topic) => topic.films.map((film) => film.id)).sort(), all.map((film) => film.id).sort())
    assert.ok(grouped.find((topic) => topic.id === "system").films.some((film) => film.id === "brand-new-thing"))
  })

  void it("leads with a topic that has both films and pictures, and drops empty ones", () => {
    const grouped = groupTopics([{ id: "overview-intro" }, { id: "agent-create" }], ["portraits"], () => "agent")
    assert.deepEqual(
      grouped.map((topic) => topic.id),
      ["agent", "overview"],
    )
  })
})
