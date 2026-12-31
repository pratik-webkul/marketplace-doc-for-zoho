<script setup>
import { ref, onMounted, computed } from 'vue'
import { openSearch } from './openSearch'
import { guideUrl, useDirectory } from './directory'
import { videos } from './videos.mjs'
import Storefront from './Storefront.vue'
import VideoGuides from './VideoGuides.vue'

const directory = useDirectory()
const role = ref('Admin')
const guides = {
  Admin: [
    ['store', 'Set up your marketplace', 'Choose the general settings for your Zoho Commerce marketplace.', 'configuration/general-configration'],
    ['users', 'Manage sellers', 'Set up seller registration and account preferences.', 'configuration/seller-configuration'],
    ['percent', 'Set commissions', 'Choose how much you earn from each sale.', 'commission/overview'],
    ['box', 'Configure products', 'Control how sellers list products in your store.', 'configuration/product-configration'],
    ['wallet', 'Pay your sellers', 'Review balances and manage payouts.', 'payment/seller-payment'],
    ['mail', 'Set up email', 'Connect your email provider to send notifications.', 'mail-configuration/mail-smtp']
  ],
  Seller: [
    ['users', 'Join a marketplace', 'Create your account and get ready for approval.', 'seller/seller-guide'],
    ['box', 'List a product', 'Add photos, pricing and shipping details.', 'products/add-products'],
    ['upload', 'Upload products in bulk', 'Prepare a CSV file and import multiple listings.', 'products/add-products-via-CSV'],
    ['truck', 'Fulfill an order', 'Ship items and share tracking information.', 'order/order-fulfillment'],
    ['percent', 'Understand commissions', 'See how fees affect your share of a sale.', 'commission/commission-type'],
    ['wallet', 'Receive payments', 'Learn how the admin manages your payouts.', 'payment/seller-payment']
  ]
}
const icons = {
  spark: 'M12 3l2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6zM19 2v5m-2.5-2.5h5',
  apps: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM17.5 14v7M14 17.5h7',
  cart: 'M2 3h3l3 12h11l3-9H6M10 18a1.5 1.5 0 1 0 .01 0M18 18a1.5 1.5 0 1 0 .01 0',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  settings: 'M3 6h5m4 0h9M3 18h9m4 0h5M10 3a3 3 0 1 0 .01 0M14 15a3 3 0 1 0 .01 0',
  store: 'M4 11v10h16V11M9 21v-6h6v6M2 8l2-5h16l2 5v1a3.33 3.33 0 0 1-6.67 0 3.33 3.33 0 0 1-6.66 0A3.33 3.33 0 0 1 2 9z',
  users: 'M2 20v-2q0-5 7-5t7 5v2M9 3a4 4 0 1 0 .01 0M16 4q6 3 0 7m2 3q4 1 4 6',
  percent: 'M4 20L20 4M7 3.5a3.5 3.5 0 1 0 .01 0M17 13.5a3.5 3.5 0 1 0 .01 0',
  box: 'M12 2l10 5v10l-10 5-10-5V7zM2 7l10 5 10-5M12 12v10M7 4.5l10 5',
  wallet: 'M20 8H5a2 2 0 0 1 0-4h13v4M3 6v12q0 2 2 2h15V8m1 4h-5v4h5z',
  mail: 'M2 5h20v14H2zM2 6l10 8 10-8',
  upload: 'M3 15v6h18v-6M12 16V3m-6 6 6-6 6 6',
  truck: 'M3 17H2V5h12v12H8m6-9h4l4 5v4h-2m-6 0h1M6 15a2.5 2.5 0 1 0 .01 0M17.5 15a2.5 2.5 0 1 0 .01 0'
}
onMounted(() => {
  const topic = topics.value.find(t => location.hash === '#topic-' + t.id)
  if (topic) {
    selected.value = topic.title
    requestAnimationFrame(() => panel.value?.scrollIntoView())
  }
  try {
    if (sessionStorage.getItem('marketplace-role') === 'Seller') role.value = 'Seller'
  } catch { /* Storage can be disabled in private browsing. */ }
})

function selectRole(name) {
  role.value = name
  try {
    sessionStorage.setItem('marketplace-role', name)
  } catch { /* Role selection still works for this visit. */ }
}

