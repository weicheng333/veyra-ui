import {
  Teleport,
  Transition,
  computed,
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  useId,
  type Component,
  type PropType,
} from 'vue'
import { Search } from '@element-plus/icons-vue'

export interface CommandPaletteItem {
  id: string
  label: string
  group?: string
  keywords?: string
  icon?: Component
  shortcut?: string
  disabled?: boolean
}

// Receive this theme's existing VInput/VIcon without a circular import of its entry.
export function createCommandPalette(Input: Component, Icon: Component) {
  return defineComponent({
    name: 'VCommandPalette',
    props: {
      items: { type: Array as PropType<CommandPaletteItem[]>, required: true },
      modelValue: { type: String, default: undefined },
      open: { type: Boolean, default: undefined },
      inline: { type: Boolean, default: false },
      shortcut: { type: Boolean, default: true },
      closeOnSelect: { type: Boolean, default: true },
      caretGlow: { type: Boolean, default: true },
      triggerPlaceholder: { type: String, default: undefined },
      placeholder: { type: String, default: '搜索命令或跳转…' },
      ariaLabel: { type: String, default: '命令搜索' },
      emptyText: { type: String, default: '没有匹配的命令' },
      english: Boolean,
    },
    emits: {
      'update:modelValue': (_value: string) => true,
      'update:open': (_open: boolean) => true,
      select: (_id: string) => true,
      escape: () => true,
    },
    setup(props, { emit, expose, slots }) {
      const uid = 'command-' + useId()
      const inner = ref('')
      const innerOpen = ref(false)
      const activeIndex = ref(0)
      const hostEl = ref<HTMLElement>()
      const triggerInput = ref<{ focus: () => void }>()
      const input = ref<{ focus: () => void }>()
      const list = ref<HTMLElement>()
      const scopeTheme = ref<string | undefined>(undefined)

      const isOpen = computed(() => (props.inline ? true : (props.open ?? innerOpen.value)))
      const query = computed(() => props.modelValue ?? inner.value)

      const matches = computed(() => {
        const terms = query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
        return props.items.filter(item => terms.every(term =>
          `${item.label} ${item.group ?? ''} ${item.keywords ?? ''}`.toLocaleLowerCase().includes(term),
        ))
      })
      const enabled = computed(() => matches.value.filter(item => !item.disabled))
      const activeId = computed(() => enabled.value[activeIndex.value]?.id)
      const optionId = (id: string) => `${uid}-option-${props.items.findIndex(item => item.id === id)}`
      const groups = computed(() => {
        const result = new Map<string, CommandPaletteItem[]>()
        for (const item of matches.value) {
          const group = item.group ?? (props.english ? 'Commands' : '命令')
          if (!result.has(group)) result.set(group, [])
          result.get(group)!.push(item)
        }
        return [...result]
      })

      const syncScopeTheme = () => {
        const host = hostEl.value
        if (!host) return
        const themedAncestor = host.closest?.('[data-theme]') as HTMLElement | null
        scopeTheme.value = themedAncestor?.dataset.theme ?? document.documentElement.dataset.theme
      }

      const setOpen = (next: boolean) => {
        if (props.inline) return
        if (next) syncScopeTheme()
        innerOpen.value = next
        emit('update:open', next)
      }

      const openPalette = () => setOpen(true)
      const closePalette = (restoreFocus = true) => {
        if (props.inline) {
          emit('escape')
          return
        }
        setOpen(false)
        emit('escape')
        if (restoreFocus) {
          void nextTick(() => triggerInput.value?.focus())
        }
      }

      watch([query, () => props.items], () => { activeIndex.value = 0 })

      watch(isOpen, async (opened) => {
        if (typeof document === 'undefined' || props.inline) return
        if (opened) {
          syncScopeTheme()
          activeIndex.value = 0
          await nextTick()
          input.value?.focus()
        }
      })

      const onGlobalKeydown = (event: KeyboardEvent) => {
        if (props.inline || !props.shortcut) return
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
          event.preventDefault()
          setOpen(!isOpen.value)
        } else if (event.key === 'Escape' && isOpen.value) {
          event.preventDefault()
          closePalette(true)
        }
      }

      onMounted(() => {
        syncScopeTheme()
        if (typeof window !== 'undefined') {
          window.addEventListener('keydown', onGlobalKeydown)
        }
      })

      onBeforeUnmount(() => {
        if (typeof window !== 'undefined') {
          window.removeEventListener('keydown', onGlobalKeydown)
        }
      })

      const update = (value: string) => { inner.value = value; emit('update:modelValue', value) }
      const choose = (item?: CommandPaletteItem) => {
        if (!item || item.disabled) return
        emit('select', item.id)
        if (!props.inline && props.closeOnSelect) {
          setOpen(false)
          void nextTick(() => triggerInput.value?.focus())
        }
      }

      const reveal = async () => {
        await nextTick()
        const row = activeId.value ? document.getElementById(optionId(activeId.value)) : null
        if (!row || !list.value) return
        const item = row.getBoundingClientRect(), box = list.value.getBoundingClientRect()
        if (item.top < box.top) list.value.scrollTop += item.top - box.top
        else if (item.bottom > box.bottom) list.value.scrollTop += item.bottom - box.bottom
      }

      const keydown = (event: KeyboardEvent) => {
        if (event.isComposing) return
        const count = enabled.value.length
        if (event.key === 'Escape') { event.preventDefault(); closePalette(true); return }
        if (event.key === 'Enter') { event.preventDefault(); choose(enabled.value[activeIndex.value]); return }
        if (!count) return
        if (event.metaKey || event.ctrlKey) {
          const match = enabled.value.find(item => item.shortcut?.replace(/⌘|Ctrl\+/g, '').toLowerCase() === event.key.toLowerCase())
          if (match) { event.preventDefault(); choose(match) }
          return
        }
        if (event.key === 'ArrowDown') activeIndex.value = (activeIndex.value + 1) % count
        else if (event.key === 'ArrowUp') activeIndex.value = (activeIndex.value + count - 1) % count
        else if (event.key === 'Home') activeIndex.value = 0
        else if (event.key === 'End') activeIndex.value = count - 1
        else return
        event.preventDefault()
        void reveal()
      }

      expose({
        focus: () => input.value?.focus(),
        open: openPalette,
        close: () => closePalette(false),
      })

      const text = (zh: string, en: string) => props.english ? en : zh

      const renderPanel = () => h('section', {
        class: 'v-command-palette',
        role: props.inline ? undefined : 'dialog',
        'aria-modal': props.inline ? undefined : 'true',
        'aria-label': props.ariaLabel,
        'data-lk-off': '',
      }, [
        h('div', { class: 'v-command-palette__search' }, [
          h(Input, {
            ref: input,
            id: `${uid}-input`,
            class: 'v-command-palette__input',
            modelValue: query.value,
            'onUpdate:modelValue': update,
            placeholder: props.placeholder,
            prefixIcon: Search,
            clearable: true,
            caretGlow: props.caretGlow,
            role: 'combobox',
            ariaLabel: props.ariaLabel,
            autocomplete: 'off',
            'aria-expanded': true,
            'aria-autocomplete': 'list',
            'aria-controls': `${uid}-list`,
            'aria-activedescendant': activeId.value ? optionId(activeId.value) : undefined,
            onKeydown: keydown,
          }),
        ]),
        h('div', {
          ref: list,
          id: `${uid}-list`,
          role: 'listbox',
          class: 'v-command-palette__list',
          'aria-label': text('可用命令', 'Available commands'),
        },
          matches.value.length ? groups.value.map(([group, items], groupIndex) =>
            h('div', { role: 'group', 'aria-labelledby': `${uid}-group-${groupIndex}`, class: 'v-command-palette__group', key: group }, [
              h('div', { id: `${uid}-group-${groupIndex}`, class: 'v-command-palette__group-label' }, group),
              ...items.map(item => h('div', {
                key: item.id,
                id: optionId(item.id),
                role: 'option',
                'aria-selected': item.id === activeId.value,
                'aria-disabled': item.disabled || undefined,
                class: ['v-command-palette__item', { 'is-active': item.id === activeId.value }],
                onPointermove: () => { const i = enabled.value.indexOf(item); if (i >= 0) activeIndex.value = i },
                onMousedown: (event: MouseEvent) => event.preventDefault(),
                onClick: () => choose(item),
              }, [
                item.icon ? h(Icon, { size: 18, 'aria-hidden': true }, () => h(item.icon!)) : null,
                h('span', { class: 'v-command-palette__label' }, item.label),
                item.shortcut ? h('kbd', { class: 'v-command-palette__shortcut' }, item.shortcut) : null,
              ])),
            ]),
          ) : [h('p', { class: 'v-command-palette__empty', role: 'status' }, props.emptyText)],
        ),
        h('footer', { class: 'v-command-palette__footer' }, [
          h('span', [h('kbd', '↑'), h('kbd', '↓'), text('选择', 'Navigate')]),
          h('span', [h('kbd', '↵'), text('执行', 'Open')]),
          h('span', { class: 'v-command-palette__escape' }, [h('kbd', 'Esc'), text('关闭', 'Close')]),
        ]),
      ])

      const renderTrigger = () => {
        if (slots.trigger) {
          return slots.trigger({ open: openPalette, isOpen: isOpen.value })
        }
        return h(Input, {
          ref: triggerInput,
          class: 'v-command-palette__trigger',
          modelValue: '',
          readonly: true,
          caretGlow: false,
          prefixIcon: Search,
          placeholder: props.triggerPlaceholder ?? text('搜索…', 'Search...'),
          ariaLabel: props.ariaLabel,
          'aria-haspopup': 'dialog',
          'aria-expanded': isOpen.value,
          onClick: openPalette,
          onKeydown: (event: KeyboardEvent) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              openPalette()
            }
          },
        }, props.shortcut
          ? {
              suffix: () => h('span', { class: 'v-command-palette__trigger-keys', 'aria-hidden': true }, [
                h('kbd', '⌘'),
                h('kbd', 'K'),
              ]),
            }
          : undefined)
      }

      return () => {
        if (props.inline) {
          return renderPanel()
        }
        return h('div', { ref: hostEl, class: 'v-command-palette__host' }, [
          renderTrigger(),
          h(Teleport, { to: 'body' }, [
            h(Transition, { name: 'v-command-palette-fade' }, {
              default: () => isOpen.value
                ? h('div', {
                    class: 'veyra-soft-relief v-command-palette__backdrop',
                    'data-theme': scopeTheme.value,
                    onMousedown: (event: MouseEvent) => {
                      if (event.target === event.currentTarget) closePalette(true)
                    },
                  }, [renderPanel()])
                : null,
            }),
          ]),
        ])
      }
    },
  })
}
