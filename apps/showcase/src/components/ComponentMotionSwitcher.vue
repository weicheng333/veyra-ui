<script setup lang="ts">
import { computed, shallowRef, ref, watch, type Component } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  COMPONENT_MOTION_MATRIX,
  MOTION_EFFECT_CATALOG,
  resolveComponentMotionEffect,
  type MotionComponentKey,
  type MotionEffectId,
} from '@veyra-ui/core/vue'
import 'element-plus/theme-chalk/el-alert.css'
import 'element-plus/theme-chalk/el-button.css'
import 'element-plus/theme-chalk/el-card.css'
import 'element-plus/theme-chalk/el-check-tag.css'
import 'element-plus/theme-chalk/el-input.css'
import 'element-plus/theme-chalk/el-segmented.css'
import 'element-plus/theme-chalk/el-tag.css'
import MaterialShowcaseContainer from './MaterialShowcaseContainer.vue'
import CodeBlock from './CodeBlock.vue'
import type { ThemeManifestAsset } from '../data/themeTaxonomy'

const props = defineProps<{
  asset: ThemeManifestAsset
  theme: 'soft-relief' | 'flat-glass'
  componentKey: MotionComponentKey
  ownDetailHeader?: boolean
}>()

const { locale } = useI18n()
const isZh = computed(() => locale.value === 'zh-CN')
const copy = (zh: string, en: string) => (isZh.value ? zh : en)

interface ThemeComponentKit {
  VButton: Component
  VCard: Component
  VInput: Component
  VTag: Component
  VCheckTag: Component
  VAlert: Component
  VSegmented: Component
}

const kitRef = shallowRef<ThemeComponentKit | null>(null)
const kitCache = new Map<string, Promise<ThemeComponentKit>>()

function loadThemeKit(themeId: 'soft-relief' | 'flat-glass'): Promise<ThemeComponentKit> {
  let cached = kitCache.get(themeId)
  if (!cached) {
    cached = (
      themeId === 'soft-relief'
        ? import('@veyra-ui/theme-soft-relief')
        : import('@veyra-ui/theme-flat-glass')
    ).then((mod) => ({
      VButton: mod.VButton,
      VCard: mod.VCard,
      VInput: mod.VInput,
      VTag: mod.VTag,
      VCheckTag: mod.VCheckTag,
      VAlert: mod.VAlert,
      VSegmented: mod.VSegmented,
    }))
    kitCache.set(themeId, cached)
  }
  return cached
}

watch(
  () => props.theme,
  async (themeId) => {
    kitRef.value = await loadThemeKit(themeId)
  },
  { immediate: true },
)

const selectedEffect = ref<MotionEffectId>('auto')
watch(
  () => props.componentKey,
  () => {
    selectedEffect.value = 'auto'
  },
)

const spec = computed(() => COMPONENT_MOTION_MATRIX[props.componentKey])
const availableEffects = computed<readonly MotionEffectId[]>(
  () => (spec.value?.effects ?? ['auto', 'none']) as readonly MotionEffectId[],
)
const resolvedEffect = computed(() =>
  resolveComponentMotionEffect(props.componentKey, selectedEffect.value, props.theme),
)

const effectOptions = computed(() =>
  availableEffects.value.map((id) => {
    const meta = MOTION_EFFECT_CATALOG[id]
    return {
      id,
      label: isZh.value ? meta.label.zh : meta.label.en,
      description: isZh.value ? meta.description.zh : meta.description.en,
    }
  }),
)

const activeMeta = computed(() => MOTION_EFFECT_CATALOG[selectedEffect.value])
const resolvedMeta = computed(
  () => MOTION_EFFECT_CATALOG[resolvedEffect.value as MotionEffectId] ?? MOTION_EFFECT_CATALOG.none,
)

const previewInput = ref('Veyra Motion UI')
const checkedA = ref(true)
const checkedB = ref(false)
const segValue = ref('Lumen')
const segOptions = ['Lumen', 'Beam', 'Scan']