const metadata = {
  Introduction: ['store', 'Explore the Zoho Commerce marketplace and learn how admins and sellers work together.'],
  Configuration: ['settings', 'Set up registration, product settings, invoices and translations.'],
  Seller: ['users', 'Manage seller profiles, notifications and marketplace policies.'],
  Product: ['box', 'Add products, import listings from CSV files and organize collections.'],
  Order: ['cart', 'Prepare orders, fulfill individual items and review fraud analysis.'],
  Commission: ['percent', 'Compare commission types and calculate each seller’s share.'],
  'Payment flow': ['wallet', 'Manage seller payments and configure PayPal or RazorpayX.'],
  'Mail Configuration': ['mail', 'Connect your email account using SMTP or Google OAuth.'],
  'Upgraded Features': ['spark', 'Catch up on changes to marketplace tools and settings.'],
  'Featured app': ['apps', 'Explore shipping integrations, seller memberships and staff accounts.'],
  'Marketplace shipping': ['truck', 'Set shipping rules by country, postcode or zone.']
}
const topics = computed(() => directory.value.map(group => {
  const [icon, description] = metadata[group.name] || ['grid', group.items[0]?.text]
  return { ...group, icon, description }
}))
const selected = ref('')
const active = computed(() => topics.value.find(topic => topic.title === selected.value))
const filter = ref('')
const visible = computed(() => {
  const search = filter.value.trim().toLowerCase()
  return topics.value.filter(t => t.title.toLowerCase().includes(search))
})
const panel = ref(null)
function show(title = '') {
  selected.value = title
  filter.value = ''
  if (location.hash.startsWith('#topic-')) history.replaceState(history.state, '', location.pathname + location.search)
  panel.value.focus({ preventScroll: true })
  if (panel.value.getBoundingClientRect().top < 70) panel.value.scrollIntoView()
}
</script>

<template>
  <main class="hub">
    <section class="welcome">
      <div class="badge">Multivendor Marketplace for Zoho</div>
      <h1>Marketplace <span>Help Center</span></h1>
      <p>Set up your Zoho Commerce marketplace, manage sellers and fulfill orders.</p>
      <button class="find" aria-haspopup="dialog" @click="openSearch">
        <svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        Search all guides… <kbd>K</kbd>
      </button>
      <nav class="popular" aria-label="Popular guides">
        <span>Popular</span>
        <a href="/zenith/seller/seller-guide.html">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path :d="icons.users"/></svg>
          Seller signup
        </a>
        <a href="/zenith/products/add-products.html">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path :d="icons.box"/></svg>
          Add products
        </a>
        <a href="/zenith/payment/seller-payment.html">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path :d="icons.wallet"/></svg>
          Payouts
        </a>
        <a v-if="videos.length" href="#video-guides">
          <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg>
          Video guides
        </a>
        <a v-else href="/zenith/order/order-fulfillment.html">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path :d="icons.truck"/></svg>
          Fulfill orders
        </a>
      </nav>
    </section>

    <div class="directory">
      <nav aria-label="Guide categories" class="categories">
        <h2>Categories</h2>
        <label class="menu-search">
          <span class="vp-icon DocSearch-Search-Icon" aria-hidden="true"></span>
          <input v-model="filter" placeholder="Filter categories" aria-label="Filter categories" @keydown.esc="filter = ''" />
          <button v-if="filter" aria-label="Clear category filter" @click="filter = ''">×</button>
        </label>
        <button v-if="!filter.trim()" class="choice" :aria-pressed="!active" @click="show()">
          <svg viewBox="0 0 24 24"><path :d="icons.grid"/></svg>All topics
        </button>
        <button v-for="topic in visible" :key="topic.title" class="choice"
                :aria-pressed="topic === active" @click="show(topic.title)">
          <svg viewBox="0 0 24 24"><path :d="icons[topic.icon]"/></svg>{{ topic.title }}
        </button>
        <p v-if="!visible.length">No matching categories</p>
      </nav>
      <section class="directory-content" :id="active && 'topic-' + active.id" ref="panel" tabindex="-1" aria-live="polite">
        <select class="mobile-topics" :value="selected" aria-label="Guide categories" @change="show($event.target.value)">
          <option value="">All topics</option>
          <option v-for="topic in topics" :key="topic.title">{{ topic.title }}</option>
        </select>
        <template v-if="active">
          <button class="back" @click="show()">← All topics</button>
          <h2>{{ active.title }}</h2>
          <p>{{ active.description }}</p>
          <div class="cards">
            <a v-for="item in active.items" :key="item.link" class="topic"
               :href="guideUrl(item.link)">
              <span class="symbol" aria-hidden="true"><svg viewBox="0 0 24 24"><path :d="icons[active.icon]"/></svg></span>
              <span class="count">{{ item.parents.join(' / ') }}</span>
              <strong>{{ item.text }} <span aria-hidden="true">→</span></strong>
            </a>
          </div>
        </template>
        <template v-else>
          <h2>Browse by topic</h2>
          <div class="cards">
            <button v-for="topic in topics" :key="topic.title" class="topic" @click="show(topic.title)">
              <span class="symbol"><svg viewBox="0 0 24 24"><path :d="icons[topic.icon]"/></svg></span>
              <span class="count">{{ topic.items.length }} {{ topic.items.length === 1 ? 'guide' : 'guides' }}</span>
              <strong>{{ topic.title }} <span aria-hidden="true">→</span></strong>
              <span>{{ topic.description }}</span>
            </button>
          </div>
        </template>
      </section>
    </div>

    <VideoGuides v-if="videos.length" />

    <section class="shortcuts">
      <div>
        <Storefront />
        <h2>Guides by role</h2>
        <div class="roles" role="group" aria-label="Choose your role">
          <button v-for="(_, name) in guides" :key="name" :aria-pressed="role === name" @click="selectRole(name)">{{ name }}</button>
        </div>
      </div>
      <div class="quick-links" aria-live="polite">
        <a v-for="[icon, title, detail, url] in guides[role]" :key="url" :href="'/zenith/' + url + '.html'">
          <svg viewBox="0 0 24 24"><path :d="icons[icon]"/></svg>
          <span><strong>{{ title }}</strong>{{ detail }}</span>
        </a>
      </div>
    </section>
  </main>
