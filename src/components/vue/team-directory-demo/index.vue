<script lang="ts">
import { computed, defineComponent, onBeforeUnmount, onMounted, ref } from 'vue';
import type { PropType } from 'vue';

interface DirectoryMember {
  avatar: string;
  id: string;
  name: string;
  profile: string;
  capability?: string;
  focus?: string[];
  image?: string;
  location?: string;
  role?: string;
  status?: string;
}

interface FilterGroup {
  id: 'capability' | 'status' | 'location';
  label: string;
}

const filterGroups: FilterGroup[] = [
  {
    id: 'capability',
    label: '能力方向',
  },
  {
    id: 'status',
    label: '成员类型',
  },
  {
    id: 'location',
    label: '所在地',
  },
];

const collator = new Intl.Collator('zh-Hans-CN');

const getUniqueValues = (members: DirectoryMember[], key: FilterGroup['id']) =>
  Array.from(new Set(members.map((member) => member[key]).filter((value): value is string => Boolean(value)))).sort(
    (left, right) => collator.compare(left, right),
  );

export default defineComponent({
  name: 'TeamDirectoryDemo',
  props: {
    contactHref: {
      required: true,
      type: String,
    },
    fieldNotesHref: {
      required: true,
      type: String,
    },
    homeHref: {
      required: true,
      type: String,
    },
    members: {
      required: true,
      type: Array as PropType<DirectoryMember[]>,
    },
    productHref: {
      required: true,
      type: String,
    },
  },
  setup(props) {
    const query = ref('');
    const selectedCapabilities = ref<string[]>([]);
    const selectedLocations = ref<string[]>([]);
    const selectedStatuses = ref<string[]>([]);
    const toolbarIsStuck = ref(false);
    const toolbarSentinel = ref<HTMLElement | null>(null);
    const visibleLimit = ref(12);
    let toolbarObserver: IntersectionObserver | undefined;

    const memberCount = computed(() => props.members.length);

    const selectedMap = {
      capability: selectedCapabilities,
      location: selectedLocations,
      status: selectedStatuses,
    };

    const filterOptions = computed(() =>
      filterGroups
        .map((group) => ({
          ...group,
          options: getUniqueValues(props.members, group.id).map((value) => ({
            count: props.members.filter((member) => member[group.id] === value).length,
            value,
          })),
        }))
        .filter((group) => group.options.length > 0),
    );

    const activeFilterCount = computed(
      () => selectedCapabilities.value.length + selectedLocations.value.length + selectedStatuses.value.length,
    );

    const filteredMembers = computed(() => {
      const normalizedQuery = query.value.trim().toLowerCase();

      return props.members.filter((member) => {
        const matchesQuery =
          normalizedQuery.length === 0 ||
          [member.name, member.id, member.role, member.capability, member.location, member.status, ...(member.focus ?? [])]
            .join(' ')
            .toLowerCase()
            .includes(normalizedQuery);

        const matchesCapability =
          selectedCapabilities.value.length === 0 || selectedCapabilities.value.includes(member.capability);
        const matchesLocation =
          selectedLocations.value.length === 0 || selectedLocations.value.includes(member.location);
        const matchesStatus = selectedStatuses.value.length === 0 || selectedStatuses.value.includes(member.status);

        return matchesQuery && matchesCapability && matchesLocation && matchesStatus;
      });
    });

    const visibleMembers = computed(() => filteredMembers.value.slice(0, visibleLimit.value));

    const resultSummary = computed(() => {
      if (filteredMembers.value.length === 0) {
        return '未找到成员';
      }

      const visibleCount = Math.min(visibleLimit.value, filteredMembers.value.length);
      return `显示 1–${visibleCount} / 共 ${filteredMembers.value.length} 名成员`;
    });

    const toggleFilter = (group: FilterGroup['id'], value: string) => {
      const selected = selectedMap[group];
      const index = selected.value.indexOf(value);

      if (index >= 0) {
        selected.value.splice(index, 1);
      } else {
        selected.value.push(value);
      }

      visibleLimit.value = 12;
    };

    const isSelected = (group: FilterGroup['id'], value: string) => selectedMap[group].value.includes(value);

    const resetFilters = () => {
      query.value = '';
      selectedCapabilities.value = [];
      selectedLocations.value = [];
      selectedStatuses.value = [];
      visibleLimit.value = 12;
    };

    const showMore = () => {
      visibleLimit.value += 12;
    };

    onMounted(() => {
      if (toolbarSentinel.value === null) {
        return;
      }

      toolbarObserver = new IntersectionObserver(([entry]) => {
        toolbarIsStuck.value = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      });
      toolbarObserver.observe(toolbarSentinel.value);
    });

    onBeforeUnmount(() => {
      toolbarObserver?.disconnect();
    });

    return {
      activeFilterCount,
      filterOptions,
      filteredMembers,
      isSelected,
      memberCount,
      query,
      resetFilters,
      resultSummary,
      showMore,
      toolbarIsStuck,
      toolbarSentinel,
      toggleFilter,
      visibleLimit,
      visibleMembers,
    };
  },
});
</script>

