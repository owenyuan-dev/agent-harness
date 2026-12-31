<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { withBase } from 'vitepress';

interface SkillEntry {
  name: string;
  description: string;
  descriptionEn?: string;
  container: string;
  kind: string;
  source: string;
  flavors?: string;
}

const props = defineProps<{ locale?: string }>();
const isZh = computed(() => props.locale?.startsWith('zh') ?? false);

const GITHUB_BLOB_BASE = 'https://github.com/owenyuan-dev/agent-harness/blob/main/';
const KIND_ORDER = ['core', 'flavor', 'enhancement', 'plugin'] as const;

const skills = ref<SkillEntry[]>([]);
const query = ref('');
const selectedKind = ref('all');
const selectedContainer = ref('all');
const loading = ref(true);

const kindLabels = computed<Record<string, string>>(() => ({
  all: isZh.value ? '全部' : 'All',
  core: isZh.value ? '核心工作流' : 'Core',
  flavor: isZh.value ? '技术栈' : 'Flavor',
  enhancement: isZh.value ? '增强包' : 'Enhancement',
  plugin: isZh.value ? '插件' : 'Plugin',
}));

const kindOptions = computed(() => {
  const present = new Set(skills.value.map((skill) => skill.kind));
  return ['all', ...KIND_ORDER.filter((kind) => present.has(kind))];
});

const kindCounts = computed<Record<string, number>>(() => {
  const counts: Record<string, number> = { all: skills.value.length };
  for (const skill of skills.value) {
    counts[skill.kind] = (counts[skill.kind] || 0) + 1;
  }
  return counts;
});

const containers = computed(() => {
  const pool =
    selectedKind.value === 'all'
      ? skills.value
      : skills.value.filter((skill) => skill.kind === selectedKind.value);
  return ['all', ...Array.from(new Set(pool.map((skill) => skill.container))).sort()];
});

watch(selectedKind, () => {
  if (!containers.value.includes(selectedContainer.value)) {
    selectedContainer.value = 'all';
  }
});

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return skills.value.filter((skill) => {
    if (selectedKind.value !== 'all' && skill.kind !== selectedKind.value) return false;
    if (selectedContainer.value !== 'all' && skill.container !== selectedContainer.value) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      skill.name,
      skill.description,
      skill.descriptionEn || '',
      skill.container,
      skill.kind,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
});

const hasFilters = computed(
  () =>
    query.value.trim().length > 0 ||
    selectedKind.value !== 'all' ||
    selectedContainer.value !== 'all',
);

const resultSummary = computed(() =>
  isZh.value
    ? `共匹配 ${filtered.value.length} / ${skills.value.length} 个 Skill`
    : `Showing ${filtered.value.length} of ${skills.value.length} skills`,
);

function localizedDescription(skill: SkillEntry): string {
  return isZh.value ? skill.description : skill.descriptionEn || skill.description;
}

function kindLabel(kind: string): string {
  return kindLabels.value[kind] || kind;
}

function flavorLabel(skill: SkillEntry): string {
  if (!skill.flavors || skill.flavors === 'all') {
    return isZh.value ? '通用' : 'Universal';
  }
  return skill.flavors;
}

function shortSource(source: string): string {
  return source.replace(/\/SKILL\.md$/, '');
}

function sourceUrl(source: string): string {
  return `${GITHUB_BLOB_BASE}${source}`;
}

function resetFilters() {
  query.value = '';
  selectedKind.value = 'all';
  selectedContainer.value = 'all';
}

