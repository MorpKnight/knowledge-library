import type { Element } from "hast"
import { EXIT, visit } from "unist-util-visit"
import type { QuartzComponent, QuartzComponentProps } from "../quartz/components/types"
import type { QuartzPluginData } from "../quartz/plugins/vfile"
import { realDate } from "../quartz/util/dates"
import { type FullSlug, isFolderPath, resolveRelative } from "../quartz/util/path"

const monashMap = "projects/monash-research-learning-map" as FullSlug
const featuredProjects = ["projects/monash-research", "projects/c67", "projects/homelab"]

function isListed(page: QuartzPluginData) {
  return page.frontmatter?.publish === true && page.unlisted !== true && !page.frontmatter?.password
}

function pageLink(from: FullSlug, to: FullSlug) {
  return { href: resolveRelative(from, to), class: "internal atlas-link" }
}

export const AtlasHero: QuartzComponent = ({ fileData, cfg, allFiles }) => {
  if (fileData.slug !== "index") return null

  return (
    <section class="atlas-hero" aria-labelledby="atlas-title">
      <h1 id="atlas-title">{cfg.pageTitle}</h1>
      <p>Notes from building software, running experiments, and working through what I learn.</p>
      <div class="atlas-hero-actions">
        <button type="button" class="atlas-search">
          Search the library
        </button>
        {allFiles.some((page) => page.slug === monashMap && isListed(page)) && (
          <a {...pageLink(fileData.slug, monashMap)}>Follow the Monash reading trail</a>
        )}
      </div>
    </section>
  )
}

AtlasHero.afterDOMLoaded = `
  document.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest(".atlas-search")) {
      document.querySelector(".sidebar.left .search-button")?.click()
    }
  })
`

export const AtlasDiscovery: QuartzComponent = ({ allFiles, fileData, cfg }) => {
  const slug = fileData.slug
  if (slug !== "index") return null

  const pages = allFiles.filter(isListed)
  const projects = featuredProjects
    .map((slug) => pages.find((page) => page.slug === slug))
    .filter((page) => page !== undefined)
  const recent = pages
    .flatMap((page) => {
      if (!page.slug || isFolderPath(page.slug) || page.slug === "mulai-di-sini") return []
      const date = realDate(page, "published")
      return date ? [{ page, date }] : []
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 4)
  const dateFormat = new Intl.DateTimeFormat(cfg.locale, { dateStyle: "medium" })

  return (
    <div class="atlas-discovery">
      <section aria-labelledby="atlas-projects">
        <h2 id="atlas-projects">Projects</h2>
        <ul>
          {projects.map((page) => (
            <li key={page.slug}>
              <a {...pageLink(slug, page.slug!)}>{page.frontmatter?.title}</a>
              <span>{page.frontmatter?.description}</span>
            </li>
          ))}
        </ul>
        <a {...pageLink(slug, "projects/index" as FullSlug)}>All projects</a>
      </section>
      {recent.length > 0 && (
        <section aria-labelledby="atlas-recent">
          <h2 id="atlas-recent">Recent notes</h2>
          <ul>
            {recent.map(({ page, date }) => (
              <li key={page.slug}>
                <a {...pageLink(slug, page.slug!)}>{page.frontmatter?.title}</a>
                <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function monashSteps(allFiles: QuartzComponentProps["allFiles"]) {
  const listed = allFiles.filter(isListed)
  const map = listed.find((page) => page.slug === monashMap)
  // The first numbered list in the map is the reading order. Later sections are supplemental.
  if (!map?.htmlAst) return []
  let list: Element | undefined
  visit(map.htmlAst, "element", (node) => {
    if (node.tagName === "ol") {
      list = node
      return EXIT
    }
  })
  const pages = new Map(listed.map((page) => [page.slug, page]))
  const steps = new Map<FullSlug, string>()
  for (const item of list?.children ?? []) {
    if (item.type !== "element" || item.tagName !== "li") continue
    const link = item.children
      .flatMap((node) => (node.type === "element" && node.tagName === "p" ? node.children : [node]))
      .find((node): node is Element => node.type === "element" && node.tagName === "a")
    const slug = link?.properties["data-slug"] as FullSlug | undefined
    const title = slug && pages.get(slug)?.frontmatter?.title
    if (slug && title && slug !== monashMap) steps.set(slug, title)
  }
  return Array.from(steps, ([slug, title]) => ({ slug, title }))
}

const renderMonashNavigation =
  (showOnMap: boolean): QuartzComponent =>
  ({ fileData, allFiles }) => {
    const slug = fileData.slug
    if (!slug || slug === "index" || (slug === monashMap) !== showOnMap) return null
    const steps = monashSteps(allFiles)
    if (steps.length === 0) return null
    const index = steps.findIndex((step) => step.slug === slug)
    if (slug !== monashMap && index === -1) return null

    const previous = steps[index - 1]
    const next = steps[index + 1]
    return (
      <nav class="atlas-trail" aria-label="Monash reading trail">
        <div class="atlas-trail-heading">
          {slug === monashMap ? (
            <h2>Monash reading trail</h2>
          ) : (
            <a {...pageLink(slug, monashMap)}>Monash reading trail</a>
          )}
          <span>
            {index === -1 ? `${steps.length} notes` : `Step ${index + 1} of ${steps.length}`}
          </span>
        </div>
        <div class="atlas-trail-links">
          {previous && (
            <a {...pageLink(slug, previous.slug)} rel="prev">
              <span>← Previous</span>
              {previous.title}
            </a>
          )}
          {next ? (
            <a {...pageLink(slug, next.slug)} rel={index >= 0 ? "next" : undefined}>
              <span>{index === -1 ? "Start reading" : "Next →"}</span>
              {next.title}
            </a>
          ) : (
            <a {...pageLink(slug, monashMap)}>Back to the learning map</a>
          )}
        </div>
      </nav>
    )
  }

export const MonashStart = renderMonashNavigation(true)
export const MonashNavigation = renderMonashNavigation(false)
