<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Close, CollectionTag, Search, Star } from '@element-plus/icons-vue'
import { VIcon } from '@veyra-ui/theme-soft-relief/icon'
import '@veyra-ui/theme-soft-relief/css'
import '@veyra-ui/effects/lumen-rim.css'
import './portal.css'
import './layout.css'
import { mountSoftReliefLumen } from '@veyra-ui/theme-soft-relief/engine'

const props = withDefaults(defineProps<{
  fullscreen?: boolean
}>(), {
  fullscreen: false,
})

const { locale } = useI18n()
const copy = (zh: string, en: string) => (locale.value === 'zh-CN' ? zh : en)
// Strictly local scene theme state (decoupled from outer Showcase siteThemeMode)
const sceneTheme = ref<'light' | 'dark'>('light')
function toggleSceneTheme() {
  sceneTheme.value = sceneTheme.value === 'light' ? 'dark' : 'light'
}

const sceneRoot = ref<HTMLElement | null>(null)
let lumenHandle: ReturnType<typeof mountSoftReliefLumen> | null = null

const query = ref('')
const activeAccess = ref<'all' | 'paid' | 'free'>('paid')
const activeCategory = ref('all')
const activeSort = ref<'popular' | 'recent' | 'top'>('popular')
const onlySaved = ref(false)
const savedIds = ref<Set<string>>(new Set(['k2']))
const likedIds = ref<Set<string>>(new Set(['k1', 'k3']))

const activeModal = ref<null | 'membership' | 'payment' | 'auth'>(null)
const selectedPlan = ref<'quarter' | 'year' | 'lifetime'>('year')
const authTab = ref<'signin' | 'signup'>('signin')
const toastText = ref('')
let toastTimer: number | undefined

interface PortalItem {
  id: string
  title: string
  category: string
  categoryLabel: string
  paid: boolean
  likes: number
  accent: string
  subtitle: string
}

const CATALOG: PortalItem[] = [
  { id: 'k1', title: 'Velocity-Matched UI Sting: Video Skill for AI Agents', category: 'video', categoryLabel: 'Video & Motion', paid: true, likes: 164, accent: 'linear-gradient(135deg, #2a2d42, #161824)', subtitle: '8,410 frames · Spring' },
  { id: 'k2', title: 'CreatorMotion · Title Scene Takeover Skill', category: 'video', categoryLabel: 'Video & Motion', paid: true, likes: 128, accent: 'linear-gradient(135deg, #f3f0ec, #dcd6cd)', subtitle: 'BUILD WITH US' },
  { id: 'k3', title: 'Device-Canvas Product Launch: AI Agent Kit', category: 'ui', categoryLabel: 'UI & Product', paid: true, likes: 210, accent: 'linear-gradient(135deg, #1d2234, #11131d)', subtitle: 'Device Canvas · Rim' },
  { id: 'k4', title: 'Synchronized Action Checklist · Interactive Flow', category: 'ui', categoryLabel: 'UI & Product', paid: false, likes: 94, accent: 'linear-gradient(135deg, #ede9e2, #d4cec4)', subtitle: 'Checklist · Motion' },
  { id: 'k5', title: 'Agent-Chorus Capability Pack · 12 Chart Primitives', category: 'data', categoryLabel: 'Data & Charts', paid: true, likes: 182, accent: 'linear-gradient(135deg, #171a26, #0d0f16)', subtitle: '12 chart types' },
  { id: 'k6', title: 'Liquid-Rupture Logo Reveal · Particle Morph', category: 'cards', categoryLabel: 'Cards & Grids', paid: true, likes: 147, accent: 'linear-gradient(135deg, #352b26, #1c191a)', subtitle: 'Dot-Matrix Morph' },
  { id: 'k7', title: 'Porcelain Card Grid System · Dual-Mode CSS', category: 'cards', categoryLabel: 'Cards & Grids', paid: false, likes: 119, accent: 'linear-gradient(135deg, #ece8e1, #d8d3cb)', subtitle: 'Soft Embossed' },
  { id: 'k8', title: 'Kinetic Typography & Monospace Telemetry Scale', category: 'type', categoryLabel: 'Typography', paid: true, likes: 88, accent: 'linear-gradient(135deg, #242430, #13141c)', subtitle: 'Inter Tight · Mono' },
]