onMounted(async () => {
  try {
    const res = await fetch(withBase('/skills.json'));
    if (res.ok) {
      const data = await res.json();
      skills.value = Array.isArray(data) ? data : (data.skills ?? []);
    }
  } finally {
    loading.value = false;
    await nextTick();
    if (typeof window !== 'undefined' && window.location.hash) {
      const targetId = decodeURIComponent(window.location.hash.slice(1));
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
});
</script>

<template>
  <div class="skill-catalog">
    <div class="skill-toolbar">
      <label class="skill-search-wrap">
        <span class="sr-only">{{ isZh ? '搜索 Skill' : 'Search skills' }}</span>
        <svg
          class="skill-search-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          v-model="query"
          type="search"
          class="skill-search"
          :placeholder="
            isZh
              ? '搜索 Skill 名称、描述或容器…'
              : 'Search skill name, description, or container…'
          "
        />
        <button
          v-if="query"
          type="button"
          class="skill-clear"
          :aria-label="isZh ? '清空搜索' : 'Clear search'"
          @click="query = ''"
        >
          ×
        </button>
      </label>

      <label class="skill-select-wrap">
        <span class="sr-only">{{ isZh ? '按分组筛选' : 'Filter by container' }}</span>
        <select v-model="selectedContainer" class="skill-select">
          <option v-for="container in containers" :key="container" :value="container">
            {{
              container === 'all'
                ? isZh
                  ? '全部分组'
                  : 'All containers'
                : container
            }}
          </option>
        </select>
      </label>
    </div>

    <div
      class="skill-kind-tabs"
      role="group"
      :aria-label="isZh ? '按类型筛选' : 'Filter by type'"
    >
      <button
        v-for="kind in kindOptions"
        :key="kind"
        type="button"
        class="skill-kind-tab"
        :class="{ active: selectedKind === kind }"
        :aria-pressed="selectedKind === kind"
        @click="selectedKind = kind"
      >
        {{ kindLabel(kind) }}
        <span class="kind-count">{{ kindCounts[kind] || 0 }}</span>
      </button>
    </div>

    <div class="skill-meta">
      <p class="skill-count" aria-live="polite">{{ resultSummary }}</p>
      <button v-if="hasFilters" type="button" class="skill-reset" @click="resetFilters">
        {{ isZh ? '重置筛选' : 'Reset filters' }}
      </button>
    </div>

    <div v-if="loading" class="skill-state">
      <span class="skill-spinner" aria-hidden="true" />
      {{ isZh ? '正在加载 Skill 目录…' : 'Loading skill catalog…' }}
    </div>

    <div v-else-if="filtered.length === 0" class="skill-state skill-empty">
      <strong>{{ isZh ? '没有匹配的 Skill' : 'No matching skills' }}</strong>
      <p>
        {{
          isZh
            ? '试试更短的关键词，或重置筛选条件。'
            : 'Try a shorter query or reset the filters.'
        }}
      </p>
      <button type="button" class="skill-reset" @click="resetFilters">
        {{ isZh ? '重置筛选' : 'Reset filters' }}
      </button>
    </div>

    <div v-else class="skill-grid">
      <article v-for="skill in filtered" :id="skill.name" :key="skill.name" class="skill-card">
        <header class="skill-head">
          <div class="skill-title-row">
            <h3 class="skill-name">{{ skill.name }}</h3>
            <span class="skill-kind" :class="`skill-kind--${skill.kind}`">
              {{ kindLabel(skill.kind) }}
            </span>
          </div>
          <p class="skill-container">{{ skill.container }}</p>
        </header>

        <p class="skill-desc" :title="localizedDescription(skill)">
          {{ localizedDescription(skill) }}
        </p>

        <footer class="skill-foot">
          <span class="skill-flavors" :title="flavorLabel(skill)">{{ flavorLabel(skill) }}</span>
          <a
            class="skill-link"
            :href="sourceUrl(skill.source)"
            target="_blank"
            rel="noreferrer"
            :title="skill.source"
          >
            <span class="skill-source">{{ shortSource(skill.source) }}</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M14 4h6v6" />
              <path d="M20 4 10 14" />
              <path d="M20 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4" />
            </svg>
          </a>
        </footer>
      </article>
    </div>
  </div>
</template>

<style scoped>
.skill-catalog {
  margin-top: 20px;
}

.sr-only {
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

.skill-toolbar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.skill-search-wrap {
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 240px;
}

.skill-search-icon {
  position: absolute;
  left: 12px;
  width: 16px;
  height: 16px;
  color: var(--vp-c-text-3);
  pointer-events: none;
}

.skill-search {
  width: 100%;
  height: 42px;
  padding: 0 38px 0 36px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.skill-search:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 3px var(--vp-c-brand-soft);
}

.skill-search::-webkit-search-cancel-button {
  display: none;
}

.skill-clear {
  position: absolute;
  right: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 50%;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
}

.skill-clear:hover {
  color: var(--vp-c-brand-1);
}

.skill-select-wrap {
  position: relative;
  min-width: 200px;
}

.skill-select-wrap::after {
  position: absolute;
  top: 50%;
  right: 12px;
  color: var(--vp-c-text-3);
  font-size: 12px;
  content: '▾';
  pointer-events: none;
  transform: translateY(-50%);
}

.skill-select {
  width: 100%;
  height: 42px;
  padding: 0 34px 0 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 14px;
  appearance: none;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.skill-select:focus {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 0 0 3px var(--vp-c-brand-soft);
}

.skill-kind-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}

.skill-kind-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s;
}

.skill-kind-tab:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.skill-kind-tab.active {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}

.kind-count {
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font-size: 11px;
  line-height: 1.5;
}

.skill-kind-tab.active .kind-count {
  background: var(--vp-c-bg);
  color: var(--vp-c-brand-1);
}

.skill-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 16px 0 12px;
}

.skill-count {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.skill-reset {
  padding: 4px 0;
  border: 0;
  background: transparent;
  color: var(--vp-c-brand-1);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.skill-reset:hover {
  text-decoration: underline;
}

.skill-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 220px;
  padding: 24px;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 16px;
  color: var(--vp-c-text-2);
  text-align: center;
}

.skill-empty strong {
  color: var(--vp-c-text-1);
  font-size: 15px;
}

.skill-empty p {
  margin: 0;
  font-size: 13px;
}

.skill-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid var(--vp-c-divider);
  border-top-color: var(--vp-c-brand-1);
  border-radius: 50%;
  animation: skill-spin 0.8s linear infinite;
}

@keyframes skill-spin {
  to {
    transform: rotate(360deg);
  }
}

.skill-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 14px;
  min-width: 0;
}