<template>
  <div class="people-directory">
    <header class="people-directory__site-header" aria-label="主导航">
      <div class="people-directory__site-header-shell">
        <a class="people-directory__brand" :href="homeHref" aria-label="返回 ZTEAM 首页">ZTEAM</a>
        <nav class="people-directory__main-nav" aria-label="主要导航">
          <a :href="homeHref">首页</a>
          <a :href="productHref">产品</a>
          <a :href="fieldNotesHref">洞察</a>
          <a :href="contactHref">联系</a>
        </nav>
      </div>
    </header>

    <main aria-labelledby="people-directory-title">
      <section class="people-directory__hero" aria-describedby="people-directory-summary">
        <p class="people-directory__eyebrow" data-scroll-float>团队 / 公开成员</p>
        <div class="people-directory__hero-copy">
          <h1 id="people-directory-title">{{ memberCount }} 位公开成员。</h1>
          <p id="people-directory-summary">成员资料以 GitHub 公开信息为准。可按姓名或 GitHub ID 查找。</p>
        </div>
      </section>
      <div ref="toolbarSentinel" class="people-directory__toolbar-sentinel" aria-hidden="true"></div>

      <section class="people-directory__toolbar" :class="{ 'is-stuck': toolbarIsStuck }" aria-label="成员搜索">
        <label class="people-directory__search">
          <span class="people-directory__sr-only">搜索成员</span>
          <input v-model="query" autocomplete="off" placeholder="试试成员姓名或 GitHub ID..." type="search" />
        </label>

        <div class="people-directory__stats" aria-live="polite">
          <strong>{{ resultSummary }}</strong>
          <span v-if="filterOptions.length > 0">已启用 {{ activeFilterCount }} 项筛选</span>
        </div>
      </section>

      <details v-if="filterOptions.length > 0" class="people-directory__mobile-filters">
        <summary>
          <span>筛选成员</span>
          <small>{{ activeFilterCount > 0 ? `已选 ${activeFilterCount} 项` : '全部成员' }}</small>
        </summary>

        <div class="people-directory__mobile-filter-body">
          <div class="people-directory__filter-heading">
            <h2>按条件筛选</h2>
            <button type="button" @click="resetFilters">重置</button>
          </div>

          <fieldset v-for="group in filterOptions" :key="`mobile-${group.id}`" class="people-directory__filter-group">
            <legend>{{ group.label }}</legend>
            <label v-for="option in group.options" :key="`mobile-${option.value}`" class="people-directory__check">
              <input
                :checked="isSelected(group.id, option.value)"
                type="checkbox"
                @change="toggleFilter(group.id, option.value)"
              />
              <span>{{ option.value }}</span>
              <small>{{ option.count }}</small>
            </label>
          </fieldset>
        </div>
      </details>

      <section class="people-directory__content">
        <aside v-if="filterOptions.length > 0" class="people-directory__filters" aria-label="筛选成员">
          <div class="people-directory__filter-heading">
            <h2>按条件筛选</h2>
            <button type="button" @click="resetFilters">重置</button>
          </div>

          <fieldset v-for="group in filterOptions" :key="group.id" class="people-directory__filter-group">
            <legend>{{ group.label }}</legend>
            <label v-for="option in group.options" :key="option.value" class="people-directory__check">
              <input
                :checked="isSelected(group.id, option.value)"
                type="checkbox"
                @change="toggleFilter(group.id, option.value)"
              />
              <span>{{ option.value }}</span>
              <small>{{ option.count }}</small>
            </label>
          </fieldset>
        </aside>

        <div class="people-directory__results">
          <div v-if="visibleMembers.length > 0" class="people-directory__grid" aria-live="polite">
            <article v-for="member in visibleMembers" :key="member.id" class="people-card">
              <div class="people-card__image" aria-hidden="true">
                <img alt="" :src="member.avatar ?? member.image" loading="lazy" decoding="async" />
              </div>

              <div class="people-card__body">
                <div>
                  <p v-if="member.capability || member.status" class="people-card__meta">
                    {{ [member.capability, member.status].filter(Boolean).join(' / ') }}
                  </p>
                  <h3>
                    <a :href="member.profile">{{ member.name }}</a>
                  </h3>
                  <p v-if="member.role">{{ member.role }}</p>
                </div>

                <div v-if="member.location || member.focus?.length" class="people-card__footer">
                  <span v-if="member.location">{{ member.location }}</span>
                  <ul v-if="member.focus?.length">
                    <li v-for="focus in member.focus.slice(0, 2)" :key="focus">{{ focus }}</li>
                  </ul>
                </div>
              </div>
            </article>
          </div>

          <div v-else class="people-directory__empty" role="status">
            <h2>未找到成员</h2>
            <p>调整搜索条件或清除筛选，回到完整成员名录。</p>
            <button type="button" @click="resetFilters">清除筛选</button>
          </div>

          <button
            v-if="visibleLimit < filteredMembers.length"
            class="people-directory__more"
            type="button"
            @click="showMore"
          >
            加载更多成员
          </button>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
