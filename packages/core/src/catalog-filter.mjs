import { computed, defineComponent, h, nextTick, ref, watch } from 'vue'

/**
 * Unified Catalog Filter / Directory component factory.
 * Supports:
 * - `mode="flat"` (default): flat or multi-section static filter list with optional item counts.
 * - `mode="accordion"`: grouped collapsible / accordion directory composed on top of the theme's
 *   own VCollapse + VCollapseItem + VIcon components.
 */
export function createCatalogFilter(theme, components) {
  const { Collapse, CollapseItem, Icon, ChevronIcon } = components

  return defineComponent({
    name: 'VCatalogFilter',
    props: {
      mode: {
        type: String,
        default: 'flat',
        validator: value => value === 'flat' || value === 'accordion',
      },
      modelValue: {
        type: String,
        default: '',
      },
      items: {
        type: Array,
        default: () => [],
      },
      groups: {
        type: Array,
        default: () => [],
      },
      title: {
        type: String,
        default: '',
      },
      ariaLabel: {
        type: String,
        default: '目录筛选',
      },
      emptyLabel: {
        type: String,
        default: '',
      },
      accordion: {
        type: Boolean,
        default: true,
      },
      searching: {
        type: Boolean,
        default: false,
      },
      itemDataAttr: {
        type: String,
        default: '',
      },
    },
    emits: {
      'update:modelValue': _id => true,
      select: _id => true,
    },
    setup(props, { emit }) {
      const scrollArea = ref(null)
      const openGroups = ref([])
      const searchFoldedGroups = ref(new Set())

      const flatGroups = computed(() => {
        if (props.groups.length) return props.groups
        if (!props.items.length) return []
        return [{ id: '__default__', label: props.title, items: props.items }]
      })

      const activeGroup = computed(() =>
        props.groups.find(group => group.items?.some(item => item.id === props.modelValue)),
      )

      let lastOpenedActiveId
      watch(
        () => [props.mode, props.modelValue, activeGroup.value?.id, props.accordion],
        ([mode, activeId, groupId], previous) => {
          if (mode !== 'accordion') return
          if (previous?.[1] !== activeId) lastOpenedActiveId = undefined
          if (!groupId || lastOpenedActiveId === activeId) return
          if (props.accordion) {
            openGroups.value = [groupId]
          } else if (!openGroups.value.includes(groupId)) {
            openGroups.value = [...openGroups.value, groupId]
          }
          lastOpenedActiveId = activeId
        },
        { immediate: true },
      )

      watch(
        () => props.searching,
        () => {
          searchFoldedGroups.value = new Set()
        },
      )

      const collapseModel = computed(() => {
        if (props.searching) {
          return props.groups
            .map(group => group.id)
            .filter(id => !searchFoldedGroups.value.has(id))
        }
        return props.accordion ? (openGroups.value[0] ?? '') : openGroups.value
      })

      function onCollapseUpdate(next) {
        const nextIds = Array.isArray(next)
          ? next.map(String)
          : (next === '' || next == null ? [] : [String(next)])
        if (props.searching) {
          const openSet = new Set(nextIds)
          const folded = new Set()
          for (const group of props.groups) {
            if (!openSet.has(group.id)) folded.add(group.id)
          }
          searchFoldedGroups.value = folded
          return
        }
        openGroups.value = props.accordion ? nextIds.slice(0, 1) : nextIds
      }

      function selectItem(item) {
        if (item.disabled) return
        emit('update:modelValue', item.id)
        emit('select', item.id)
      }

      function revealActiveItem() {
        if (props.mode !== 'accordion' || !activeGroup.value) return
        const openIds = Array.isArray(collapseModel.value)
          ? collapseModel.value
          : (collapseModel.value ? [collapseModel.value] : [])
        if (!openIds.includes(activeGroup.value.id)) return
        const area = scrollArea.value
        const active = area?.querySelector('[aria-current="true"]')
        if (!area || !active?.getClientRects().length) return
        const viewport = area.getBoundingClientRect()
        const item = active.getBoundingClientRect()
        const margin = 6
        if (item.top < viewport.top + margin) area.scrollTop += item.top - viewport.top - margin
        else if (item.bottom > viewport.bottom - margin) area.scrollTop += item.bottom - viewport.bottom + margin
      }

      watch(
        [scrollArea, () => props.mode, () => props.modelValue, () => props.groups],
        () => {
          void nextTick(revealActiveItem)
        },
        { flush: 'post' },
      )

      watch(scrollArea, (area, _, onCleanup) => {
        if (!area || typeof ResizeObserver === 'undefined') return
        const observer = new ResizeObserver(revealActiveItem)
        observer.observe(area)
        onCleanup(() => observer.disconnect())
      })

      function itemDataProps(item) {
        if (!props.itemDataAttr) return {}
        return { [props.itemDataAttr]: item.id }
      }

      function renderItemButton(item, isAccordion) {
        const isActive = item.id === props.modelValue
        return h(
          'button',
          {
            key: item.id,
            type: 'button',
            class: ['v-catalog-filter__item', { 'is-active': isActive }],
            disabled: item.disabled || undefined,
            'aria-pressed': isAccordion ? undefined : isActive,
            'aria-current': isAccordion && isActive ? 'true' : undefined,
            ...itemDataProps(item),
            onClick: () => selectItem(item),
          },
          [
            h('span', { class: 'v-catalog-filter__label' }, item.label),
            item.count !== undefined
              ? h('span', { class: 'v-catalog-filter__count' }, String(item.count))
              : null,
          ],
        )
      }

      return () => {
        const rootClasses = [
          'v-component',
          'v-catalog-filter',
          `v-catalog-filter--${theme}`,
          props.mode === 'accordion' ? 'is-accordion' : 'is-flat',
        ]

        if (props.mode === 'accordion') {
          const hasGroups = props.groups.length > 0
          return h(
            'aside',
            {
              ref: scrollArea,
              class: rootClasses,
              'aria-label': props.ariaLabel,
            },
            [
              hasGroups
                ? h(
                    Collapse,
                    {
                      class: 'v-catalog-filter__collapse',
                      modelValue: collapseModel.value,
                      accordion: props.accordion && !props.searching,
                      'onUpdate:modelValue': onCollapseUpdate,
                    },
                    {
                      default: () =>
                        props.groups.map(group => {
                          const hasCurrent = activeGroup.value?.id === group.id
                          return h(
                            CollapseItem,
                            {
                              key: group.id,
                              name: group.id,
                              class: ['v-catalog-filter__collapse-item', { 'has-current-item': hasCurrent }],
                            },
                            {
                              title: () => [
                                h(
                                  Icon,
                                  { class: 'v-catalog-filter__chevron', 'aria-hidden': 'true' },
                                  { default: () => h(ChevronIcon) },
                                ),
                                h('span', { class: 'v-catalog-filter__group-label' }, group.label),
                                h(
                                  'span',
                                  { class: 'v-catalog-filter__group-count', 'aria-hidden': 'true' },
                                  String(group.items?.length ?? 0),
                                ),
                              ],
                              default: () =>
                                h(
                                  'ul',
                                  { class: 'v-catalog-filter__group-list' },
                                  (group.items ?? []).map(item =>
                                    h('li', { key: item.id }, [renderItemButton(item, true)]),
                                  ),
                                ),
                            },
                          )
                        }),
                    },
                  )
                : null,
              !hasGroups && props.emptyLabel
                ? h('p', { class: 'v-catalog-filter__empty', role: 'status' }, props.emptyLabel)
                : null,
            ],
          )
        }

        const groupsToRender = flatGroups.value
        const hasAny = groupsToRender.some(group => (group.items?.length ?? 0) > 0)

        return h(
          'aside',
          {
            ref: scrollArea,
            class: rootClasses,
            'aria-label': props.ariaLabel,
          },
          [
            ...groupsToRender.map(group =>
              h('div', { key: group.id, class: 'v-catalog-filter__group' }, [
                group.label ? h('h3', { class: 'v-catalog-filter__heading' }, group.label) : null,
                h(
                  'div',
                  { class: 'v-catalog-filter__list' },
                  (group.items ?? []).map(item => renderItemButton(item, false)),
                ),
              ]),
            ),
            !hasAny && props.emptyLabel
              ? h('p', { class: 'v-catalog-filter__empty', role: 'status' }, props.emptyLabel)
              : null,
          ],
        )
      }
    },
  })
}
