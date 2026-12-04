<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { VIcon as FlatGlassIcon } from '@veyra-ui/theme-flat-glass/icon'
import { VIcon as SoftReliefIcon } from '@veyra-ui/theme-soft-relief/icon'
import {
  Bell,
  Calendar,
  Check,
  Compass,
  DataAnalysis,
  Grid,
  Search,
  Setting,
  Star,
} from '@element-plus/icons-vue'
import type { ThemeManifestAsset } from '../data/themeTaxonomy'

const props = defineProps<{
  asset: ThemeManifestAsset
  surfaceVariant: 'flat-glass' | 'soft-relief'
}>()

const { locale } = useI18n()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)

const slug = computed(() =>
  props.asset.anchorId
    .replace(/^component-/, '')
    .replace(/^foundation-/, '')
    .replace(/^material-/, '')
    .replace(/^template-/, ''),
)

const isSoft = computed(() => props.surfaceVariant === 'soft-relief')
const VIcon = computed(() => isSoft.value ? SoftReliefIcon : FlatGlassIcon)

const previewKind = computed(() => {
  const { category, subcategoryId } = props.asset
  if (category === 'foundations') return `fnd-${subcategoryId}`
  if (category === 'materials') return `mat-${slug.value}`
  if (category === 'page-templates') return 'page-template'

  const s = slug.value
  if (['button', 'link'].includes(s)) return 'comp-button'
  if (['input', 'input-number', 'auto-complete', 'mention', 'input-tag', 'form'].includes(s)) return 'comp-input'
  if (['switch', 'slider', 'rate'].includes(s)) return 'comp-toggle'
  if (['checkbox', 'radio', 'checkbox-radio', 'select', 'cascader', 'tree-select'].includes(s)) return 'comp-choice'
  if (['tabs', 'segmented', 'breadcrumb', 'pagination', 'steps', 'menu'].includes(s)) return 'comp-nav'
  if (['dialog', 'drawer', 'popover', 'popconfirm', 'tooltip', 'dropdown', 'context-menu'].includes(s)) return 'comp-overlay'
  if (['table', 'virtualized-table', 'descriptions', 'transfer'].includes(s)) return 'comp-table'
  if (['telemetry-gauge', 'statistic', 'progress'].includes(s)) return 'comp-metric'
  if (['calendar', 'date-picker', 'date-picker-panel', 'time-picker', 'time-select'].includes(s)) return 'comp-calendar'
  if (['alert', 'message', 'notification', 'result', 'loading', 'skeleton'].includes(s)) return 'comp-feedback'
  if (['theme-switcher', 'command-palette'].includes(s)) return 'comp-system'
  if (['layout', 'layout-container', 'space', 'divider', 'splitter', 'scrollbar'].includes(s)) return 'comp-layout'
  if (s === 'credit-card') return 'comp-card-biz'
  return 'comp-card'
})
</script>