@font-face {
  font-family: 'ZTEAM Home Sans';
  src: url('../../../assets/fonts/zteam-home-sans.woff2') format('woff2');
  font-style: normal;
  font-weight: 500 700;
  font-display: optional;
}

@font-face {
  font-family: 'ZTEAM Home Serif';
  src: url('../../../assets/fonts/zteam-home-serif.woff2') format('woff2');
  font-style: normal;
  font-weight: 600;
  font-display: optional;
}

:global(html) {
  background: #f8f2e7;
}

:global(body) {
  margin: 0;
}

.people-directory,
.people-directory *,
.people-directory *::before,
.people-directory *::after {
  box-sizing: border-box;
}

.people-directory {
  --directory-paper: #f8f2e7;
  --directory-surface: rgba(255, 251, 243, 0.78);
  --directory-surface-strong: rgba(255, 252, 246, 0.94);
  --directory-ink: #28231d;
  --directory-muted: rgba(56, 49, 39, 0.72);
  --directory-line: rgba(78, 64, 45, 0.2);
  --directory-accent: #356e75;
  --directory-warm: #b26c3f;
  position: relative;
  isolation: isolate;
  min-height: 100svh;
  padding-top: 20px;
  background:
    radial-gradient(ellipse at 9% 16%, rgba(244, 219, 162, 0.48) 0%, rgba(244, 219, 162, 0) 34%),
    radial-gradient(ellipse at 91% 24%, rgba(197, 216, 221, 0.48) 0%, rgba(197, 216, 221, 0) 37%),
    linear-gradient(180deg, rgba(248, 242, 231, 0.98), rgba(249, 245, 237, 0.98) 56%, rgba(251, 247, 241, 0.98)),
    var(--directory-paper);
  color: var(--directory-ink);
  font-family: 'Instrument Sans', 'Manrope', sans-serif;
}

.people-directory::before {
  position: absolute;
  inset: 0;
  z-index: -1;
  background-image:
    radial-gradient(rgba(78, 63, 41, 0.11) 0.4px, transparent 0.4px),
    radial-gradient(rgba(255, 255, 255, 0.48) 0.48px, transparent 0.48px);
  background-position:
    0 0,
    14px 12px;
  background-size:
    20px 20px,
    28px 28px;
  content: '';
  opacity: 0.22;
  pointer-events: none;
}

.people-directory__site-header {
  position: relative;
  z-index: 5;
  width: min(1460px, calc(100vw - 28px));
  margin: 0 auto;
  padding: 0 6px;
}

.people-directory__site-header-shell {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: clamp(28px, 6vw, 96px);
  min-height: 62px;
  padding: 9px 28px 9px 22px;
  border-radius: 999px;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.72) 0%,
    rgba(255, 248, 235, 0.5) 52%,
    rgba(242, 229, 208, 0.34) 100%
  );
  box-shadow:
    0 22px 54px rgba(86, 68, 44, 0.15),
    0 10px 24px rgba(255, 255, 255, 0.22) inset,
    0 1px 0 rgba(255, 255, 255, 0.86) inset;
  backdrop-filter: blur(22px) saturate(126%) contrast(104%);
  -webkit-backdrop-filter: blur(22px) saturate(126%) contrast(104%);
}

.people-directory__brand {
  color: #171412;
  font-size: 1.78rem;
  font-weight: 650;
  letter-spacing: 0;
  text-decoration: none;
}

.people-directory__main-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(22px, 3vw, 42px);
  color: rgba(55, 47, 40, 0.96);
  font-size: 1rem;
}

.people-directory__main-nav a {
  min-height: 34px;
  padding: 0 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: inherit;
  text-decoration: none;
  transition: color 180ms ease;
}

.people-directory__main-nav a:hover,
.people-directory__main-nav a:focus-visible {
  color: rgba(26, 23, 20, 1);
}

.people-directory__sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.people-directory__toolbar-sentinel {
  height: 1px;
  margin-bottom: -1px;
}

.people-directory__toolbar {
  position: sticky;
  top: 0;
  z-index: 4;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 1rem;
  align-items: end;
  padding: 1rem clamp(1.1rem, 3.4vw, 3rem);
  border-bottom: 1px solid var(--directory-line);
  background: transparent;
  box-shadow: none;
  transition:
    background-color 180ms ease,
    box-shadow 180ms ease,
    backdrop-filter 180ms ease;
}

