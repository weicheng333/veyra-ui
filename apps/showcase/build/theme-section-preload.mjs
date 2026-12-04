const sections = {
  '/themes/flat-glass/components': {
    foundations: 'FlatGlassFoundations',
    materials: 'FlatGlassMaterials',
    'quick-start': 'ThemeQuickStart',
  },
  '/themes/soft-relief/components': {
    foundations: 'SoftReliefFoundations',
    'quick-start': 'ThemeQuickStart',
  },
}

export function themeSectionPreload() {
  return {
    name: 'showcase-theme-section-preload',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle }) {
        if (!bundle) return
        const chunks = Object.values(bundle).filter(item => item.type === 'chunk')
        const routes = Object.fromEntries(Object.entries(sections).map(([path, entries]) => [
          path,
          Object.fromEntries(Object.entries(entries).map(([section, name]) => {
            const chunk = chunks.find(item => item.facadeModuleId?.endsWith('/components/' + name + '.vue'))
            if (!chunk) throw new Error('Missing Showcase section chunk: ' + name)
            return [section, '/' + chunk.fileName]
          })),
        ]))

        // Fetch only the selected section while the route shell loads. The view retains
        // its original import, CSS ordering and fallback. Hashes can override the tab.
        return [{
          tag: 'script',
          attrs: { 'data-showcase-section-preload': '' },
          injectTo: 'head-prepend',
          children: `(()=>{if(location.hash)return;const routes=${JSON.stringify(routes)},tabs=routes[location.pathname.replace(/\\/$/,'')],section=new URLSearchParams(location.search).get('section');if(!tabs||!Object.hasOwn(tabs,section))return;const link=document.createElement('link');link.rel='modulepreload';link.crossOrigin='';link.href=tabs[section];document.head.append(link)})();`,
        }]
      },
    },
  }
}