const filteredItems = computed(() => {
  const q = query.value.trim().toLowerCase()
  return CATALOG.filter(item => {
    if (activeAccess.value === 'paid' && !item.paid) return false
    if (activeAccess.value === 'free' && item.paid) return false
    if (activeCategory.value !== 'all' && item.category !== activeCategory.value) return false
    if (onlySaved.value && !savedIds.value.has(item.id)) return false
    if (q && !item.title.toLowerCase().includes(q) && !item.categoryLabel.toLowerCase().includes(q)) return false
    return true
  })
})

function toggleSave(id: string) {
  const next = new Set(savedIds.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  savedIds.value = next
}

function toggleLike(id: string) {
  const next = new Set(likedIds.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  likedIds.value = next
}

function flashToast(msg: string) {
  toastText.value = msg
  if (toastTimer) window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => { toastText.value = '' }, 2400)
}

function openItem(item: PortalItem) {
  if (item.paid) activeModal.value = 'membership'
  else flashToast(copy(`已开始下载免费包：${item.title}`, `Downloading free kit: ${item.title}`))
}

const planPrice = computed(() => (selectedPlan.value === 'quarter' ? '¥99' : selectedPlan.value === 'lifetime' ? '¥599' : '¥269'))

onMounted(() => {
  if (sceneRoot.value) lumenHandle = mountSoftReliefLumen(sceneRoot.value)
})

onBeforeUnmount(() => {
  lumenHandle?.destroy()
  if (toastTimer) window.clearTimeout(toastTimer)
})
</script>

<template>
  <div ref="sceneRoot" class="mg-scope mp-scene" :class="{ 'is-fullscreen': props.fullscreen }" :data-theme="sceneTheme">
    <!-- Frosted Glass Masthead -->
    <header class="site-header mp-header">
      <div class="mp-header-inner">
        <div class="mp-brand">
          <span class="brand">Soft Relief.</span>
          <nav class="mp-nav-links">
            <button type="button" class="portal-nav-link" aria-current="page">{{ copy('AI 技能', 'AI Skills') }}</button>
            <button type="button" class="portal-nav-link" @click="activeModal = 'membership'">{{ copy('会员方案', 'Membership plans') }}</button>
          </nav>
        </div>
        <div class="nav-actions">
          <button
            type="button"
            data-theme-toggle
            :aria-checked="sceneTheme === 'dark'"
            :aria-label="copy('切换本场景浅色与深色模式', 'Toggle scene light and dark theme')"
            @click="toggleSceneTheme"
          />
          <button id="auth-entry" type="button" class="button" @click="activeModal = 'auth'">
            {{ copy('登录', 'Sign in') }}
          </button>
        </div>
      </div>
    </header>

    <!-- Main Two-Column Directory Layout (Filter Sidebar + Search + Sort + 4-Col Card Grid) -->
    <div class="mp-body">
      <aside class="mg-sidebar mp-aside" :aria-label="copy('目录筛选侧栏', 'Catalog filters')">
        <div class="mg-sidebar-group">
          <h3>{{ copy('权限 / Access', 'Access') }}</h3>
          <div class="mg-sidebar-list">
            <button type="button" class="mg-sidebar-item" :class="{ 'is-active': activeAccess === 'all' }" @click="activeAccess = 'all'">
              All skills <span>{{ CATALOG.length }}</span>
            </button>
            <button type="button" class="mg-sidebar-item" :class="{ 'is-active': activeAccess === 'paid' }" @click="activeAccess = 'paid'">
              Paid <span>{{ CATALOG.filter(i => i.paid).length }}</span>
            </button>
            <button type="button" class="mg-sidebar-item" :class="{ 'is-active': activeAccess === 'free' }" @click="activeAccess = 'free'">
              Free <span>{{ CATALOG.filter(i => !i.paid).length }}</span>
            </button>
          </div>
        </div>

        <div class="mg-sidebar-group">
          <h3>{{ copy('分类 / Category', 'Category') }}</h3>
          <div class="mg-sidebar-list">
            <button
              v-for="cat in [
                { id: 'all', label: 'All categories', n: CATALOG.length },
                { id: 'ui', label: 'UI & Product', n: 2 },
                { id: 'video', label: 'Video & Motion', n: 2 },
                { id: 'data', label: 'Data & Charts', n: 1 },
                { id: 'cards', label: 'Cards & Grids', n: 2 },
                { id: 'type', label: 'Typography', n: 1 },
              ]"
              :key="cat.id"
              type="button"
              class="mg-sidebar-item"
              :class="{ 'is-active': activeCategory === cat.id }"
              @click="activeCategory = cat.id"
            >
              {{ cat.label }} <span>{{ cat.n }}</span>
            </button>
          </div>
        </div>
      </aside>

      <main class="mp-main">
        <div class="mp-heading">
          <h2>AI Skills</h2>
          <span class="mp-match-count">{{ filteredItems.length }} {{ copy('项匹配资源', 'matching skills') }}</span>
        </div>

        <div class="mp-controls">
          <label class="input-search mp-search">
            <VIcon :size="19"><Search /></VIcon>
            <input v-model="query" type="search" :placeholder="copy('搜索技能、动效或复刻包……', 'Search skills...')" />
          </label>
          <button type="button" class="shelf-filter" :aria-pressed="onlySaved" @click="onlySaved = !onlySaved">
            <VIcon :size="15"><CollectionTag /></VIcon>
            {{ copy('我的收藏', 'My favorites') }}
          </button>
        </div>

        <div class="portal-sort-tabs mp-sorts">
          <button type="button" class="filter" :class="{ active: activeSort === 'popular' }" @click="activeSort = 'popular'">{{ copy('热门', 'Popular') }}</button>
          <button type="button" class="filter" :class="{ active: activeSort === 'recent' }" @click="activeSort = 'recent'">{{ copy('近 30 日', 'Last 30 days') }}</button>
          <button type="button" class="filter" :class="{ active: activeSort === 'top' }" @click="activeSort = 'top'">{{ copy('评分最高', 'Top rated') }}</button>
        </div>

        <div v-if="filteredItems.length" class="mp-grid">
          <article v-for="item in filteredItems" :key="item.id" class="portal-card">
            <button type="button" class="portal-cover mp-cover-art" :style="{ background: item.accent }" @click="openItem(item)">
              <span v-if="!item.paid" class="skill-free-badge">FREE</span>
              <span class="mp-cover-label">{{ item.subtitle }}</span>
            </button>
            <div class="portal-card-info">
              <div class="portal-title-row">
                <h3 class="portal-card-title">
                  <button type="button" @click="openItem(item)">{{ item.title }}</button>
                </h3>
              </div>
              <div class="portal-card-footer">
                <div class="portal-card-reactions">
                  <button type="button" class="save-button" :aria-pressed="savedIds.has(item.id)" @click="toggleSave(item.id)">
                    <VIcon :size="14"><CollectionTag /></VIcon>
                    <span>{{ copy('收藏', 'Save') }}</span>
                  </button>
                  <button type="button" class="like-button" :aria-pressed="likedIds.has(item.id)" @click="toggleLike(item.id)">
                    <VIcon :size="13"><Star /></VIcon>
                    <span>{{ item.likes + (likedIds.has(item.id) ? 1 : 0) }}</span>
                  </button>
                </div>
                <span class="portal-price" :data-price-state="item.paid ? 'membership' : 'free'">{{ item.paid ? 'VIP' : 'FREE' }}</span>
              </div>
            </div>
          </article>
        </div>

        <div v-else class="empty-state">
          <h3>{{ copy('暂无匹配技能', 'No matching skills') }}</h3>
          <p>{{ copy('清空关键词或切换筛选分类后再试。', 'Clear your search query or switch filters.') }}</p>
          <button type="button" class="button" @click="query = ''; activeAccess = 'all'; activeCategory = 'all'; onlySaved = false">
            {{ copy('重置全部筛选', 'Reset filters') }}
          </button>
        </div>
      </main>
    </div>

    <!-- Business Modals Overlay (Membership -> Payment Verification -> Unlock & Auth) -->
    <div v-if="activeModal" class="mp-modal-backdrop" @click.self="activeModal = null">
      <!-- Membership Plan Modal -->
      <div v-if="activeModal === 'membership'" class="mg-dialog-inline mp-modal">
        <div class="dialog-top">
          <span class="eyebrow">MEMBERSHIP · L4 SCENE BLOCK</span>
          <button type="button" class="icon-button" :aria-label="copy('关闭', 'Close')" @click="activeModal = null"><VIcon :size="16"><Close /></VIcon></button>
        </div>
        <h2 style="margin: 0 0 8px; font-size: 24px">{{ copy('开通会员解锁全部资源', 'Unlock All AI Kits & Skills') }}</h2>
        <div class="membership-status">{{ copy('当前状态：免费体验版', 'Status: Free Tier') }}</div>
        <div class="membership-period billing-toggle">
          <button type="button" :class="{ active: selectedPlan === 'quarter' }" @click="selectedPlan = 'quarter'">
            <span class="membership-plan-name">{{ copy('季度会员', 'Quarterly') }}</span>
            <span class="membership-plan-price">¥99</span>
            <span class="membership-plan-term">90 days</span>
          </button>
          <button type="button" :class="{ active: selectedPlan === 'year' }" @click="selectedPlan = 'year'">
            <span class="membership-plan-name">{{ copy('年度会员', 'Annual') }}</span>
            <span class="membership-plan-price">¥269</span>
            <span class="membership-plan-term">365 days · Best</span>
          </button>
          <button type="button" :class="{ active: selectedPlan === 'lifetime' }" @click="selectedPlan = 'lifetime'">
            <span class="membership-plan-name">{{ copy('永久买断', 'Lifetime') }}</span>
            <span class="membership-plan-price">¥599</span>
            <span class="membership-plan-term">Forever</span>
          </button>
        </div>
        <div class="membership-offer">
          <div class="membership-benefits" style="border-top: 0; margin-top: 0; padding-top: 0">
            <h4>{{ copy('会员权益', 'Included Benefits') }}</h4>
            <p>{{ copy('无限下载全部 AI 技能包与 UI 复刻源码工程', 'Unlimited downloads of all AI skills and UI reproduction kits') }}</p>
            <p>{{ copy('本地演示模拟，不产生真实扣款', 'Local simulation demo with zero real billing') }}</p>
          </div>
        </div>
        <div style="margin-top: 16px">
          <button type="button" class="button button-primary membership-purchase" @click="activeModal = 'payment'">
            {{ copy(`继续核验（${planPrice}）`, `Continue (${planPrice})`) }}
          </button>
        </div>
      </div>

      <!-- Payment Verification Modal -->
      <div v-else-if="activeModal === 'payment'" class="mg-dialog-inline mp-modal">
        <div class="dialog-top">
          <span class="eyebrow">PAYMENT VERIFICATION · L4 SCENE BLOCK</span>
          <button type="button" class="icon-button" :aria-label="copy('关闭', 'Close')" @click="activeModal = null"><VIcon :size="16"><Close /></VIcon></button>
        </div>
        <ol class="flow-steps" style="margin-top: 0">
          <li data-done><b>1</b><span>{{ copy('选择方案', 'Plan') }}</span></li>
          <li aria-current="step"><b>2</b><span>{{ copy('核验订单', 'Verify') }}</span></li>
          <li><b>3</b><span>{{ copy('即时解锁', 'Unlock') }}</span></li>
        </ol>
        <div class="membership-payment">
          <span>{{ copy('已选会员方案', 'Selected Plan') }}</span>
          <strong>{{ planPrice }}.00</strong>
          <span>CNY</span>
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap">
          <button
            type="button"
            class="button button-primary"
            @click="activeModal = null; flashToast(copy('本地模拟核验完成，已解锁全部 VIP 权限！', 'Mock verification succeeded — VIP unlocked!'))"
          >
            {{ copy('确认完成核验', 'Verify Payment') }}
          </button>
          <button type="button" class="button" @click="activeModal = 'membership'">{{ copy('返回修改方案', 'Change Plan') }}</button>
        </div>
      </div>

      <!-- Auth Modal -->
      <div v-else-if="activeModal === 'auth'" class="mg-dialog-inline mp-modal" style="max-width: 440px">
        <div class="dialog-top">
          <span class="eyebrow">ACCOUNT · L4 SCENE BLOCK</span>
          <button type="button" class="icon-button" :aria-label="copy('关闭', 'Close')" @click="activeModal = null"><VIcon :size="16"><Close /></VIcon></button>
        </div>
        <div class="auth-tabs" role="tablist">
          <button type="button" role="tab" :aria-selected="authTab === 'signin'" @click="authTab = 'signin'">{{ copy('登录', 'Sign in') }}</button>
          <button type="button" role="tab" :aria-selected="authTab === 'signup'" @click="authTab = 'signup'">{{ copy('注册', 'Create account') }}</button>
        </div>
        <form id="auth-form" @submit.prevent="activeModal = null; flashToast(copy('登录状态已更新（本地模拟）', 'Signed in (local mock)'))">
          <div class="auth-field"><label>{{ copy('邮箱', 'Email') }}</label><input type="email" placeholder="name@example.com" /></div>
          <div class="auth-field"><label>{{ copy('密码', 'Password') }}</label><input type="password" placeholder="••••••••" /></div>
          <button type="submit" class="button button-primary">{{ authTab === 'signin' ? copy('登录', 'Sign in') : copy('创建账号', 'Create account') }}</button>
        </form>
      </div>
    </div>

    <div class="toast" :class="{ 'is-visible': Boolean(toastText) }">{{ toastText }}</div>
  </div>
