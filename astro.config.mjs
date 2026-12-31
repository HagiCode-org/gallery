import { fileURLToPath } from "node:url"
import { defineConfig } from "astro/config"
import react from "@astrojs/react"
import { hagilight, hagilightFavicon } from "@hagicode/hagilight/integration"
import tailwindcss from "@tailwindcss/vite"
import { IMAGE_BASE_URL } from "./src/config/albums.ts"
import { DEFAULT_LOCALE, SITE_URL, SUPPORTED_LOCALES } from "./src/config/site.ts"

// https://astro.build/config
export default defineConfig({
  // Absolute production origin. Hagilight needs it for the sitemap, robots.txt, RSS and llms.txt.
  site: SITE_URL,
  base: "/",
  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    locales: [...SUPPORTED_LOCALES],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  // Link previews re-encode an album's first image or a film's poster, so Astro must be allowed to fetch from both hosts.
  image: {
    domains: [new URL(IMAGE_BASE_URL).hostname, "video.hagicode.com"],
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
  },
  integrations: [
    // Hagilight keeps its other default features on. hagilightFavicon() edits Astro's config head only;
    // the layout passes the same icon through SEOHead (see src/layouts/BaseLayout.astro).
    // PostHog, Google Analytics and 51LA are composed in BaseLayout.astro with one consent popup, so the integration's own PostHog and popup are off here.
    hagilight({ analytics: { posthog: { enabled: false } } }),
    hagilightFavicon(),
    // React renders the shadcn components to static HTML at build time. No client:* directive is used.
    react(),
  ],
})
