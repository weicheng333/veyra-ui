<template>
  <div ref="root" class="landing-site" @pointermove="onPointerMove">
    <div class="landing-progress" aria-hidden="true"><span :style="{ transform: `scaleX(${progress})` }"></span></div>

    <header class="landing-nav" :class="{ 'is-solid': scrolled || menuOpen }">
      <RouterLink class="landing-brand" to="/" :aria-label="t('landing.footerHome')" @click="menuOpen = false">
        <span class="landing-brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="landing-brand-copy">
          <strong>VEYRA</strong>
          <small>{{ t('brand.subtitle') }}</small>
        </span>
      </RouterLink>

      <nav class="landing-nav-links" :aria-label="t('landing.menu')">
        <a href="#mission" @click.prevent="scrollTo('mission')">{{ t('landing.navMission') }}</a>
        <a href="#material" @click.prevent="scrollTo('material')">{{ t('landing.navMaterial') }}</a>
        <a href="#capabilities" @click.prevent="scrollTo('capabilities')">{{ t('landing.navCapabilities') }}</a>
        <a href="#themes" @click.prevent="scrollTo('themes')">{{ t('landing.navThemes') }}</a>
      </nav>

      <div class="landing-nav-actions">
        <div class="lang-switch landing-lang" role="group" :aria-label="t('lang.label')">
          <button
            v-for="loc in SUPPORTED_LOCALES"
            :key="loc"
            type="button"
            :class="{ active: locale === loc }"
            :aria-pressed="locale === loc"
            @click="changeLocale(loc)"
          >{{ shortLabel(loc) }}</button>
        </div>
        <RouterLink class="landing-nav-cta" to="/explore">
          {{ t('landing.explore') }} <span aria-hidden="true">↗</span>
        </RouterLink>
        <button
          class="landing-menu-toggle"
          type="button"
          :aria-expanded="menuOpen"
          aria-controls="landing-mobile-menu"
          :aria-label="menuOpen ? t('landing.close') : t('landing.menu')"
          @click="menuOpen = !menuOpen"
        >
          <span></span><span></span>
        </button>
      </div>
    </header>

    <Transition name="landing-menu">
      <div v-if="menuOpen" id="landing-mobile-menu" class="landing-mobile-menu">
        <nav :aria-label="t('landing.menu')">
          <a href="#mission" @click.prevent="scrollTo('mission')"><span>01</span>{{ t('landing.navMission') }}</a>
          <a href="#material" @click.prevent="scrollTo('material')"><span>02</span>{{ t('landing.navMaterial') }}</a>
          <a href="#capabilities" @click.prevent="scrollTo('capabilities')"><span>03</span>{{ t('landing.navCapabilities') }}</a>
          <a href="#themes" @click.prevent="scrollTo('themes')"><span>04</span>{{ t('landing.navThemes') }}</a>
          <RouterLink to="/explore" @click="menuOpen = false"><span>05</span>{{ t('landing.explore') }} <i>↗</i></RouterLink>
        </nav>
        <div class="landing-mobile-menu-foot">
          <div class="lang-switch" role="group" :aria-label="t('lang.label')">
            <button
              v-for="loc in SUPPORTED_LOCALES"
              :key="loc"
              type="button"
              :class="{ active: locale === loc }"
              :aria-pressed="locale === loc"
              @click="changeLocale(loc)"
            >{{ shortLabel(loc) }}</button>
          </div>
          <span>V1 FOUNDATION</span>
        </div>
      </div>
    </Transition>

    <main>
      <section id="top" class="landing-hero">
        <div class="hero-atmosphere" aria-hidden="true">
          <div class="hero-grid"></div>
          <div class="hero-stars">
            <span
              v-for="(star, index) in stars"
              :key="index"
              :style="{
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                opacity: star.opacity,
                animationDelay: `${star.delay}s`,
              }"
            ></span>
          </div>
          <div class="hero-aura hero-aura--one"></div>
          <div class="hero-aura hero-aura--two"></div>
          <div class="hero-orbit hero-orbit--one"></div>
          <div class="hero-orbit hero-orbit--two"></div>
          <div class="hero-horizon"></div>
        </div>

        <div class="landing-shell hero-shell">
          <div class="hero-copy">
            <p class="hero-badge">
              <span class="hero-badge-dot"></span>
              <span>{{ t('landing.badge') }}</span>
              <span class="hero-badge-divider"></span>
              <span class="hero-badge-mono">FSG / V5</span>
            </p>
            <h1>{{ t('landing.heroLine1') }}<span class="hero-line--dim">{{ t('landing.heroLine2') }}</span></h1>
            <p class="hero-lead">{{ t('landing.heroLead') }}</p>
            <div class="hero-actions">
              <RouterLink class="landing-btn landing-btn--solid" to="/explore">
                <span>{{ t('landing.heroPrimary') }}</span>
                <span class="landing-btn-arrow" aria-hidden="true">→</span>
              </RouterLink>
              <RouterLink class="landing-btn landing-btn--ghost" to="/themes">{{ t('landing.heroSecondary') }}</RouterLink>
            </div>
          </div>

          <div class="hero-visual" aria-hidden="true">
            <div class="hero-visual-ring hero-visual-ring--outer"></div>
            <div class="hero-visual-ring hero-visual-ring--inner"></div>
            <div class="hero-panel">
              <div class="hero-panel-ghost dsg-glass dsg-glass--panel"></div>
              <div class="hero-panel-surface dsg-glass dsg-glass--panel">
                <div class="hero-panel-top">
                  <span>{{ t('landing.panelCode') }}</span>
                  <span class="hero-panel-live"><i></i>{{ t('landing.panelLabel') }}</span>
                </div>
                <div class="hero-panel-glyph"><span>◈</span></div>
                <div class="hero-panel-scan"></div>
                <div class="hero-panel-bottom">
                  <strong>{{ t('landing.panelTitle') }}</strong>
                  <small>{{ t('landing.panelMeta') }}</small>
                </div>
                <div class="hero-panel-corner">{{ t('landing.panelCorner') }}</div>
              </div>
              <span class="hero-panel-callout hero-panel-callout--tl">{{ t('landing.materialCalloutTL') }}</span>
              <span class="hero-panel-callout hero-panel-callout--br">{{ t('landing.materialCalloutBR') }}</span>
            </div>
          </div>
        </div>

        <div class="hero-scroll" aria-hidden="true">
          <span>{{ t('landing.scroll') }}</span>
          <i></i>
        </div>
        <div class="hero-index" aria-hidden="true"><span>01</span><i></i><span>06</span></div>
      </section>

      <section id="mission" class="landing-section mission-section">
        <div class="landing-shell">
          <p class="section-label" data-reveal>{{ t('landing.missionIndex') }}</p>
          <div class="mission-grid">
            <h2 class="display" data-reveal>
              {{ t('landing.missionTitleA') }}<br />
              <span class="display-dim">{{ t('landing.missionTitleB') }}</span>
            </h2>
            <div class="mission-copy" data-reveal>
              <p>{{ t('landing.missionBody1') }}</p>
              <p class="mission-pull">{{ t('landing.missionBody2') }}</p>
              <RouterLink class="text-arrow" to="/explore">{{ t('landing.missionLink') }} <span aria-hidden="true">↗</span></RouterLink>
            </div>
          </div>
          <div class="stat-row" data-reveal>
            <div class="stat-cell"><strong>01</strong><span>{{ t('landing.statThemes') }}</span></div>
            <div class="stat-cell"><strong>02</strong><span>{{ t('landing.statAdapters') }}</span></div>
            <div class="stat-cell"><strong>06</strong><span>{{ t('landing.statPlatforms') }}</span></div>
            <div class="stat-cell"><strong>V1</strong><span>{{ t('landing.statVersion') }}</span></div>
          </div>
        </div>
      </section>

      <section id="material" class="landing-section material-section">
        <div class="landing-shell material-grid">
          <div class="material-stage" data-reveal>
            <div class="material-rings" aria-hidden="true">
              <i></i><i></i><i></i>
            </div>
            <div class="material-stack">
              <div class="material-card material-card--back dsg-glass dsg-glass--panel" aria-hidden="true"></div>
              <div class="material-card material-card--front dsg-glass dsg-glass--panel">
                <div class="material-card-top">
                  <span>FSG / 05</span>
                  <span class="material-card-live"><i></i>MATERIAL</span>
                </div>
                <div class="material-card-glyph" aria-hidden="true">◈</div>
                <div class="material-card-bottom">
                  <strong>Flat Smoked Glass</strong>
                  <span>V5 · 2026</span>
                </div>
              </div>
              <div class="material-pill dsg-glass dsg-glass--pill">
                <i class="green-dot"></i>
                <b>alexa</b>
                <span>{{ t('landing.materialChip') }}</span>
              </div>
            </div>
            <span class="material-callout material-callout--tl">{{ t('landing.materialCalloutTL') }}</span>
            <span class="material-callout material-callout--br">{{ t('landing.materialCalloutBR') }}</span>
            <span class="material-callout material-callout--blur">{{ t('landing.materialCalloutBlur') }}</span>
          </div>

          <div class="material-copy" data-reveal>
            <p class="section-label">{{ t('landing.materialIndex') }}</p>
            <h2 class="display">
              {{ t('landing.materialTitleA') }}<br />
              <span class="display-dim">{{ t('landing.materialTitleB') }}</span>
            </h2>
            <p class="section-body">{{ t('landing.materialBody') }}</p>
            <dl class="material-specs">
              <div><dt>01 / {{ t('landing.materialSpec1') }}</dt><dd>{{ t('landing.materialSpec1Body') }}</dd></div>
              <div><dt>02 / {{ t('landing.materialSpec2') }}</dt><dd>{{ t('landing.materialSpec2Body') }}</dd></div>
              <div><dt>03 / {{ t('landing.materialSpec3') }}</dt><dd>{{ t('landing.materialSpec3Body') }}</dd></div>
            </dl>
            <RouterLink class="text-arrow" to="/themes/flat-smoked-glass-v5">{{ t('landing.materialLink') }} <span aria-hidden="true">↗</span></RouterLink>
          </div>
        </div>
      </section>

      <section id="capabilities" class="landing-section capabilities-section">
        <div class="landing-shell">
          <div class="section-heading" data-reveal>
            <p class="section-label">{{ t('landing.capabilitiesIndex') }}</p>
            <p class="section-body">{{ t('landing.capabilitiesBody') }}</p>
          </div>

          <div class="pillar-grid">
            <article class="pillar" data-reveal>
              <div class="pillar-visual pillar-visual--tokens" aria-hidden="true">
                <div class="token-swatches">
                  <i></i><i></i><i></i><i></i><i></i><i></i>
                </div>
                <div class="token-scale"><span>8</span><span>16</span><span>24</span><span>32</span></div>
              </div>
              <span class="pillar-id">{{ t('landing.pillar1Id') }}</span>
              <h3>{{ t('landing.pillar1Title') }}</h3>
              <p>{{ t('landing.pillar1Body') }}</p>
              <span class="pillar-tag">{{ t('landing.pillar1Tag') }}</span>
            </article>

            <article class="pillar" data-reveal>
              <div class="pillar-visual pillar-visual--theme" aria-hidden="true">
                <div class="theme-mini theme-mini--back dsg-glass"></div>
                <div class="theme-mini theme-mini--front dsg-glass">
                  <span></span><span></span><span></span>
                </div>
              </div>
              <span class="pillar-id">{{ t('landing.pillar2Id') }}</span>
              <h3>{{ t('landing.pillar2Title') }}</h3>
              <p>{{ t('landing.pillar2Body') }}</p>
              <span class="pillar-tag">{{ t('landing.pillar2Tag') }}</span>
            </article>

            <article class="pillar" data-reveal>
              <div class="pillar-visual pillar-visual--adapter" aria-hidden="true">
                <div class="adapter-code">
                  <span><i>01</i><b>element-plus.css</b></span>
                  <span><i>02</i><b>theme / v5.css</b></span>
                  <span><i>03</i><b>adapter / ep.css</b></span>
                  <span class="adapter-cursor"><i>›</i><b></b></span>
                </div>
              </div>
              <span class="pillar-id">{{ t('landing.pillar3Id') }}</span>
              <h3>{{ t('landing.pillar3Title') }}</h3>
              <p>{{ t('landing.pillar3Body') }}</p>
              <span class="pillar-tag">{{ t('landing.pillar3Tag') }}</span>
            </article>
          </div>
        </div>
      </section>

      <section class="landing-quote">
        <div class="quote-aura" aria-hidden="true"></div>
        <div class="landing-shell quote-inner" data-reveal>
          <p class="section-label">{{ t('landing.quoteIndex') }}</p>
          <blockquote>
            <p>{{ t('landing.quoteLine1') }}<span class="quote-dim">{{ t('landing.quoteLine2') }}</span></p>
          </blockquote>
          <p class="quote-body">{{ t('landing.quoteBody') }}</p>
          <RouterLink class="text-arrow" to="/guides/component-adapters">{{ t('landing.quoteLink') }} <span aria-hidden="true">↗</span></RouterLink>
        </div>
      </section>

      <section id="themes" class="landing-section themes-section">
        <div class="landing-shell">
          <div class="section-heading" data-reveal>
            <p class="section-label">{{ t('landing.themesIndex') }}</p>
            <div class="section-heading-row">
              <h2 class="display">{{ t('landing.themesTitle') }}</h2>
              <p class="section-body">{{ t('landing.themesBody') }}</p>
            </div>
          </div>

          <div class="theme-showcase">
            <RouterLink class="theme-feature" to="/themes/flat-smoked-glass-v5" data-reveal>
              <div class="theme-feature-visual">
                <span class="theme-feature-meta">{{ t('landing.themeMeta') }}</span>
                <div class="theme-feature-object">
                  <div class="theme-feature-card dsg-glass dsg-glass--card">
                    <div class="theme-feature-card-top"><i class="green-dot"></i><span>{{ t('catalog.connected') }}</span></div>
                    <strong>{{ t('catalog.livingRoom') }}</strong>
                    <small>{{ t('detail.cardSub') }}</small>
                  </div>
                  <div class="theme-feature-pill dsg-glass dsg-glass--pill"><b>alexa</b><span>{{ t('catalog.alexaAction') }}</span></div>
                </div>
                <span class="theme-feature-arrow" aria-hidden="true">↗</span>
              </div>
              <div class="theme-feature-body">
                <h3>{{ t('landing.themeName') }}</h3>
                <p>{{ t('landing.themeBody') }}</p>
                <div class="theme-tags">
                  <span>{{ t('landing.themeTag1') }}</span>
                  <span>{{ t('landing.themeTag2') }}</span>
                  <span>{{ t('landing.themeTag3') }}</span>
                </div>
                <span class="theme-feature-link">{{ t('landing.themesCta') }} <i aria-hidden="true">→</i></span>
              </div>
            </RouterLink>

            <div class="theme-coming" data-reveal>
              <div class="theme-coming-top">
                <span>{{ t('landing.comingLabel') }}</span>
                <span class="theme-coming-status">{{ t('landing.comingStatus') }}</span>
              </div>
              <div class="theme-coming-mark" aria-hidden="true">＋</div>
              <h3>{{ t('catalog.comingTitle') }}</h3>
              <p>{{ t('landing.comingBody') }}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="access" class="landing-access">
        <div class="access-horizon" aria-hidden="true"></div>
        <div class="landing-shell access-inner" data-reveal>
          <p class="section-label">{{ t('landing.accessIndex') }}</p>
          <h2>{{ t('landing.accessTitle') }}</h2>
          <p class="access-body">{{ t('landing.accessBody') }}</p>
          <div class="access-actions">
            <RouterLink class="landing-btn landing-btn--solid" to="/explore">
              <span>{{ t('landing.accessButton') }}</span>
              <span class="landing-btn-arrow" aria-hidden="true">→</span>
            </RouterLink>
            <RouterLink class="landing-btn landing-btn--ghost" to="/roadmap">{{ t('landing.accessSecondary') }}</RouterLink>
          </div>
          <div class="access-hint" aria-hidden="true">
            <span>VEYRA</span>
            <span>EXPLORE THE INTERNAL</span>
            <span>V1</span>
          </div>
        </div>
      </section>
    </main>

    <footer class="landing-footer">
      <div class="landing-shell footer-grid">
        <div class="footer-brand">
          <div class="footer-brand-mark">
            <span class="landing-brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
            <strong>VEYRA</strong>
          </div>
          <p>{{ t('landing.footerTagline') }}</p>
        </div>
        <div class="footer-col">
          <span>{{ t('landing.footerLibrary') }}</span>
          <RouterLink to="/explore">{{ t('landing.footerOverview') }}</RouterLink>
          <RouterLink to="/themes">{{ t('landing.footerThemes') }}</RouterLink>
          <RouterLink to="/themes/flat-smoked-glass-v5">{{ t('landing.footerMaterial') }}</RouterLink>
        </div>
        <div class="footer-col">
          <span>{{ t('landing.footerDocs') }}</span>
          <RouterLink to="/guides/platforms">{{ t('landing.footerPlatforms') }}</RouterLink>
          <RouterLink to="/guides/component-adapters">{{ t('landing.footerAdapters') }}</RouterLink>
        </div>
        <div class="footer-col">
          <span>{{ t('landing.footerProject') }}</span>
          <RouterLink to="/roadmap">{{ t('landing.footerRoadmap') }}</RouterLink>
          <RouterLink to="/">{{ t('landing.footerHome') }}</RouterLink>
        </div>
      </div>
      <div class="landing-shell footer-bottom">
        <span>{{ t('landing.footerRights') }}</span>
        <div class="footer-bottom-right">
          <span>{{ t('landing.footerBuilt') }}</span>
          <button type="button" @click="scrollTop">BACK TO TOP ↑</button>
        </div>
      </div>
      <div class="footer-wordmark" aria-hidden="true">VEYRA</div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { SUPPORTED_LOCALES, setLocale, type SupportedLocale } from '../i18n'