<template>
  <div class="acp-stage" :class="[previewKind, isSoft ? 'is-soft' : 'is-flat']" aria-hidden="true">
    <!-- Foundations -->
    <div v-if="previewKind === 'fnd-color'" class="acp-swatches">
      <span class="acp-dot d1" />
      <span class="acp-dot d2" />
      <span class="acp-dot d3" />
      <span class="acp-dot d4" />
      <span class="acp-dot d5" />
    </div>

    <div v-else-if="previewKind === 'fnd-typography'" class="acp-typo">
      <strong>Aa</strong>
      <div>
        <span>Display · 28px</span>
        <small>Body 14 / Mono 12</small>
      </div>
    </div>

    <div v-else-if="previewKind === 'fnd-icon'" class="acp-icons">
      <span class="acp-icon-tile"><VIcon :size="15"><Search /></VIcon></span>
      <span class="acp-icon-tile"><VIcon :size="15"><Grid /></VIcon></span>
      <span class="acp-icon-tile"><VIcon :size="15"><Star /></VIcon></span>
      <span class="acp-icon-tile"><VIcon :size="15"><Setting /></VIcon></span>
    </div>

    <div v-else-if="previewKind === 'fnd-spacing'" class="acp-bars">
      <span class="acp-bar" style="width: 24%" />
      <span class="acp-bar" style="width: 48%" />
      <span class="acp-bar" style="width: 76%" />
    </div>

    <div v-else-if="previewKind === 'fnd-sizing'" class="acp-sizing">
      <span style="height: 24px">36</span>
      <span style="height: 32px">40</span>
      <span style="height: 40px">48</span>
    </div>

    <div v-else-if="previewKind === 'fnd-radius'" class="acp-radii">
      <span style="border-radius: 6px" />
      <span style="border-radius: 14px" />
      <span style="border-radius: 999px" />
    </div>

    <div v-else-if="previewKind === 'fnd-border'" class="acp-borders">
      <span class="b-hairline" />
      <span class="b-focus" />
    </div>

    <!-- Materials -->
    <div v-else-if="previewKind.startsWith('mat-')" class="acp-material" :class="{ 'is-recessed': previewKind === 'mat-recessed', 'is-glass': previewKind.includes('v5') || previewKind.includes('glass') }">
      <span>{{ previewKind === 'mat-recessed' ? 'RECESSED' : (previewKind.includes('v5') ? 'V5 GLASS' : 'SURFACE') }}</span>
    </div>

    <!-- Page Templates -->
    <div v-else-if="previewKind === 'page-template'" class="acp-template">
      <div class="acp-tpl-top"><i /><i /></div>
      <div class="acp-tpl-body">
        <div class="acp-tpl-side" />
        <div class="acp-tpl-main">
          <div class="acp-tpl-card" />
          <div class="acp-tpl-card" />
        </div>
      </div>
    </div>

    <!-- Components -->
    <div v-else-if="previewKind === 'comp-button'" class="acp-row">
      <span class="acp-btn primary">{{ copy('主按钮', 'Primary') }}</span>
      <span class="acp-btn ghost">{{ copy('次级', 'Ghost') }}</span>
    </div>

    <div v-else-if="previewKind === 'comp-input'" class="acp-input-box">
      <VIcon :size="13"><Search /></VIcon>
      <span>{{ copy('输入内容…', 'Type here...') }}</span>
      <i class="acp-cursor" />
    </div>

    <div v-else-if="previewKind === 'comp-toggle'" class="acp-row">
      <span class="acp-switch on"><i /></span>
      <span class="acp-slider"><i /></span>
    </div>

    <div v-else-if="previewKind === 'comp-choice'" class="acp-row">
      <span class="acp-check checked"><VIcon :size="11"><Check /></VIcon></span>
      <span class="acp-select-pill">{{ copy('已选择项', 'Selected') }} ▾</span>
    </div>

    <div v-else-if="previewKind === 'comp-nav'" class="acp-tabs-mini">
      <span class="is-on">{{ copy('概览', 'Overview') }}</span>
      <span>{{ copy('详情', 'Details') }}</span>
      <span>{{ copy('规则', 'Specs') }}</span>
    </div>

    <div v-else-if="previewKind === 'comp-overlay'" class="acp-modal-mini">
      <div class="acp-modal-head"><i /><i /></div>
      <div class="acp-modal-line" />
      <div class="acp-modal-line short" />
    </div>

    <div v-else-if="previewKind === 'comp-table'" class="acp-table-mini">
      <div class="acp-tr head"><span /><span /><span /></div>
      <div class="acp-tr"><span /><span /><span /></div>
      <div class="acp-tr"><span /><span /><span /></div>
    </div>

    <div v-else-if="previewKind === 'comp-metric'" class="acp-metric">
      <VIcon :size="16" class="acp-metric-ico"><DataAnalysis /></VIcon>
      <div>
        <strong>94.2%</strong>
        <div class="acp-prog"><i /></div>
      </div>
    </div>

    <div v-else-if="previewKind === 'comp-calendar'" class="acp-cal">
      <VIcon :size="15"><Calendar /></VIcon>
      <div class="acp-cal-grid">
        <span /><span class="on" /><span /><span />
        <span /><span /><span /><span />
      </div>
    </div>

    <div v-else-if="previewKind === 'comp-feedback'" class="acp-toast">
      <VIcon :size="14"><Bell /></VIcon>
      <span>{{ copy('状态已同步', 'Status synced') }}</span>
    </div>

    <div v-else-if="previewKind === 'comp-system'" class="acp-sys">
      <VIcon :size="14"><Compass /></VIcon>
      <kbd>⌘K</kbd>
      <span>{{ copy('快捷指令', 'Command') }}</span>
    </div>

    <div v-else-if="previewKind === 'comp-layout'" class="acp-grid-mini wide">
      <span />
      <span />
      <span />
      <span />
    </div>

    <div v-else-if="previewKind === 'comp-card-biz'" class="acp-biz-card">
      <div class="acp-biz-top"><span class="acp-chip-dot" /><small>LIVE</small></div>
      <strong>24.5°C</strong>
      <div class="acp-prog"><i /></div>
    </div>

    <div v-else class="acp-card-mini">
      <div class="acp-card-line lg" />
      <div class="acp-card-line" />
      <div class="acp-card-line sm" />
    </div>
  </div>