</template>

<style scoped>
.hub { color: var(--vp-c-text-1); padding-bottom: 64px }
.welcome {
  padding: 48px 20px 40px;
  text-align: center;
  background: radial-gradient(ellipse at 50% 0%, var(--vp-c-bg) 0%, transparent 82%), var(--vp-c-brand-soft);
}
.badge { display: inline-flex; border: 1px solid var(--vp-c-divider); border-radius: 999px; padding: 4px 14px; background: var(--card); color: var(--vp-c-brand-1); font-size: 13px; font-weight: 650; letter-spacing: .04em }
h1 { margin: 12px 0; font-size: clamp(32px, 4.6vw, 56px); line-height: 1.1; letter-spacing: -.04em; font-weight: 750 }
h1 span { display: inline-block }
h1 span, .popular a, .back { color: var(--vp-c-brand-1) }
p, .topic, .quick-links a { color: var(--vp-c-text-2); line-height: 1.6 }
svg:not(.market) { width: 21px; height: 21px; flex: none; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round }
.find, .popular, .choice, .quick-links a { display: flex; align-items: center; gap: 12px }
.find { font-size: 16px; background: var(--card); color: var(--vp-c-text-2); width: min(100%, 640px); margin: 26px auto 15px; border: 1px solid var(--vp-c-divider); padding: 18px 20px; border-radius: 14px; box-shadow: 0 6px 20px var(--shadow) }
.find kbd { margin-left: auto; font-size: 12px; border: 1px solid var(--vp-c-divider); padding: 0 7px; border-radius: 6px }
.popular { justify-content: center; flex-wrap: wrap; gap: 8px; font-size: 13px; font-weight: 550 }
.popular span { margin-right: 4px; color: var(--vp-c-text-2) }
.popular a { display: inline-flex; justify-content: center; align-items: center; gap: 7px; min-height: 36px; padding: 5px 13px; border-radius: 24px; background: var(--card); border: 1px solid var(--vp-c-divider); transition: border-color .2s, box-shadow .2s }
.popular a svg { width: 16px; height: 16px }
.popular a:hover, .popular a:focus-visible { border-color: currentColor; box-shadow: 0 3px 10px var(--shadow) }
.directory, .shortcuts { width: min(1140px, 92%); margin: 42px auto 0; display: grid; grid-template-columns: 252px 1fr; gap: 44px; align-items: start }
.categories { background: var(--card); border: 1px solid var(--vp-c-divider); padding: 18px 14px; border-radius: 18px; position: sticky; top: 84px; max-height: calc(100vh - 104px); overflow: auto }
h2 { font-size: 26px; line-height: 1.3; letter-spacing: -.035em; font-weight: 680; margin-bottom: 20px }
.categories h2 { font-size: 18px; margin: 0 8px 16px }
.choice { width: 100%; border-radius: 9px; padding: 12px 10px; font-size: 14px; font-weight: 500; text-align: left }
.choice:hover, .quick-links a:hover { background: var(--vp-c-bg-alt) }
.choice[aria-pressed=true] { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); font-weight: 650 }
.directory-content { scroll-margin-top: 90px; outline: none }
.cards, .quick-links { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px }
.topic, .quick-links a, .find, .choice { transition: background .2s, border-color .2s, box-shadow .2s }
.topic, .quick-links a { background: var(--card); border: 1px solid var(--vp-c-divider) }
.topic { border-radius: 16px; padding: 22px; text-align: left }
.topic { display: grid; grid-template-columns: 1fr auto; align-content: start; font-size: 14px }
.topic strong, .topic > span:last-child { grid-column: 1 / -1 }
.topic strong { font-size: 19px; letter-spacing: -.03em; margin: 14px 0 4px; color: var(--vp-c-text-1) }
.topic strong span { float: right; color: var(--vp-c-brand-1) }
.count { font-size: 13px; align-self: center }
.symbol { display: grid; place-items: center; width: 44px; height: 44px; background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); border-radius: 13px }
.topic:nth-child(4n+2) .symbol, .topic:nth-child(4n+3) .symbol { color: var(--accent); background: var(--accent-soft) }
.topic:hover, .find:hover { border-color: var(--vp-c-brand-1); box-shadow: 0 6px 20px var(--shadow) }
p + .cards { margin-top: 14px }
.back { margin-bottom: 18px; font-size: 14px }
.shortcuts { border-top: 1px solid var(--vp-c-divider); padding-top: 36px; align-items: center }
.shortcuts > div:first-child { text-align: center }
.market { width: 175px; margin: 0 auto 12px }
.roles { display: inline-flex; padding: 4px; background: var(--vp-c-bg-alt); border-radius: 12px }
.roles button { padding: 8px 20px; font-weight: 600; font-size: 14px; border-radius: 9px }
.roles button[aria-pressed=true] { background: var(--vp-c-brand-3); color: var(--on-primary) }
.quick-links a { padding: 12px; font-size: 14px; border-radius: 12px }
.quick-links strong { display: block; color: var(--vp-c-text-1); font-size: 16px }
.quick-links svg { color: var(--vp-c-brand-1) }
.mobile-topics { display: none }
@media (max-width: 950px) {
  .categories { display: none }
  .directory, .shortcuts { grid-template-columns: 1fr; gap: 20px; margin-top: 26px }
  .mobile-topics { display: block; width: 100%; padding: 12px; margin-bottom: 20px; border: 1px solid var(--vp-c-divider); border-radius: 10px; background: var(--card); color: inherit; appearance: auto }
}
@media (max-width: 620px) {
  .welcome { padding: 32px 16px }
  .badge { font-size: 11px }
  .welcome p { font-size: 14px }
  .find kbd { display: none }
  .choice, .mobile-topics { font-size: 16px }
  .popular { display: grid; grid-template-columns: repeat(2, 1fr); max-width: 360px; margin: auto; font-size: 12px }
  .popular span { grid-column: 1 / -1; margin: 0 }
  .popular a { min-height: 40px; padding: 5px }
  .cards, .quick-links { grid-template-columns: 1fr; gap: 12px }
  .topic { padding: 16px }
  .topic strong { margin-top: 8px }
}
</style>