const liveCode = computed(() => {
  const pkg = `@veyra-ui/theme-${props.theme}`
  const propAttr = selectedEffect.value === 'auto' ? '' : ` motion-effect="${selectedEffect.value}"`
  const openScript = '<' + 'script setup lang="ts">'
  const closeScript = '</' + 'script>'
  const wrapSfc = (imports: string[], templateBody: string, setupLines: string[] = []) =>
    [openScript, ...imports, ...setupLines, closeScript, '', '<template>', `  ${templateBody}`, '</template>'].join('\n')

  switch (props.componentKey) {
    case 'VButton':
      return wrapSfc([`import { VButton } from '${pkg}'`], `<VButton type="primary"${propAttr}>${copy('执行操作', 'Run Action')}</VButton>`)
    case 'VCard':
      return wrapSfc([`import { VCard } from '${pkg}'`], `<VCard${propAttr} shadow="never">${copy('表面内容', 'Card Content')}</VCard>`)
    case 'VInput':
      return wrapSfc(
        [`import { ref } from 'vue'`, `import { VInput } from '${pkg}'`],
        `<VInput v-model="value"${propAttr} placeholder="${copy('输入内容体验动效…', 'Type or hover…')}" />`,
        [`const value = ref('')`],
      )
    case 'VTag':
      return wrapSfc([`import { VTag } from '${pkg}'`], `<VTag type="primary"${propAttr}>VEYRUI Motion</VTag>`)
    case 'VCheckTag':
      return wrapSfc(
        [`import { ref } from 'vue'`, `import { VCheckTag } from '${pkg}'`],
        `<VCheckTag v-model:checked="checked"${propAttr}>${copy('可交互标签', 'Interactive Tag')}</VCheckTag>`,
        [`const checked = ref(true)`],
      )
    case 'VAlert':
      return wrapSfc(
        [`import { VAlert } from '${pkg}'`],
        `<VAlert type="info"${propAttr} title="${copy('系统提示标题', 'System Notice')}" :closable="false" show-icon />`,
      )
    case 'VSegmented':
      return wrapSfc(
        [`import { ref } from 'vue'`, `import { VSegmented } from '${pkg}'`],
        `<VSegmented v-model="mode" :options="['Lumen', 'Beam', 'Scan']"${propAttr} />`,
        [`const mode = ref('Lumen')`],
      )
    default:
      return ''
  }
})
</script>

