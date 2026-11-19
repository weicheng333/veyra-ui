<template>
  <div class="fg-container scene-page">
    <header class="scene-head fg-stack--tight">
      <p class="fg-eyebrow">{{ t('scene.eyebrow') }}</p>
      <h1 class="fg-page-title" v-html="titleHtml" />
      <p class="fg-lead">{{ pick(skin.pageLead, locale) }}</p>

      <div class="fg-row scene-controls">
        <div class="fg-segmented" role="tablist" :aria-label="t('scene.skinLabel')">
          <button
            v-for="id in scene.skins"
            :key="id"
            type="button"
            role="tab"
            class="fg-segmented-item"
            :aria-selected="skinId === id"
            @click="selectSkin(id)"
          >{{ pick(SKINS[id].name, locale) }}</button>
        </div>
      </div>

      <div class="scene-proves">
        <span class="scene-proves-label">{{ t('scene.provesLabel') }}</span>
        <span v-for="(claim, i) in scene.proves" :key="i" class="fg-tag">{{ pick(claim, locale) }}</span>
      </div>
    </header>

    <div class="fg-grid--sidebar scene-body">
      <aside class="fg-sidebar" :aria-label="t('scene.navLabel')">
        <div class="fg-sidebar-head">
          <span class="fg-sidebar-title">{{ pick(skin.brand, locale) }}</span>
        </div>
        <nav class="fg-sidebar-nav">
          <div v-for="group in skin.nav" :key="group.id" class="fg-side-group">
            <div class="fg-sidebar-label">{{ pick(group.label, locale) }}</div>
            <button
              v-for="item in group.items"
              :key="item.id"
              type="button"
              class="fg-sidebar-link scene-nav-link"
              :class="{ 'is-active': currentNav === item.id }"
              :disabled="item.disabled"
              :aria-current="currentNav === item.id ? 'true' : undefined"
              @click="activeNav = item.id"
            >
              <span>{{ pick(item.label, locale) }}</span>
              <span v-if="item.count" class="scene-nav-count">{{ item.count }}</span>
            </button>
          </div>
        </nav>
      </aside>

      <main class="scene-main">
        <div class="fg-row--between scene-toolbar">
          <label class="scene-search">
            <span class="sr-only">{{ t('scene.searchLabel') }}</span>
            <input class="fg-input" type="search" :placeholder="pick(skin.searchPlaceholder, locale)" />
          </label>
          <div class="fg-segmented" role="tablist" :aria-label="t('scene.filtersLabel')">
            <button
              v-for="(filter, i) in skin.filters"
              :key="i"
              type="button"
              role="tab"
              class="fg-segmented-item"
              :aria-selected="activeFilter === i"
              @click="activeFilter = i"
            >{{ pick(filter, locale) }}</button>
          </div>
        </div>

        <div class="fg-grid--3 scene-grid">
          <article v-for="card in skin.cards" :key="card.id" class="fg-card scene-card">
            <div class="scene-cover" :data-tone="card.tone" aria-hidden="true">
              <span class="fg-tag">{{ pick(skin.kindLabels[card.kind], locale) }}</span>
            </div>

            <div class="scene-card-body">
              <h3 class="scene-card-title">{{ pick(card.title, locale) }}</h3>
              <p class="scene-card-meta">{{ pick(card.meta, locale) }}</p>
            </div>

            <hr class="fg-divider scene-card-divider" />

            <div class="scene-card-foot">
              <span class="scene-badges">
                <span v-if="card.badge" class="fg-tag fg-tag--accent">{{ pick(card.badge, locale) }}</span>
                <span v-if="card.status !== 'published'" class="fg-tag scene-status">
                  <span
                    class="fg-dot"
                    :class="card.status === 'removed' ? 'fg-dot--danger' : 'fg-dot--warning'"
                  />
                  {{ pick(skin.statusLabels[card.status], locale) }}
                </span>
              </span>
              <button type="button" class="fg-button fg-button--quiet fg-control--compact">
                {{ pick(skin.actions.play, locale) }}
              </button>
            </div>
          </article>
        </div>

        <p class="scene-note">{{ pick(scene.notes.adapterAxis, locale) }}</p>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useThemeCanvas } from '../composables/useThemeCanvas'
import { pick } from '../scenes/media-library/schemas'
import { SKINS } from '../scenes/media-library'
import { mediaLibraryScene as scene } from '../scenes/media-library/scene'

const { t, locale } = useI18n()

// A scene owns the whole page while it is open: backdrop and code slabs come
// from the theme, and the palette resets to the default on the way out.
useThemeCanvas()

const skinId = ref<keyof typeof SKINS>('music')
const skin = computed(() => SKINS[skinId.value])
const titleHtml = computed(() => pick(skin.value.pageTitle, locale.value))

const firstNavId = computed(() => skin.value.nav[0]?.items[0]?.id ?? '')
const activeNav = ref<string>('')
const currentNav = computed(() => activeNav.value || firstNavId.value)
const activeFilter = ref(0)

function selectSkin(id: keyof typeof SKINS): void {
  skinId.value = id
  activeNav.value = ''
  activeFilter.value = 0
}
</script>

<style scoped>
.scene-page {
  padding-block: var(--fg-space-8, 64px) var(--fg-space-9, 96px);
}
.scene-head { margin-bottom: var(--fg-space-7, 48px); }
.scene-controls { margin-top: var(--fg-space-5, 24px); }
.scene-proves {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--fg-space-2, 8px);
  margin-top: var(--fg-space-4, 16px);
}
.scene-proves-label {
  font-size: 12px;
  letter-spacing: 0.04em;
  color: var(--fg-text-muted);
}
.scene-body { align-items: start; }
.scene-main { min-width: 0; }
.scene-nav-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--fg-space-2, 8px);
}
.scene-nav-count { color: var(--fg-text-muted); font-size: 12px; }
.scene-toolbar {
  gap: var(--fg-space-3, 12px);
  margin-bottom: var(--fg-space-5, 24px);
  flex-wrap: wrap;
}
.scene-search { flex: 1 1 240px; max-width: 380px; }
.scene-grid { gap: var(--fg-space-4, 16px); }
.scene-card {
  display: flex;
  flex-direction: column;
  gap: var(--fg-space-3, 12px);
  padding: var(--fg-space-3, 12px);
}
.scene-cover {
  aspect-ratio: 16 / 10;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding: var(--fg-space-2, 8px);
  border-radius: var(--fg-radius-compact, 10px);
  background-color: var(--fg-surface-deep);
}
.scene-cover[data-tone='2'] { background-color: var(--fg-fill-light); }
.scene-cover[data-tone='3'] {
  background-color: var(--fg-surface-deep);
  background-image: linear-gradient(160deg, var(--fg-accent-soft), transparent 62%);
}
.scene-card-body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-height: 56px;
}
.scene-card-title {
  margin: 0;
  font-size: 15px;
  line-height: 1.4;
  color: var(--fg-text-primary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.scene-card-meta {
  margin: 0;
  font-size: 12px;
  color: var(--fg-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.scene-card-divider { margin: 0; }
.scene-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--fg-space-2, 8px);
}
.scene-badges {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.scene-status { gap: 5px; }
.scene-note {
  margin-top: var(--fg-space-5, 24px);
  font-size: 13px;
  line-height: 1.7;
  color: var(--fg-text-muted);
}
</style>
