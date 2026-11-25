<script setup lang="ts">
import { ref } from 'vue'
import MaterialShowcaseContainer from '../MaterialShowcaseContainer.vue'
import FoundationSection from './FoundationSection.vue'
import FoundationTokens from './FoundationTokens.vue'
import { borderSamples, effectSamples, shadowSamples } from '../../data/flatGlassFoundations'
import { useFoundationShowcase } from '../../composables/useFoundationShowcase'

const { copy } = useFoundationShowcase()
const glassDialog = ref(false)
const dividerExample = '<div class="fg-divider" role="separator"></div>'
const effectSpecs = {
  gradient: ['用背景渐变强调片段。当前主题没有通用模糊半径。完整的 V5 复合背景见风格物料。', 'Use the background gradient for accents. This theme has no shared blur radius. See Style Materials for the complete V5 background.'],
  tint: ['半透明强调色与下层表面叠加，适合轻量的选中反馈。', 'Blend the translucent accent with the surface below for quiet selection feedback.'],
  glow: ['画布光晕叠在页面底色上，用于环境光。', 'Layer the canvas glow over the page fill for ambient lighting.'],
  opacity: ['Core 提供禁用态透明度。保留禁用语义和状态提示。', 'Core supplies disabled-state opacity. Retain disabled semantics and state cues.'],
  mask: ['遮罩减弱浮层背后的页面。Element Plus 将 --el-mask-color 映射到这个 Token。', 'The mask dims the page behind an overlay. Element Plus maps --el-mask-color to this token.'],
} as const
</script>

<template>
  <FoundationSection id="borders" :title="copy('边框与阴影', 'Borders & Shadows')" :description="copy('用边界分隔内容，用深度标识浮层和可交互物件。', 'Use boundaries to separate content and depth to distinguish overlays and interactive objects.')">
    <MaterialShowcaseContainer as="section" class="fnd-subitem" data-spec-group="borders">
      <template #heading><h4>{{ copy('边框', 'Borders') }}</h4></template>
      <ul class="fnd-effect-grid fnd-list">
        <li v-for="[token, zh, en] in borderSamples" :key="token">
          <div aria-hidden="true" class="fnd-boundary" :class="{ 'fnd-boundary-divider': token === '--fg-divider' }" :style="{ '--sample-boundary': 'var(' + token + ')' }" />
          <strong>{{ copy(zh, en) }}</strong><small>{{ copy('1px 实线', '1px solid') }}</small>
        </li>
      </ul>
      <template #spec>
        <p>{{ copy('边界使用 1px 实线。适配器的输入聚焦使用控件边框与光晕。', 'Use a 1px solid boundary. The adapter pairs the field focus ring with a halo.') }}</p>
        <FoundationTokens :title="copy('边框 CSS 映射', 'Border CSS mapping')" :tokens="[...borderSamples.map(([token]) => token), '--fg-focus-halo']" :example="dividerExample" />
      </template>
    </MaterialShowcaseContainer>
    <MaterialShowcaseContainer as="section" class="fnd-subitem" data-spec-group="shadows">
      <template #heading><h4>{{ copy('阴影', 'Shadows') }}</h4></template>
      <ul class="fnd-effect-grid fnd-list">
        <li v-for="[token, zh, en, hintZh, hintEn] in shadowSamples" :key="token">
          <div class="fnd-depth-wrap"><div class="fnd-depth" aria-hidden="true" :style="{ boxShadow: 'var(' + token + ')' }" /></div>
          <strong>{{ copy(zh, en) }}</strong><small>{{ copy(hintZh, hintEn) }}</small>
        </li>
      </ul>
      <template #spec>
        <p>{{ copy('普通菜单和短浮层使用单层阴影。V5 的复合阴影见风格物料。', 'Menus and short poppers use a single shadow layer. See Style Materials for layered V5 shadows.') }}</p>
        <FoundationTokens :title="copy('阴影 CSS 映射', 'Shadow CSS mapping')" :tokens="shadowSamples.map(([token]) => token)" />
      </template>
    </MaterialShowcaseContainer>
    <template #usage>
      <div class="fnd-actions fnd-focus-usage">
        <ElInput :placeholder="copy('使用 Tab 将焦点移到输入框', 'Tab to focus this field')" :aria-label="copy('键盘聚焦示例', 'Keyboard focus example')" class="fnd-field" />
        <ElPopover trigger="click" placement="top" :content="copy('短浮层使用一层阴影和清晰边界。', 'A short popper uses one shadow and a clear boundary.')">
          <template #reference><ElButton>{{ copy('比较浮层阴影', 'Compare popper shadow') }}</ElButton></template>
        </ElPopover>
      </div>
    </template>
  </FoundationSection>

  <FoundationSection id="effects" :title="copy('视觉效果', 'Effects')" :description="copy('查看可复用的渐变、叠色、光晕、透明度和遮罩。', 'Explore reusable gradients, tints, glow, opacity and masks.')">
    <ul class="fnd-effect-grid fnd-list">
      <MaterialShowcaseContainer v-for="[id, token, zh, en, hintZh, hintEn] in effectSamples" :key="token" as="li" :data-spec-group="id">
        <div class="fnd-effect-preview" :class="['fnd-effect-' + id, { 'fg-canvas': id === 'glow' }]" :style="{ '--sample-effect': 'var(' + token + ')' }" aria-hidden="true"><span /></div>
        <div><strong>{{ copy(zh, en) }}</strong><small>{{ copy(hintZh, hintEn) }}</small></div>
        <template #spec>
          <p>{{ copy(effectSpecs[id][0], effectSpecs[id][1]) }}</p>
          <FoundationTokens :title="copy(zh + ' CSS 映射', en + ' CSS mapping')" :tokens="[token]" />
        </template>
      </MaterialShowcaseContainer>
    </ul>
    <template #usage>
      <div class="fnd-actions">
        <ElButton @click="glassDialog = true">{{ copy('打开遮罩示例', 'Open overlay demo') }}</ElButton>
        <RouterLink :to="{ query: { ...$route.query, section: 'materials' }, hash: '' }">{{ copy('查看扫描光与材质规格', 'View scan and material specs') }}</RouterLink>
      </div>
      <ElDialog v-model="glassDialog" :title="copy('遮罩与前景', 'Mask and foreground')" append-to-body width="min(420px, calc(100vw - 32px))">
        <p>{{ copy('遮罩压低页面亮度，浮层保留独立材质与边界。', 'The mask dims the page while the dialog retains its own material and boundary.') }}</p>
        <template #footer><ElButton @click="glassDialog = false">{{ copy('关闭遮罩示例', 'Close overlay demo') }}</ElButton></template>
      </ElDialog>
    </template>
  </FoundationSection>
</template>