.skill-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: linear-gradient(180deg, var(--vp-c-bg-elv), var(--vp-c-bg-soft));
  scroll-margin-top: 96px;
  transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
}

.skill-card:hover {
  border-color: var(--vp-c-brand-1);
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 55%, var(--vp-c-divider));
  box-shadow: 0 14px 34px rgba(15, 23, 42, 0.1);
  transform: translateY(-2px);
}

.skill-head {
  margin-bottom: 10px;
}

.skill-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
}

.skill-name {
  margin: 0;
  color: var(--vp-c-text-1);
  font-family: var(--vp-font-family-mono);
  font-size: 14px;
  font-weight: 700;
  line-height: 1.45;
  word-break: break-word;
}

.skill-kind {
  flex-shrink: 0;
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;
}

.skill-kind--flavor {
  background: rgba(14, 165, 233, 0.12);
  color: #0284c7;
}

.skill-kind--plugin {
  background: rgba(245, 158, 11, 0.14);
  color: #b45309;
}

.skill-kind--enhancement {
  background: rgba(168, 85, 247, 0.12);
  color: #7e22ce;
}

.dark .skill-kind--flavor {
  color: #7dd3fc;
}

.dark .skill-kind--plugin {
  color: #fcd34d;
}

.dark .skill-kind--enhancement {
  color: #d8b4fe;
}

.skill-container {
  margin: 4px 0 0;
  color: var(--vp-c-text-3);
  font-size: 12px;
}

.skill-desc {
  display: -webkit-box;
  flex: 1;
  min-width: 0;
  margin: 0 0 14px;
  overflow: hidden;
  overflow-wrap: anywhere;
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.65;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 5;
}

.skill-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
  padding-top: 12px;
  border-top: 1px solid var(--vp-c-divider);
}

.skill-flavors {
  min-width: 0;
  overflow: hidden;
  color: var(--vp-c-text-3);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.skill-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  min-width: 0;
  max-width: 58%;
  color: var(--vp-c-brand-1);
  font-size: 11.5px;
  text-decoration: none;
}

.skill-link:hover {
  text-decoration: underline;
}

.skill-source {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.skill-link svg {
  flex-shrink: 0;
  width: 12px;
  height: 12px;
}

@media (max-width: 639px) {
  .skill-toolbar {
    flex-direction: column;
  }

  .skill-select-wrap {
    width: 100%;
  }

  .skill-grid {
    grid-template-columns: 1fr;
  }
}
</style>