</template>

<style scoped>
.acp-stage {
  --acp-fg: var(--fg, var(--fg-text-primary, #e7e7e9));
  --acp-muted: var(--muted, var(--fg-text-secondary, #9999a2));
  --acp-accent: var(--fg-accent-primary, var(--accent, #f56a1c));
  --acp-line: var(--line, var(--fg-divider, rgba(255, 255, 255, 0.12)));
  --acp-chip: color-mix(in srgb, var(--acp-fg) 9%, transparent);
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  padding: 10px 14px;
  color: var(--acp-fg);
}
.acp-stage.is-soft {
  --acp-accent: var(--lk-glow, var(--accent, #9a5a00));
}

.acp-swatches { display: flex; gap: 8px; }
.acp-dot { width: 24px; height: 24px; border-radius: 999px; border: 1px solid var(--acp-line); }
.acp-dot.d1 { background: var(--acp-accent); }
.acp-dot.d2 { background: color-mix(in srgb, var(--acp-accent) 55%, var(--acp-fg)); }
.acp-dot.d3 { background: var(--acp-fg); }
.acp-dot.d4 { background: var(--acp-muted); }
.acp-dot.d5 { background: var(--acp-chip); }

.acp-typo { display: flex; align-items: center; gap: 12px; }
.acp-typo strong { font-size: 30px; line-height: 1; font-weight: 700; color: var(--acp-accent); }
.acp-typo div { display: grid; gap: 2px; font-size: 11px; color: var(--acp-muted); }
.acp-typo span { color: var(--acp-fg); font-weight: 600; font-size: 12px; }

.acp-icons { display: flex; gap: 8px; }
.acp-icon-tile {
  width: 34px; height: 34px; border-radius: 10px;
  display: grid; place-items: center;
  background: var(--acp-chip); border: 1px solid var(--acp-line);
}

.acp-bars { width: 78%; display: grid; gap: 7px; }
.acp-bar { height: 8px; border-radius: 999px; background: var(--acp-accent); opacity: 0.85; }

.acp-sizing { display: flex; align-items: flex-end; gap: 8px; }
.acp-sizing span {
  width: 34px; border-radius: 8px; display: grid; place-items: center;
  font-size: 11px; font-weight: 600; background: var(--acp-chip); border: 1px solid var(--acp-line);
}

.acp-radii { display: flex; gap: 10px; }
.acp-radii span { width: 34px; height: 34px; background: var(--acp-chip); border: 1.5px solid var(--acp-accent); }

.acp-borders { display: flex; gap: 12px; }
.acp-borders span { width: 46px; height: 34px; border-radius: 10px; background: var(--acp-chip); }
.acp-borders .b-hairline { border: 1px solid var(--acp-line); }
.acp-borders .b-focus { border: 2px solid var(--acp-accent); }

.acp-shadow-pair { display: flex; gap: 14px; }
.acp-shadow-pair span { width: 42px; height: 32px; border-radius: 10px; background: var(--acp-chip); border: 1px solid var(--acp-line); }
.acp-shadow-pair .s-high { box-shadow: 0 8px 18px rgba(0, 0, 0, 0.28); border-color: var(--acp-accent); }

.acp-opacity { display: flex; gap: 8px; width: 72%; }
.acp-opacity span { flex: 1; height: 22px; border-radius: 8px; background: var(--acp-accent); }

.acp-grid-mini { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; width: 78%; }
.acp-grid-mini.wide { grid-template-columns: repeat(4, 1fr); }
.acp-grid-mini span { height: 28px; border-radius: 8px; background: var(--acp-chip); border: 1px solid var(--acp-line); }

.acp-material {
  width: 78%; height: 52px; border-radius: 14px; display: grid; place-items: center;
  font-size: 11px; font-weight: 650; letter-spacing: 0.08em;
  background: color-mix(in srgb, var(--acp-fg) 8%, transparent);
  border: 1px solid var(--acp-line);
}
.acp-material.is-glass {
  background: radial-gradient(circle at 18% 15%, rgba(255, 255, 255, 0.14), rgba(255, 255, 255, 0.03));
  border-color: rgba(255, 255, 255, 0.18);
}
.acp-material.is-recessed {
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.22);
}

.acp-template { width: 82%; display: grid; gap: 5px; }
.acp-tpl-top { height: 10px; border-radius: 5px; background: var(--acp-chip); display: flex; gap: 4px; align-items: center; padding: 0 6px; }
.acp-tpl-top i { width: 6px; height: 4px; border-radius: 2px; background: var(--acp-accent); }
.acp-tpl-body { display: grid; grid-template-columns: 28% 1fr; gap: 5px; }
.acp-tpl-side { height: 36px; border-radius: 6px; background: var(--acp-chip); }
.acp-tpl-main { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
.acp-tpl-card { height: 36px; border-radius: 6px; background: var(--acp-chip); border: 1px solid var(--acp-line); }

.acp-row { display: flex; align-items: center; gap: 10px; }
.acp-btn { padding: 6px 13px; border-radius: 999px; font-size: 11.5px; font-weight: 600; }
.acp-btn.primary { background: var(--acp-accent); color: #fff; }
.is-soft .acp-btn.primary { color: #161412; }
.acp-btn.ghost { background: var(--acp-chip); border: 1px solid var(--acp-line); }

.acp-input-box {
  width: 82%; height: 34px; padding: 0 11px; border-radius: 10px;
  display: flex; align-items: center; gap: 7px; font-size: 11.5px; color: var(--acp-muted);
  background: var(--acp-chip); border: 1px solid var(--acp-line);
}
.acp-cursor { width: 1.5px; height: 13px; background: var(--acp-accent); margin-left: auto; }

.acp-switch { width: 38px; height: 22px; border-radius: 999px; background: var(--acp-accent); padding: 3px; display: flex; justify-content: flex-end; }
.acp-switch i { width: 16px; height: 16px; border-radius: 999px; background: #fff; }
.acp-slider { width: 68px; height: 6px; border-radius: 999px; background: var(--acp-chip); position: relative; }
.acp-slider i { position: absolute; left: 55%; top: -4px; width: 14px; height: 14px; border-radius: 999px; background: var(--acp-accent); }

.acp-check {
  width: 20px; height: 20px; border-radius: 6px; display: grid; place-items: center;
  background: var(--acp-accent); color: #fff;
}
.acp-select-pill {
  padding: 5px 12px; border-radius: 9px; font-size: 11.5px;
  background: var(--acp-chip); border: 1px solid var(--acp-line);
}

.acp-tabs-mini { display: flex; gap: 4px; padding: 4px; border-radius: 11px; background: var(--acp-chip); font-size: 11px; color: var(--acp-muted); }
.acp-tabs-mini span { padding: 4px 9px; border-radius: 8px; }
.acp-tabs-mini .is-on { background: var(--acp-accent); color: #fff; font-weight: 600; }
.is-soft .acp-tabs-mini .is-on { color: #161412; }

.acp-modal-mini { width: 70%; padding: 8px 10px; border-radius: 10px; background: var(--acp-chip); border: 1px solid var(--acp-line); display: grid; gap: 5px; }
.acp-modal-head { display: flex; justify-content: space-between; }
.acp-modal-head i { width: 16px; height: 5px; border-radius: 3px; background: var(--acp-accent); }
.acp-modal-line { height: 5px; border-radius: 3px; background: var(--acp-line); }
.acp-modal-line.short { width: 62%; }

.acp-table-mini { width: 80%; display: grid; gap: 5px; }
.acp-tr { display: grid; grid-template-columns: 1.2fr 1fr 0.7fr; gap: 6px; }
.acp-tr span { height: 7px; border-radius: 4px; background: var(--acp-chip); }
.acp-tr.head span { background: color-mix(in srgb, var(--acp-accent) 45%, transparent); }

.acp-metric { display: flex; align-items: center; gap: 10px; width: 72%; }
.acp-metric-ico { color: var(--acp-accent); }
.acp-metric > div { flex: 1; display: grid; gap: 5px; }
.acp-metric strong { font-size: 15px; line-height: 1; }
.acp-prog { height: 6px; width: 100%; border-radius: 999px; background: var(--acp-chip); overflow: hidden; }
.acp-prog i { display: block; width: 72%; height: 100%; border-radius: 999px; background: var(--acp-accent); }

.acp-cal { display: flex; align-items: center; gap: 12px; }
.acp-cal-grid { display: grid; grid-template-columns: repeat(4, 12px); gap: 4px; }
.acp-cal-grid span { width: 12px; height: 12px; border-radius: 4px; background: var(--acp-chip); }
.acp-cal-grid .on { background: var(--acp-accent); }

.acp-toast {
  display: inline-flex; align-items: center; gap: 8px; padding: 7px 14px; border-radius: 12px;
  font-size: 11.5px; font-weight: 550; background: var(--acp-chip); border: 1px solid var(--acp-accent);
}

.acp-sys { display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 10px; background: var(--acp-chip); border: 1px solid var(--acp-line); font-size: 11.5px; }
.acp-sys kbd { padding: 1px 5px; border-radius: 5px; font-size: 10.5px; background: color-mix(in srgb, var(--acp-accent) 20%, transparent); color: var(--acp-accent); }

.acp-biz-card { width: 74%; padding: 8px 10px; border-radius: 10px; background: var(--acp-chip); border: 1px solid var(--acp-line); display: grid; gap: 5px; }
.acp-biz-top { display: flex; align-items: center; justify-content: space-between; font-size: 10px; color: var(--acp-muted); }
.acp-chip-dot { width: 8px; height: 8px; border-radius: 999px; background: var(--acp-accent); }
.acp-biz-card strong { font-size: 14px; line-height: 1; }

.acp-card-mini { width: 76%; padding: 9px 11px; border-radius: 10px; background: var(--acp-chip); border: 1px solid var(--acp-line); display: grid; gap: 6px; }
.acp-card-line { height: 6px; width: 85%; border-radius: 4px; background: var(--acp-line); }
.acp-card-line.lg { width: 52%; background: var(--acp-accent); opacity: 0.78; }
.acp-card-line.sm { width: 64%; }
</style>