</template>

<style scoped>
.mp-scene {
  min-height: 620px;
  border-radius: 22px;
  overflow: hidden;
  position: relative;
}
.mp-scene.is-fullscreen {
  min-height: 100vh;
  border-radius: 0;
}
.mp-header {
  position: sticky;
  top: 0;
  z-index: 20;
  padding: 0 28px;
}
.mp-header-inner {
  height: 64px;
  max-width: 1360px;
  margin-inline: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.mp-brand { display: flex; align-items: center; gap: 24px; }
.mp-nav-links { display: flex; align-items: center; gap: 6px; }
.mp-body {
  max-width: 1360px;
  margin-inline: auto;
  padding: 28px 28px 44px;
  display: grid;
  grid-template-columns: 224px minmax(0, 1fr);
  gap: 36px;
  align-items: start;
}
.mp-aside { position: sticky; top: 88px; }
.mp-main { min-width: 0; display: grid; gap: 18px; }
.mp-heading { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.mp-heading h2 { margin: 0; font-size: 30px; }
.mp-match-count { font-size: 12px; color: var(--muted); }
.mp-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.mp-search { flex: 1 1 280px; }
.mp-sorts { display: flex; flex-wrap: wrap; gap: 8px; }
.mp-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
.mp-cover-art { display: grid; place-items: center; cursor: pointer; }
.mp-cover-label { font: 700 13px/1.3 var(--sans); letter-spacing: 0.04em; color: rgba(255, 255, 255, 0.88); text-shadow: 0 1px 6px rgba(0, 0, 0, 0.45); }
.mp-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: rgba(8, 9, 14, 0.56);
  backdrop-filter: blur(6px);
  display: grid;
  place-items: center;
  padding: 20px;
}
.mp-modal { max-width: 540px; width: 100%; }
@media (max-width: 1120px) {
  .mp-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 820px) {
  .mp-body { grid-template-columns: 1fr; }
  .mp-aside { position: static; }
}
</style>
