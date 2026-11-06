<template>
  <section id="states" class="state-matrix-section">
    <div class="section-head matrix-head">
      <div>
        <div class="eyebrow">{{ t('matrix.title') }}</div>
        <h2>{{ t('matrix.title') }}</h2>
        <p>{{ t('matrix.lead') }}</p>
      </div>
    </div>

    <div class="state-matrix-scroll">
      <div class="state-matrix" role="table" :aria-label="t('matrix.title')">
        <div class="state-row state-row--head" role="row">
          <div class="state-label state-label--head" role="columnheader">{{ t('matrix.columns.component') }}</div>
          <div v-for="state in stateKeys" :key="state" class="state-cell state-cell--head" role="columnheader">
            {{ t(`matrix.columns.${state}`) }}
          </div>
        </div>

        <div v-for="row in matrixRows" :key="row" class="state-row" role="row">
          <div class="state-label" role="rowheader">{{ t(`matrix.rows.${row}`) }}</div>
          <div v-for="state in stateKeys" :key="state" class="state-cell" role="cell">
            <button
              v-if="row === 'button'"
              class="dsg-glass dsg-glass--pill dsg-button--v5 dsg-glass--interactive matrix-button"
              :class="[stateClass(state)]"
              type="button"
              :disabled="state === 'disabled'"
              :aria-disabled="state === 'disabled'"
            >{{ t('matrix.action') }}</button>

            <el-input
              v-else-if="row === 'input'"
              v-model="inputValue"
              class="matrix-input"
              :class="[stateClass(state)]"
              :disabled="state === 'disabled'"
              :placeholder="t('detail.enterName')"
            />

            <el-select
              v-else-if="row === 'select'"
              v-model="selectValue"
              class="matrix-input matrix-select"
              :class="[stateClass(state)]"
              :disabled="state === 'disabled'"
              popper-class="dsg-ep-popper"
            >
              <el-option :label="t('detail.optLivingRoom')" value="living" />
              <el-option :label="t('detail.optBedroom')" value="bedroom" />
            </el-select>

            <div
              v-else-if="row === 'card'"
              class="dsg-glass dsg-glass--card dsg-card--v1 matrix-card"
              :class="[stateClass(state)]"
            >
              <div class="matrix-card-top"><span class="green-dot"></span><span>{{ t('catalog.connected') }}</span></div>
              <strong>{{ t('catalog.livingRoom') }}</strong>
              <small>{{ t('detail.cardSub') }}</small>
            </div>

            <div
              v-else-if="row === 'listItem'"
              class="dsg-glass dsg-glass--standard dsg-list-item--v1 matrix-list"
              :class="[stateClass(state)]"
            >
              <span class="device-icon" aria-hidden="true">⌂</span>
              <div class="list-copy"><strong>{{ t('detail.homeHub') }}</strong><small>{{ t('detail.primaryDevice') }}</small></div>
              <span class="green-dot"></span>
            </div>

            <button
              v-else
              class="dsg-glass dsg-glass--pill dsg-button--v5 dsg-glass--interactive matrix-button"
              :class="[stateClass(state)]"
              type="button"
              :disabled="state === 'disabled'"
              :aria-disabled="state === 'disabled'"
              @click="drawerVisible = true"
            >{{ t('matrix.openDrawer') }}</button>
          </div>
        </div>
      </div>
    </div>

    <h3 class="matrix-subtitle">{{ t('matrix.asyncTitle') }}</h3>
    <div class="async-grid">
      <article class="async-card">
        <span class="sample-type">{{ t('matrix.loading') }}</span>
        <div class="dsg-glass dsg-glass--card dsg-card--v1 skeleton-card" aria-hidden="true">
          <span class="skeleton-line skeleton-line--short"></span>
          <span class="skeleton-line"></span>
          <span class="skeleton-line skeleton-line--mid"></span>
        </div>
        <div class="dsg-glass dsg-glass--standard dsg-list-item--v1 skeleton-row" aria-hidden="true">
          <span class="skeleton-dot"></span>
          <span class="skeleton-line"></span>
        </div>
        <button
          class="dsg-glass dsg-glass--pill dsg-button--v5 matrix-button dsg-glass--loading"
          type="button"
          aria-busy="true"
        >{{ t('matrix.loading') }}</button>
      </article>

      <article class="async-card">
        <span class="sample-type">{{ t('matrix.empty') }}</span>
        <div class="dsg-glass dsg-glass--card dsg-card--v1 empty-card">
          <span class="empty-mark" aria-hidden="true">∅</span>
          <strong>{{ t('matrix.noDevices') }}</strong>
          <small>{{ t('matrix.noOptions') }}</small>
        </div>
      </article>

      <article class="async-card">
        <span class="sample-type">{{ t('matrix.error') }}</span>
        <el-input
          v-model="errorValue"
          class="matrix-input matrix-input--error"
          :placeholder="t('detail.enterName')"
          aria-invalid="true"
          aria-describedby="matrix-error-message"
        />
        <p id="matrix-error-message" class="matrix-error-message">{{ t('matrix.loadFailed') }}</p>
        <button class="dsg-glass dsg-glass--pill dsg-button--v5 dsg-glass--interactive matrix-button" type="button">{{ t('matrix.retry') }}</button>
      </article>
    </div>

    <p class="matrix-note">{{ t('matrix.responsive') }}</p>

    <el-drawer v-model="drawerVisible" :title="t('detail.nodeInspector')" size="380px" direction="rtl">
      <p>{{ t('detail.primaryDevice') }}</p>
    </el-drawer>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const stateKeys = ['default', 'hover', 'focus', 'pressed', 'disabled'] as const
const matrixRows = ['button', 'input', 'select', 'card', 'listItem', 'drawer'] as const

const inputValue = ref('')
const selectValue = ref('living')
const errorValue = ref('')
const drawerVisible = ref(false)

const stateClasses: Record<(typeof stateKeys)[number], string> = {
  default: '',
  hover: 'is-hover',
  focus: 'is-focus-visible',
  pressed: 'is-pressed',
  disabled: 'is-disabled',
}

function stateClass(state: (typeof stateKeys)[number]): string {
  return stateClasses[state]
}
</script>