interface Star {
  left: number
  top: number
  size: number
  opacity: number
  delay: number
}

const { t, locale } = useI18n()
const root = ref<HTMLElement | null>(null)
const scrolled = ref(false)
const menuOpen = ref(false)
const progress = ref(0)
const reduceMotion = ref(false)

let revealObserver: IntersectionObserver | undefined
let pointerFrame = 0
let previousOverflow = ''
const SNAP_THRESHOLD = 100
const SNAP_LOCK_MS = 900
let snapAccumulator = 0
let snapResetTimer: number | undefined
let snapLockTimer: number | undefined
let snapLocked = false
let touchStartY = 0
let touchStartIndex = 0

function makeStars(count: number): Star[] {
  let seed = 20260214
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
  return Array.from({ length: count }, () => ({
    left: Number((random() * 100).toFixed(2)),
    top: Number((random() * 100).toFixed(2)),
    size: Number((random() * 1.6 + 0.6).toFixed(2)),
    opacity: Number((random() * 0.55 + 0.2).toFixed(2)),
    delay: Number((random() * 8).toFixed(2)),
  }))
}

const stars = makeStars(96)

function shortLabel(loc: SupportedLocale): string {
  return loc === 'zh-CN' ? '中' : 'EN'
}

function changeLocale(loc: SupportedLocale): void {
  setLocale(loc)
}

