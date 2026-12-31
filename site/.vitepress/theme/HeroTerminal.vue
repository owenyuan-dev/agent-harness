<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';

const { lang } = useData();
const isZh = computed(() => lang.value.toLowerCase().startsWith('zh'));

const command = `node init-template.mjs . \\
  --preset=fullstack-react-node \\
  --profile=standard --tools=claude,codex`;

const statusLines = computed(() =>
  isZh.value
    ? [
        '28 个一级平铺 AAIF Skill 已装配',
        '13 个编码 Agent 适配器可用',
        '确定性硬门禁已接线（4 阶段 / 3 阶段）',
        '项目事实骨架已生成',
      ]
    : [
        '28 flat AAIF skills installed',
        '13 coding-agent adapters available',
        'hard gates armed (4-stage / 3-stage)',
        'project facts scaffolded',
      ],
);

const nextLine = computed(() =>
  isZh.value
    ? '→ 下一步：填写 .agents/project/ 并移除 .agents/.scaffold'
    : '→ next: fill .agents/project/ and remove .agents/.scaffold',
);
</script>

<template>
  <div
    class="hero-terminal"
    role="img"
    :aria-label="isZh ? 'Agent Harness 初始化终端示意' : 'Agent Harness setup terminal preview'"
  >
    <div class="terminal-bar">
      <span class="terminal-dots" aria-hidden="true"><i /><i /><i /></span>
      <span class="terminal-title">~/your-app</span>
    </div>
    <div class="terminal-body">
      <pre class="terminal-command"><span class="prompt">$</span> {{ command }}</pre>
      <div class="terminal-status">
        <p v-for="line in statusLines" :key="line"><span class="check">✓</span> {{ line }}</p>
      </div>
      <p class="terminal-next">{{ nextLine }}</p>
    </div>
  </div>
</template>

<style scoped>
.hero-terminal {
  width: min(100%, 430px);
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 16px;
  background: #0b1220;
  box-shadow:
    0 28px 70px rgba(15, 23, 42, 0.28),
    0 0 0 1px rgba(255, 255, 255, 0.04) inset;
  color: #cbd5e1;
  font-family: var(--vp-font-family-mono);
  text-align: left;
}

.terminal-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.14);
  background: rgba(15, 23, 42, 0.86);
}

.terminal-dots {
  display: flex;
  gap: 6px;
}

.terminal-dots i {
  display: block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f87171;
}

.terminal-dots i:nth-child(2) {
  background: #fbbf24;
}

.terminal-dots i:nth-child(3) {
  background: #34d399;
}

.terminal-title {
  margin-left: 2px;
  color: #64748b;
  font-size: 12px;
}

.terminal-body {
  padding: 16px 18px 18px;
  font-size: 12.5px;
  line-height: 1.65;
}

.terminal-command {
  margin: 0;
  color: #e2e8f0;
  font-family: inherit;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.prompt {
  margin-right: 6px;
  color: #38bdf8;
}

.terminal-status {
  display: grid;
  gap: 5px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px dashed rgba(148, 163, 184, 0.2);
}

.terminal-status p {
  display: flex;
  gap: 8px;
  margin: 0;
  color: #cbd5e1;
}

.check {
  color: #34d399;
  font-weight: 700;
}

.terminal-next {
  margin: 14px 0 0;
  color: #7dd3fc;
}

@media (max-width: 639px) {
  .hero-terminal {
    width: 300px;
  }

  .terminal-body {
    padding: 12px;
    font-size: 11px;
  }
}
</style>