<template>
  <MaterialShowcaseContainer
    :id="ownDetailHeader ? asset.anchorId : `${asset.anchorId}-motion`"
    :data-asset-id="ownDetailHeader ? asset.id : undefined"
    :detail-asset="ownDetailHeader ? asset : undefined"
    class="motion-switcher-container"
  >
    <template v-if="!ownDetailHeader" #heading>
      <div class="motion-switcher-head">
        <h4>{{ copy('交互与光影切换 · motionEffect', 'Interactive Motion Switcher · motionEffect') }}</h4>
      </div>
    </template>

    <div class="motion-switcher" :data-motion-component="componentKey">
      <div class="motion-switcher-header">
        <div class="motion-switcher-title-row">
          <strong class="motion-switcher-title">
            {{ copy('交互与光影切换（按需加载）', 'Motion & Lighting Switcher (On-Demand)') }}
          </strong>
          <span class="motion-active-badge" data-motion-resolved>
            {{
              selectedEffect === 'auto'
                ? copy(`默认生效：${resolvedMeta.label.zh} (${resolvedEffect})`, `Default: ${resolvedMeta.label.en} (${resolvedEffect})`)
                : copy(`当前配置：${activeMeta.label.zh} (${resolvedEffect})`, `Active: ${activeMeta.label.en} (${resolvedEffect})`)
            }}
          </span>
        </div>
        <p class="motion-switcher-desc">
          {{ copy(resolvedMeta.description.zh, resolvedMeta.description.en) }}
        </p>
      </div>

      <div
        v-if="kitRef"
        class="motion-switcher-controls"
        role="group"
        :aria-label="copy('切换组件交互动效', 'Switch component motion effect')"
      >
        <component
          :is="kitRef.VButton"
          v-for="opt in effectOptions"
          :key="opt.id"
          size="small"
          motion-effect="none"
          :type="selectedEffect === opt.id ? 'primary' : 'default'"
          :aria-pressed="selectedEffect === opt.id"
          :data-motion-option="opt.id"
          @click="selectedEffect = opt.id"
        >
          {{ opt.label }}
        </component>
      </div>

      <div v-if="kitRef" class="motion-switcher-stage" data-motion-stage>
        <template v-if="componentKey === 'VButton'">
          <component :is="kitRef.VButton" type="primary" :motion-effect="selectedEffect">
            {{ copy('主要行动按钮', 'Primary Action') }}
          </component>
          <component :is="kitRef.VButton" :motion-effect="selectedEffect">
            {{ copy('默认按钮（悬停 / 点击触发）', 'Default (Hover / Click)') }}
          </component>
        </template>

        <template v-else-if="componentKey === 'VCard'">
          <component
            :is="kitRef.VCard"
            class="motion-card-sample"
            shadow="never"
            :motion-effect="selectedEffect"
          >
            <div class="motion-card-inner">
              <strong>{{ copy('交互式表面卡片 · VCard', 'Interactive Surface · VCard') }}</strong>
              <p>
                {{
                  copy(
                    '通过单一 motionEffect 属性按需挂载光影，旧状态在切换时自动清理，互不重叠。',
                    'Mount lighting on demand via a single mutually-exclusive motionEffect prop.',
                  )
                }}
              </p>
            </div>
          </component>
        </template>

        <template v-else-if="componentKey === 'VInput'">
          <div class="motion-input-sample">
            <component
              :is="kitRef.VInput"
              v-model="previewInput"
              :motion-effect="selectedEffect"
              clearable
              :placeholder="copy('聚焦、悬停或输入文字观察效果…', 'Focus, hover or type to test…')"
            />
          </div>
        </template>

        <template v-else-if="componentKey === 'VTag'">
          <component :is="kitRef.VTag" type="primary" :motion-effect="selectedEffect">
            {{ copy('高优先级标注', 'Featured Tag') }}
          </component>
          <component :is="kitRef.VTag" type="success" :motion-effect="selectedEffect">
            {{ copy('状态正常', 'Healthy') }}
          </component>
          <component :is="kitRef.VTag" type="warning" :motion-effect="selectedEffect">
            AI Ready
          </component>
        </template>

        <template v-else-if="componentKey === 'VCheckTag'">
          <component :is="kitRef.VCheckTag" :checked="checkedA" :motion-effect="selectedEffect" @change="checkedA = $event">
            {{ copy('已选中筛选', 'Selected Filter') }}
          </component>
          <component :is="kitRef.VCheckTag" :checked="checkedB" :motion-effect="selectedEffect" @change="checkedB = $event">
            {{ copy('点击切换选中', 'Click to Toggle') }}
          </component>
        </template>

        <template v-else-if="componentKey === 'VAlert'">
          <component
            :is="kitRef.VAlert"
            class="motion-alert-sample"
            type="info"
            :closable="false"
            show-icon
            :motion-effect="selectedEffect"
            :title="copy('重要系统提示 · 与原生 effect 完全独立', 'System Banner · Independent of EP effect prop')"
            :description="copy('默认静默保持高可读性，仅对需要视觉吸引的关键横幅按需启用 motionEffect。', 'Quiet by default; attach motionEffect only when a critical banner needs emphasis.')"
          />
        </template>

        <template v-else-if="componentKey === 'VSegmented'">
          <component
            :is="kitRef.VSegmented"
            v-model="segValue"
            :options="segOptions"
            :motion-effect="selectedEffect"
          />
        </template>
      </div>

      <CodeBlock :title="copy('Vue 调用代码', 'Vue Usage')" :code="liveCode" />
    </div>
  </MaterialShowcaseContainer>
</template>

<style scoped>
.motion-switcher {
  display: grid;
  gap: 14px;
  padding: 16px;
  border-radius: 14px;
  border: 1px solid var(--line, var(--fg-divider, rgba(128, 128, 128, 0.2)));
  background: color-mix(in srgb, var(--lk-panel, var(--fg-surface-deep, transparent)) 65%, transparent);
}

.motion-switcher-header {
  display: grid;
  gap: 4px;
}

.motion-switcher-title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
}

.motion-switcher-title {
  font-size: 14px;
  font-weight: 600;
}

.motion-active-badge {
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--accent, var(--fg-accent-primary, #f56a1c)) 14%, transparent);
  color: var(--accent, var(--fg-accent-light-3, #f89155));
  font-weight: 500;
}

.motion-switcher-desc {
  margin: 0;
  font-size: 13px;
  color: var(--muted, var(--fg-text-secondary, #8c939d));
}

.motion-switcher-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.motion-switcher-stage {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  min-height: 84px;
  padding: 20px;
  border-radius: 12px;
  border: 1px dashed var(--line, var(--fg-border-soft, rgba(128, 128, 128, 0.28)));
}

.motion-card-sample {
  width: min(100%, 420px);
}

.motion-card-inner {
  display: grid;
  gap: 6px;
}

.motion-card-inner p {
  margin: 0;
  font-size: 13px;
  color: var(--muted, var(--fg-text-secondary, #8c939d));
}

.motion-input-sample {
  width: min(100%, 360px);
}

.motion-alert-sample {
  width: min(100%, 560px);
}
</style>