.people-directory__toolbar.is-stuck {
  background: rgba(248, 242, 231, 0.88);
  box-shadow: 0 10px 28px rgba(102, 80, 45, 0.05);
  backdrop-filter: blur(16px) saturate(120%);
  -webkit-backdrop-filter: blur(16px) saturate(120%);
}

.people-directory__search {
  display: grid;
  gap: 0.45rem;
  max-width: 48rem;
}

.people-directory__search span {
  color: var(--directory-muted);
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.people-directory__search input {
  width: 100%;
  min-height: 3.25rem;
  padding: 0 1rem;
  border: 1px solid rgba(78, 64, 45, 0.3);
  border-radius: 0.9rem;
  background: rgba(255, 252, 246, 0.74);
  box-shadow: 0 7px 16px rgba(91, 69, 37, 0.045);
  color: var(--directory-ink);
  font: inherit;
  font-size: 1.02rem;
}

.people-directory__search input:focus {
  border-color: var(--directory-accent);
  outline: 2px solid rgba(53, 110, 117, 0.22);
  outline-offset: 3px;
}

.people-directory__stats {
  display: grid;
  gap: 0.2rem;
  min-width: 12rem;
  color: var(--directory-muted);
  text-align: right;
}

.people-directory__stats strong {
  color: var(--directory-ink);
  font-size: 1rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.people-directory__stats span {
  font-size: 0.82rem;
}

.people-directory__content {
  display: grid;
  grid-template-columns: minmax(15rem, 18rem) minmax(0, 1fr);
  gap: clamp(1.5rem, 3.2vw, 3rem);
  padding: clamp(1.4rem, 2.8vw, 2.4rem) clamp(1.1rem, 3.4vw, 3rem) 5rem;
}

.people-directory__filters {
  position: sticky;
  top: 6rem;
  align-self: start;
  padding-right: 1.25rem;
  border-right: 1px solid var(--directory-line);
}

.people-directory__mobile-filters {
  display: none;
}

.people-directory__filter-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.4rem;
}

.people-directory__filter-heading h2 {
  margin: 0;
  font-family: Georgia, 'Times New Roman', 'Noto Serif SC', 'Songti SC', serif;
  font-size: 2.2rem;
  font-weight: 500;
  letter-spacing: 0;
}

.people-directory__filter-heading button,
.people-directory__empty button,
.people-directory__more {
  border: 1px solid rgba(78, 64, 45, 0.28);
  border-radius: 999px;
  background: rgba(255, 251, 243, 0.38);
  color: var(--directory-ink);
  font: inherit;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
}

.people-directory__more {
  font-weight: 500;
}

.people-directory__filter-heading button {
  min-height: 2.25rem;
  padding: 0.46rem 0.78rem;
  font-weight: 600;
}

.people-directory__filter-heading button:hover,
.people-directory__filter-heading button:focus-visible,
.people-directory__empty button:hover,
.people-directory__empty button:focus-visible,
.people-directory__more:hover,
.people-directory__more:focus-visible {
  border-color: var(--directory-accent);
  color: var(--directory-accent);
}

.people-directory__filter-group {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 1.15rem 0;
  border: 0;
  border-top: 1px solid var(--directory-line);
}

.people-directory__filter-group legend {
  margin-bottom: 0.72rem;
  color: var(--directory-muted);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.people-directory__check {
  display: grid;
  grid-template-columns: 1rem minmax(0, 1fr) auto;
  gap: 0.58rem;
  align-items: center;
  color: var(--directory-ink);
  cursor: pointer;
  font-size: 0.92rem;
}

.people-directory__check input {
  width: 1rem;
  height: 1rem;
  accent-color: var(--directory-accent);
}

.people-directory__check span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.people-directory__check small {
  color: var(--directory-muted);
  font-size: 0.76rem;
  font-variant-numeric: tabular-nums;
}

.people-directory__results {
  min-width: 0;
}

.people-directory__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.people-card {
  display: grid;
  grid-template-columns: minmax(6.4rem, 34%) minmax(0, 1fr);
  min-height: 14.8rem;
  border: 1px solid var(--directory-line);
  background: var(--directory-surface);
  box-shadow: 0 12px 28px rgba(85, 64, 32, 0.055);
}

.people-card__image {
  position: relative;
  min-height: 14.8rem;
  overflow: hidden;
  background: #ddd7ca;
}

.people-card__image img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  min-height: 0;
  object-fit: cover;
  object-position: center;
  filter: saturate(0.88) contrast(1.02);
}

.people-card__body {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
  padding: 1rem;
}

.people-card__meta {
  margin: 0 0 0.6rem;
  color: var(--directory-accent);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.people-card h3 {
  margin: 0;
  font-family: Georgia, 'Times New Roman', 'Noto Serif SC', 'Songti SC', serif;
  font-size: clamp(1.65rem, 2.15vw, 2.25rem);
  font-weight: 500;
  line-height: 0.98;
  letter-spacing: 0;
  text-wrap: balance;
}

.people-card h3 a {
  color: inherit;
  text-decoration: none;
}

.people-card h3 a:hover,
.people-card h3 a:focus-visible {
  color: var(--directory-accent);
}

.people-card__body > div > p:not(.people-card__meta) {
  margin: 0.55rem 0 0;
  color: var(--directory-muted);
  font-size: 0.9rem;
  line-height: 1.35;
  text-wrap: pretty;
}

.people-card__footer {
  display: grid;
  gap: 0.7rem;
  margin-top: 1.6rem;
  color: var(--directory-muted);
  font-size: 0.78rem;
}

.people-card__footer > span {
  font-weight: 800;
  text-transform: uppercase;
}

.people-card__footer ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.people-card__footer li {
  max-width: 100%;
  padding: 0.34rem 0.48rem;
  border: 1px solid rgba(78, 64, 45, 0.16);
  background: rgba(255, 249, 237, 0.52);
  color: rgba(56, 49, 39, 0.76);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.people-directory__empty {
  display: grid;
  place-items: start;
  gap: 0.8rem;
  min-height: 22rem;
  padding: 3rem;
  border: 1px solid var(--directory-line);
  background: var(--directory-surface);
}

.people-directory__empty h2 {
  margin: 0;
  font-family: Georgia, 'Times New Roman', 'Noto Serif SC', 'Songti SC', serif;
  font-size: 2.8rem;
  font-weight: 500;
  letter-spacing: 0;
}

.people-directory__empty p {
  max-width: 28rem;
  margin: 0;
  color: var(--directory-muted);
  line-height: 1.55;
}

.people-directory__empty button,
.people-directory__more {
  min-height: 2.8rem;
  padding: 0 1rem;
}

.people-directory__more {
  display: block;
  margin: 1.4rem auto 0;
  background: var(--directory-surface-strong);
  box-shadow: 0 8px 18px rgba(91, 69, 37, 0.06);
}

@media (max-width: 74em) {
  .people-directory__toolbar,
  .people-directory__content {
    grid-template-columns: 1fr;
  }

  .people-directory__filters {
    position: relative;
    top: auto;
    padding-right: 0;
    border-right: 0;
  }

  .people-directory__filter-group {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 1rem;
  }

  .people-directory__filter-group legend {
    grid-column: 1 / -1;
  }

  .people-directory__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 46em) {
  .people-directory {
    max-width: 100vw;
    padding-top: 16px;
    overflow-x: clip;
  }

  .people-directory__site-header {
    width: min(1460px, calc(100vw - 20px));
    margin-top: 0;
    padding: 0;
  }

  .people-directory__site-header-shell {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    padding: 10px 13px;
  }

  .people-directory__main-nav {
    width: 100%;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px 10px;
  }

  .people-directory__brand {
    font-size: 1.52rem;
  }

  .people-directory__main-nav a {
    min-height: 28px;
    padding: 0 8px;
    font-size: 0.82rem;
  }

  .people-directory__toolbar {
    position: relative;
  }

  .people-directory__toolbar.is-stuck {
    background: transparent;
    box-shadow: none;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }

  .people-directory__toolbar > *,
  .people-directory__filter-heading > * {
    min-width: 0;
  }

  .people-directory__filter-heading {
    flex-wrap: wrap;
  }

  .people-directory__filter-heading button {
    margin-left: auto;
  }

  .people-directory__stats {
    min-width: 0;
    text-align: left;
  }

  .people-directory__filter-group,
  .people-directory__grid,
  .people-card {
    grid-template-columns: 1fr;
  }

  .people-card {
    min-height: 0;
  }

  .people-card__image {
    aspect-ratio: 4 / 3;
    min-height: 0;
  }

  .people-card__body {
    min-height: 12rem;
  }

  .people-directory,
  .people-directory__mobile-filters {
    font-family: var(--zteam-mobile-ui, 'PingFang SC', 'Microsoft YaHei', sans-serif);
  }

  .people-directory__filter-heading h2,
  .people-card h3,
  .people-directory__empty h2 {
    font-family: var(--zteam-mobile-serif, 'Songti SC', 'STSong', serif);
  }

  .people-directory__filters {
    display: none;
  }

  .people-directory__mobile-filters {
    margin: 0 1.1rem;
    display: block;
    border: 1px solid var(--directory-line);
    background: rgba(255, 252, 246, 0.64);
  }

  .people-directory__mobile-filters summary {
    min-height: 52px;
    padding: 0 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    cursor: pointer;
    list-style: none;
  }

  .people-directory__mobile-filters summary::-webkit-details-marker {
    display: none;
  }

  .people-directory__mobile-filters summary span {
    color: var(--directory-ink);
    font-size: 0.94rem;
    font-weight: 700;
  }

  .people-directory__mobile-filters summary small {
    color: var(--directory-muted);
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
  }

  .people-directory__mobile-filter-body {
    padding: 0 14px 10px;
    border-top: 1px solid var(--directory-line);
  }

  .people-directory__mobile-filters .people-directory__filter-heading {
    margin: 16px 0 0;
  }

  .people-directory__mobile-filters .people-directory__filter-heading h2 {
    font-size: 1.65rem;
  }

  .people-directory__mobile-filters .people-directory__filter-heading button,
  .people-directory__mobile-filters .people-directory__check {
    min-height: 44px;
  }

  .people-directory__mobile-filters .people-directory__filter-heading button {
    padding: 0 12px;
  }

  .people-directory__mobile-filters .people-directory__filter-group {
    grid-template-columns: 1fr;
    gap: 2px;
    padding: 14px 0;
  }

  .people-directory__mobile-filters .people-directory__check {
    grid-template-columns: 1.25rem minmax(0, 1fr) auto;
  }

  .people-directory__mobile-filters .people-directory__check input {
    width: 1.25rem;
    height: 1.25rem;
  }

  .people-directory__content {
    padding-top: 1.2rem;
  }
}

/* Team directory V2: deep-blue delivery dossier. */
:global(html) {
  color-scheme: dark;
  background: #040816;
}

:global(body) {
  background: #040816;
  color: #f4f7ff;
}

.people-directory {
  --directory-page: #040816;
  --directory-surface: #09142b;
  --directory-surface-strong: #0d1d3c;
  --directory-ink: #f4f7ff;
  --directory-muted: #aab8d6;
  --directory-muted-strong: #d4dcf0;
  --directory-line: rgba(156, 176, 225, 0.24);
  --directory-accent: #7892ff;
  --directory-accent-strong: #9aacff;
  --directory-focus: #a6b6ff;
  min-height: 100svh;
  padding-top: 0;
  background: var(--directory-page);
  color: var(--directory-ink);
  font-family: 'ZTEAM Home Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.people-directory::before {
  display: none;
}

.people-directory__site-header {
  width: 100%;
  margin: 0;
  padding: 0 clamp(18px, 4vw, 64px);
}

.people-directory__site-header-shell {
  min-height: 60px;
  padding: 8px 0;
  border: 0;
  border-bottom: 1px solid var(--directory-line);
  border-radius: 0;
  background: rgba(4, 8, 22, 0.92);
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

.people-directory__brand {
  color: var(--directory-ink);
  font-family: inherit;
  font-size: 1.5rem;
  font-weight: 700;
}

.people-directory__main-nav {
  justify-content: center;
  gap: clamp(18px, 2.5vw, 36px);
  color: var(--directory-muted-strong);
  font-size: 0.92rem;
  font-weight: 650;
}

.people-directory__main-nav a {
  position: relative;
  min-height: 34px;
  padding: 0 10px;
}

.people-directory__main-nav a::after {
  position: absolute;
  right: 10px;
  bottom: 2px;
  left: 10px;
  height: 1px;
  background: var(--directory-accent);
  content: '';
  opacity: 0;
  transform: scaleX(0.6);
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.people-directory__main-nav a:hover,
.people-directory__main-nav a:focus-visible {
  color: var(--directory-ink);
}

.people-directory__main-nav a:hover::after,
.people-directory__main-nav a:focus-visible::after {
  opacity: 1;
  transform: scaleX(1);
}

.people-directory__hero {
  width: min(1320px, calc(100vw - 64px));
  min-height: 360px;
  margin: 0 auto;
  padding: 88px 0 72px;
  border-bottom: 1px solid var(--directory-line);
}

.people-directory__eyebrow,
.people-card__meta,
.people-directory__filter-group legend,
.people-card__footer > span {
  color: var(--directory-accent-strong);
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: none;
}

.people-directory__eyebrow {
  margin: 0 0 20px;
}

.people-directory__hero-copy {
  display: grid;
  grid-template-columns: minmax(0, 1.24fr) minmax(260px, 0.56fr);
  gap: clamp(40px, 8vw, 150px);
  align-items: end;
}

.people-directory__hero h1 {
  max-width: 760px;
  margin: 0;
  color: var(--directory-ink);
  font-family: 'ZTEAM Home Serif', 'Source Han Serif SC', 'Songti SC', serif;
  font-size: 5rem;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0;
  text-wrap: balance;
}

.people-directory__hero-copy > p {
  max-width: 410px;
  margin: 0 0 7px;
  color: var(--directory-muted);
  font-size: 1rem;
  line-height: 1.65;
  text-wrap: pretty;
}

.people-directory__toolbar-sentinel {
  height: 1px;
  margin-bottom: -1px;
}

.people-directory__toolbar {
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 32px;
  min-height: 106px;
  padding: 24px max(32px, calc((100vw - 1320px) / 2));
  border-bottom: 1px solid var(--directory-line);
  background: var(--directory-page);
  transition: none;
}

.people-directory__toolbar.is-stuck {
  background: rgba(4, 8, 22, 0.96);
  box-shadow: 0 12px 28px rgba(0, 4, 18, 0.28);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.people-directory__search {
  max-width: 720px;
}

.people-directory__search input {
  min-height: 48px;
  padding: 0 14px;
  border: 1px solid var(--directory-line);
  border-radius: 4px;
  background: var(--directory-surface);
  box-shadow: none;
  color: var(--directory-ink);
  font-family: inherit;
  font-size: 0.98rem;
}

.people-directory__search input::placeholder {
  color: var(--directory-muted);
  opacity: 1;
}

.people-directory__search input:hover {
  border-color: rgba(160, 180, 236, 0.46);
}

.people-directory__search input:focus {
  border-color: var(--directory-accent);
  outline: 2px solid var(--directory-focus);
  outline-offset: 3px;
}

.people-directory__stats {
  min-width: 13rem;
  color: var(--directory-muted);
  text-align: right;
}

.people-directory__stats strong {
  color: var(--directory-ink);
  font-size: 0.96rem;
  font-weight: 650;
}

.people-directory__stats span {
  font-size: 0.8rem;
}

.people-directory__content {
  width: min(1320px, calc(100vw - 64px));
  grid-template-columns: minmax(196px, 242px) minmax(0, 1fr);
  gap: clamp(40px, 5vw, 84px);
  margin: 0 auto;
  padding: 48px 0 88px;
}

.people-directory__filters {
  top: 128px;
  padding-right: 0;
  border-right: 0;
}

.people-directory__filter-heading {
  margin-bottom: 20px;
}

.people-directory__filter-heading h2 {
  color: var(--directory-ink);
  font-family: 'ZTEAM Home Serif', 'Source Han Serif SC', 'Songti SC', serif;
  font-size: 2rem;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0;
}

.people-directory__filter-heading button,
.people-directory__empty button {
  min-height: 28px;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--directory-muted-strong);
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 650;
  letter-spacing: 0;
  text-decoration: underline;
  text-decoration-color: rgba(154, 172, 255, 0.48);
  text-decoration-thickness: 1px;
  text-underline-offset: 0.35em;
}

.people-directory__filter-heading button:hover,
.people-directory__filter-heading button:focus-visible,
.people-directory__empty button:hover,
.people-directory__empty button:focus-visible {
  border-color: transparent;
  color: var(--directory-ink);
}

.people-directory__filter-group {
  gap: 8px;
  padding: 20px 0;
  border-top-color: var(--directory-line);
}

.people-directory__filter-group legend {
  margin-bottom: 8px;
}

.people-directory__check {
  gap: 10px;
  color: var(--directory-muted-strong);
  font-size: 0.9rem;
}

.people-directory__check input {
  border-radius: 2px;
  accent-color: var(--directory-accent);
}

.people-directory__check small {
  color: var(--directory-muted);
}

.people-directory__check:hover,
.people-directory__check:has(input:focus-visible) {
  color: var(--directory-ink);
}

.people-directory__grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.people-card {
  grid-template-columns: minmax(132px, 37%) minmax(0, 1fr);
  min-height: 304px;
  overflow: hidden;
  border: 1px solid var(--directory-line);
  border-radius: 4px;
  background: var(--directory-surface);
  box-shadow: none;
  transition:
    border-color 180ms ease,
    background-color 180ms ease,
    transform 180ms ease;
}

.people-card:hover,
.people-card:focus-within {
  border-color: rgba(154, 172, 255, 0.62);
  background: var(--directory-surface-strong);
  transform: translateY(-2px);
}

.people-card__image {
  min-height: 304px;
  background: #14294d;
}

.people-card__image img {
  filter: saturate(0.82) contrast(1.04);
  transition: transform 180ms ease;
}

.people-card:hover .people-card__image img,
.people-card:focus-within .people-card__image img {
  transform: scale(1.025);
}

.people-card__body {
  padding: 22px 20px 18px;
}

.people-card__meta {
  margin: 0 0 12px;
}

.people-card h3 {
  color: var(--directory-ink);
  font-family: 'ZTEAM Home Serif', 'Source Han Serif SC', 'Songti SC', serif;
  font-size: 2rem;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0;
}

.people-card h3 a {
  color: inherit;
}

.people-card h3 a:hover,
.people-card h3 a:focus-visible {
  color: var(--directory-accent-strong);
}

.people-card__body > div > p:not(.people-card__meta) {
  margin-top: 10px;
  color: var(--directory-muted);
  font-size: 0.92rem;
  line-height: 1.48;
}

.people-card__footer {
  gap: 10px;
  margin-top: 28px;
  color: var(--directory-muted);
  font-size: 0.78rem;
}

.people-card__footer ul {
  gap: 6px;
}

.people-card__footer li {
  padding: 5px 8px;
  border-color: rgba(160, 179, 235, 0.18);
  border-radius: 3px;
  background: transparent;
  color: var(--directory-muted-strong);
}

.people-directory__empty {
  min-height: 300px;
  padding: 48px;
  border-color: var(--directory-line);
  border-radius: 4px;
  background: var(--directory-surface);
}

.people-directory__empty h2 {
  color: var(--directory-ink);
  font-family: 'ZTEAM Home Serif', 'Source Han Serif SC', 'Songti SC', serif;
  font-size: 2.6rem;
  font-weight: 600;
  letter-spacing: 0;
}

.people-directory__empty p {
  color: var(--directory-muted);
}

.people-directory__more {
  min-height: 42px;
  margin: 28px auto 0;
  padding: 0 18px;
  border: 1px solid var(--directory-accent);
  border-radius: 4px;
  background: var(--directory-accent);
  box-shadow: none;
  color: #06102a;
  font-family: inherit;
  font-size: 0.9rem;
  font-weight: 700;
  letter-spacing: 0;
}

.people-directory__more:hover,
.people-directory__more:focus-visible {
  border-color: var(--directory-accent-strong);
  background: var(--directory-accent-strong);
  color: #06102a;
}

.people-directory__site-header a:focus-visible,
.people-directory__filter-heading button:focus-visible,
.people-directory__empty button:focus-visible,
.people-directory__more:focus-visible,
.people-card h3 a:focus-visible,
.people-directory__mobile-filters summary:focus-visible {
  outline: 2px solid var(--directory-focus);
  outline-offset: 4px;
}

@media (max-width: 74em) {
  .people-directory__hero h1 {
    font-size: 4rem;
  }

  .people-directory__content {
    grid-template-columns: 1fr;
  }

  .people-directory__filters {
    position: relative;
    top: auto;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }

  .people-directory__filter-heading {
    grid-column: 1 / -1;
    margin: 0;
  }

  .people-directory__filter-group {
    grid-template-columns: 1fr;
    padding: 16px 0;
  }
}

@media (max-width: 46em) {
  .people-directory {
    padding-top: 0;
  }

  .people-directory__hero,
  .people-directory__content {
    width: min(100%, calc(100vw - 40px));
  }

  .people-directory__hero {
    min-height: 0;
    padding: 48px 0 44px;
  }

  .people-directory__eyebrow {
    margin-bottom: 16px;
  }

  .people-directory__hero-copy {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .people-directory__hero h1 {
    max-width: 370px;
    font-size: 2.9rem;
    line-height: 1.04;
  }

  .people-directory__hero-copy > p {
    max-width: 34rem;
    margin: 0;
    font-size: 0.96rem;
    line-height: 1.62;
  }

  .people-directory__toolbar {
    gap: 14px;
    min-height: 0;
    padding: 20px;
    border-bottom-color: var(--directory-line);
    background: var(--directory-page);
  }

  .people-directory__toolbar.is-stuck {
    background: var(--directory-page);
    box-shadow: none;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }

  .people-directory__stats {
    text-align: left;
  }

  .people-directory__mobile-filters {
    width: min(100%, calc(100vw - 40px));
    margin: 0 auto;
    border: 1px solid var(--directory-line);
    border-radius: 4px;
    background: var(--directory-surface);
  }

  .people-directory__mobile-filters summary {
    min-height: 56px;
    padding: 0 14px;
  }

  .people-directory__mobile-filters summary span {
    color: var(--directory-ink);
    font-size: 0.94rem;
    font-weight: 650;
  }

  .people-directory__mobile-filters summary small {
    color: var(--directory-muted);
  }

  .people-directory__mobile-filter-body {
    border-top-color: var(--directory-line);
  }

  .people-directory__mobile-filters .people-directory__filter-group {
    border-top-color: var(--directory-line);
  }

  .people-directory__content {
    padding: 28px 0 64px;
  }

  .people-directory__grid {
    gap: 16px;
  }

  .people-card {
    grid-template-columns: 1fr;
    min-height: 0;
  }

  .people-card__image {
    aspect-ratio: 4 / 3;
    min-height: 0;
  }

  .people-card__body {
    min-height: 198px;
    padding: 20px;
  }

  .people-card h3 {
    font-size: 2.1rem;
  }

  .people-card__footer {
    margin-top: 24px;
  }

  .people-directory__empty {
    padding: 32px 22px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .people-card,
  .people-card__image img,
  .people-directory__main-nav a::after {
    transition: none;
  }
}

/* Adaptation: preserve comfortable targets when the directory is used by touch. */
.people-directory__main-nav a,
.people-directory__filter-heading button,
.people-directory__empty button,
.people-directory__more {
  min-height: 44px;
}

.people-directory__main-nav a {
  text-wrap: pretty;
}

@media (max-width: 46em) {
  .people-directory__main-nav {
    gap: 4px 8px;
  }

  .people-directory__main-nav a {
    padding-inline: 10px;
  }
}
</style>
