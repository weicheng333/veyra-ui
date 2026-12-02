import { defineComponent, h } from 'vue'

/** Tab-shaped page links, not ARIA tabs. The caller owns the current route. */
export function createNavTabs(theme) {
  return defineComponent({
    name: 'VNavTabs',
    props: {
      items: { type: Array, required: true },
      activeId: String,
      label: { type: String, default: 'Navigation' },
      linkComponent: [Object, Function],
    },
    setup(props) {
      return () => h('nav', { class: ['v-nav-tabs', `v-nav-tabs--${theme}`], 'aria-label': props.label },
        props.items.map(item => h(props.linkComponent ?? 'a', {
          key: item.id,
          class: 'v-nav-tabs__link',
          ...(props.linkComponent ? { to: item.href } : { href: item.href }),
          'aria-current': item.id === props.activeId ? 'page' : undefined,
        }, props.linkComponent ? { default: () => item.label } : item.label)),
      )
    },
  })
}
