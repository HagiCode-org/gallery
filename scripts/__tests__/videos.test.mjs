import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { VIDEOS, formatDuration } from "../../src/lib/videos.ts"

void describe("feature films", () => {
  void it("each carry a length in both languages, for the card and the playlist", () => {
    for (const video of VIDEOS) {
      for (const language of ["zh", "en"]) assert.ok(video[language].duration > 0, `${video.id} ${language} has no length`)
    }
    assert.equal(formatDuration(28), "0:28")
    assert.equal(formatDuration(143), "2:23")
  })

  void it("have ids that leave the topic pages their path", () => {
    assert.ok(VIDEOS.every((video) => video.id !== "topics"))
  })
})
