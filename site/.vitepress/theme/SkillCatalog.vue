<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue';

interface SkillEntry {
  name: string;
  description: string;
  container: string;
  source: string;
  flavors?: string;
}

const props = defineProps<{ locale?: string }>();
const isZh = computed(() => props.locale?.startsWith('zh') ?? false);

const skills = ref<SkillEntry[]>([]);
const query = ref('');
const selectedContainer = ref('all');
const loading = ref(true);

const containers = computed(() => {
  const set = new Set(skills.value.map((s) => s.container));
  return ['all', ...Array.from(set).sort()];
});

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  return skills.value.filter((item) => {
    if (selectedContainer.value !== 'all' && item.container !== selectedContainer.value) {
      return false;
    }
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.container.toLowerCase().includes(q)
    );
  });
});

onMounted(async () => {
  try {
    const res = await fetch('/skills.json');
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
    <div class="skill-controls">
      <input
        v-model="query"
        type="search"
        class="skill-search"
        :placeholder="isZh ? '搜索 Skill 名称、描述或容器…' : 'Search skill name, description, or container…'"
      />
      <select v-model="selectedContainer" class="skill-select">
        <option v-for="c in containers" :key="c" :value="c">
          {{ c === 'all' ? (isZh ? '全部分组' : 'All containers') : c }}
        </option>
      </select>
    </div>

    <p v-if="loading">{{ isZh ? '正在加载 Skill 目录…' : 'Loading skill catalog…' }}</p>
    <p v-else class="skill-count">
      {{ isZh ? `共匹配 ${filtered.length} / ${skills.length} 个 Skill` : `Showing ${filtered.length} of ${skills.length} skills` }}
    </p>

    <div class="skill-grid">
      <div v-for="skill in filtered" :key="skill.name" :id="skill.name" class="skill-card">
        <div class="skill-head">
          <strong>{{ skill.name }}</strong>
          <span class="skill-badge">{{ skill.container }}</span>
        </div>
        <p class="skill-desc">{{ skill.description }}</p>
        <a
          class="skill-link"
          :href="`https://github.com/owenyuan-dev/agent-harness/blob/main/${skill.source}`"
          target="_blank"
          rel="noreferrer"
        >
          {{ skill.source }}
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.skill-controls {
  display: flex;
  gap: 12px;
  margin: 16px 0;
  flex-wrap: wrap;
}
.skill-search,
.skill-select {
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 14px;
}
.skill-search {
  flex: 1;
  min-width: 220px;
}
.skill-count {
  font-size: 13px;
  color: var(--vp-c-text-2);
  margin-bottom: 12px;
}
.skill-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 14px;
}
.skill-card {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  padding: 14px;
  background: var(--vp-c-bg-soft);
}
.skill-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.skill-badge {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}
.skill-desc {
  font-size: 13px;
  line-height: 1.5;
  color: var(--vp-c-text-2);
  margin: 0 0 10px;
}
.skill-link {
  font-size: 12px;
  word-break: break-all;
}
</style>
