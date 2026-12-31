import type { CollectionId } from "../../lib/collections.ts"
import type { TopicId } from "../../lib/gallery/topics.ts"
import type { PluralForms } from "../locales.ts"

// Everything the viewer script needs in the browser. It travels as JSON on the dialog (data-messages), so it holds only
// strings.
export interface ViewerScriptMessages {
  readonly unknown: string
  readonly notPublished: string
  readonly notLoaded: string
  readonly loading: string
  readonly imageFailed: string
  readonly copy: string
  readonly copied: string
  readonly copyFailed: string
  readonly zoomIn: string
  readonly zoomOut: string
  // "{{n}} bytes": {{n}} is the byte count, already formatted for the locale.
  readonly bytes: string
}

export interface Messages {
  readonly siteDescription: string
  readonly header: {
    readonly videos: string
    readonly language: string
    readonly theme: string
    readonly themeSystem: string
    readonly themeLight: string
    readonly themeDark: string
  }
  readonly home: {
    readonly topics: string
    readonly watch: string
    readonly pausePreview: string
    readonly playPreview: string
    readonly allFilms: string
    readonly pictures: string
    readonly albumsHeading: string
    readonly empty: string
  }
  readonly topics: Readonly<Record<TopicId, string>>
  readonly videos: {
    readonly title: string
    readonly lede: string
    readonly landscape: string
    readonly portrait: string
    readonly close: string
    readonly play: string
    readonly search: string
    readonly noResults: string
    readonly clear: string
    readonly all: string
    readonly upNext: string
    readonly playNow: string
    readonly cancel: string
    readonly watched: string
    readonly loadError: string
    readonly download: string
    readonly collections: string
    readonly series: string
    readonly seriesLede: string
  }
  readonly collections: Readonly<Record<CollectionId, string>>
  readonly videoCount: PluralForms
  readonly images: PluralForms
  readonly albums: PluralForms
  readonly album: {
    readonly nav: string
    readonly back: string
    readonly thumbnailSize: string
    readonly small: string
    readonly medium: string
    readonly large: string
    readonly pending: string
  }
  readonly viewer: ViewerScriptMessages & {
    readonly zoomTitle: string
    readonly details: string
    readonly detailsTitle: string
    readonly close: string
    readonly closeTitle: string
    readonly previous: string
    readonly previousTitle: string
    readonly next: string
    readonly nextTitle: string
    readonly panelLabel: string
    readonly key: string
    readonly pixelSize: string
    readonly byteSize: string
    readonly positivePrompt: string
    readonly negativePrompt: string
    readonly seed: string
    readonly generated: string
  }
}
