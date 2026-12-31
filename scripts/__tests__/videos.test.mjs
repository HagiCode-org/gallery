import assert from "node:assert/strict"
import { describe, it } from "node:test"

import { COLLECTIONS, collectionFilms } from "../../src/lib/collections.ts"
import { SERIES, VIDEOS, formatDuration } from "../../src/lib/videos.ts"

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

void describe("collections", () => {
  void it("list only films that exist, so none drops out unnoticed", () => {
    for (const collection of COLLECTIONS) {
      assert.deepEqual(collectionFilms(VIDEOS, collection.films).map((video) => video.id), [...collection.films], collection.id)
    }
  })
})

void describe("series", () => {
  void it("has both shapes and a length for every listed entry, under ids no film uses", () => {
    for (const video of SERIES) {
      for (const language of ["zh", "en"]) {
        assert.ok(video[language].landscape && video[language].portrait && video[language].duration > 0, `${video.id} ${language}`)
      }
      assert.ok(!VIDEOS.some((film) => film.id === video.id), video.id)
    }
  })
})