function scrollTo(id: string): void {
  menuOpen.value = false
  const target = document.getElementById(id)
  target?.scrollIntoView({ behavior: reduceMotion.value ? 'auto' : 'smooth', block: 'start' })
}

function scrollTop(): void {
  window.scrollTo({ top: 0, behavior: reduceMotion.value ? 'auto' : 'smooth' })
}

function onScroll(): void {
  const scrollY = window.scrollY
  scrolled.value = scrollY > 20
  const height = document.documentElement.scrollHeight - window.innerHeight
  progress.value = height > 0 ? Math.min(1, Math.max(0, scrollY / height)) : 0
}

function onPointerMove(event: PointerEvent): void {
  if (reduceMotion.value || event.pointerType === 'touch' || !root.value) return
  if (pointerFrame) return
  pointerFrame = requestAnimationFrame(() => {
    pointerFrame = 0
    if (!root.value) return
    const x = event.clientX / window.innerWidth - 0.5
    const y = event.clientY / window.innerHeight - 0.5
    root.value.style.setProperty('--mx', `${(x * 24).toFixed(2)}px`)
    root.value.style.setProperty('--my', `${(y * 18).toFixed(2)}px`)
    root.value.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`)
    root.value.style.setProperty('--rx', `${(-y * 5).toFixed(2)}deg`)
  })
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') menuOpen.value = false
}

watch(menuOpen, (open) => {
  if (open) {
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = previousOverflow
  }
})

function getSnapSections(): HTMLElement[] {
  if (!root.value) return []
  return Array.from(root.value.querySelectorAll<HTMLElement>('main > section, .landing-footer'))
}

function currentSnapIndex(sections: HTMLElement[]): number {
  const y = window.scrollY
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight
  if (maxScroll > 0 && y >= maxScroll - 2) return sections.length - 1
  let index = 0
  for (let i = 0; i < sections.length; i += 1) {
    const top = sections[i].getBoundingClientRect().top + y
    if (top <= y + 24) index = i
  }
  return index
}

function snapToSection(index: number, sections: HTMLElement[]): void {
  const target = sections[index]
  if (!target) return
  const top = target.getBoundingClientRect().top + window.scrollY
  snapLocked = true
  if (snapLockTimer !== undefined) window.clearTimeout(snapLockTimer)
  window.scrollTo({
    top,
    behavior: reduceMotion.value ? 'auto' : 'smooth',
  })
  snapLockTimer = window.setTimeout(() => {
    snapLocked = false
  }, SNAP_LOCK_MS)
}

/**
 * Section snapping: once a wheel gesture travels more than 100px, glide to
 * the next/previous landing section. Small scrolls stay free so tall sections
 * can still be explored without being forced around.
 */
function onWheel(event: WheelEvent): void {
  if (reduceMotion.value || menuOpen.value || event.ctrlKey || event.metaKey) return
  if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return

  // The landing page owns vertical scrolling: nothing moves until the gesture
  // passes the 100px threshold, then it snaps to the adjacent section.
  event.preventDefault()
  if (snapLocked) return

  if (snapAccumulator !== 0 && Math.sign(snapAccumulator) !== Math.sign(event.deltaY)) {
    snapAccumulator = 0
  }
  snapAccumulator += event.deltaY
  if (snapResetTimer !== undefined) window.clearTimeout(snapResetTimer)
  snapResetTimer = window.setTimeout(() => {
    snapAccumulator = 0
  }, 500)

  if (Math.abs(snapAccumulator) < SNAP_THRESHOLD) return

  const sections = getSnapSections()
  if (sections.length < 2) return
  const direction = snapAccumulator > 0 ? 1 : -1
  const current = currentSnapIndex(sections)
  const next = Math.max(0, Math.min(sections.length - 1, current + direction))
  snapAccumulator = 0
  if (next === current) return

  snapToSection(next, sections)
}

function onTouchStart(event: TouchEvent): void {
  if (reduceMotion.value || menuOpen.value || event.touches.length !== 1) return
  touchStartY = event.touches[0].clientY
  touchStartIndex = currentSnapIndex(getSnapSections())
}

function onTouchEnd(event: TouchEvent): void {
  if (reduceMotion.value || menuOpen.value || snapLocked) return
  const touch = event.changedTouches[0]
  if (!touch) return
  const delta = touchStartY - touch.clientY
  if (Math.abs(delta) < SNAP_THRESHOLD) return
  const sections = getSnapSections()
  if (sections.length < 2) return
  const direction = delta > 0 ? 1 : -1
  const next = Math.max(0, Math.min(sections.length - 1, touchStartIndex + direction))
  if (next === touchStartIndex) return
  snapToSection(next, sections)
}

onMounted(() => {
  document.body.classList.add('has-landing')
  reduceMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('keydown', onKeydown)
  window.addEventListener('wheel', onWheel, { passive: false })
  window.addEventListener('touchstart', onTouchStart, { passive: true })
  window.addEventListener('touchend', onTouchEnd, { passive: true })

  const revealTargets = root.value?.querySelectorAll<HTMLElement>('[data-reveal]') ?? []
  if (reduceMotion.value || !('IntersectionObserver' in window)) {
    revealTargets.forEach((element) => element.classList.add('is-visible'))
    return
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-visible')
        revealObserver?.unobserve(entry.target)
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -6% 0px' },
  )
  revealTargets.forEach((element) => revealObserver?.observe(element))
})

onBeforeUnmount(() => {
  document.body.classList.remove('has-landing')
  document.body.style.overflow = previousOverflow
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('keydown', onKeydown)
  window.removeEventListener('wheel', onWheel)
  window.removeEventListener('touchstart', onTouchStart)
  window.removeEventListener('touchend', onTouchEnd)
  if (snapResetTimer !== undefined) window.clearTimeout(snapResetTimer)
  if (snapLockTimer !== undefined) window.clearTimeout(snapLockTimer)
  revealObserver?.disconnect()
  if (pointerFrame) cancelAnimationFrame(pointerFrame)
})
</script>
