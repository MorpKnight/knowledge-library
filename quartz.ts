import { AtlasDiscovery, AtlasHero, MonashNavigation, MonashStart } from "./garden/Atlas"
import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"

const config = await loadQuartzConfig()
export default config

const base = await loadQuartzLayout()
const content = base.byPageType.content
export const layout = await loadQuartzLayout({
  byPageType: {
    content: {
      beforeBody: [
        ...(content?.beforeBody ?? base.defaults.beforeBody ?? []),
        AtlasHero,
        MonashStart,
      ],
      afterBody: [
        ...(content?.afterBody ?? base.defaults.afterBody ?? []),
        AtlasDiscovery,
        MonashNavigation,
      ],
    },
  },
})
