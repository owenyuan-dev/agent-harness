<script setup lang="ts">
import { computed, ref } from 'vue';
import { useData } from 'vitepress';

const { lang } = useData();
const isZh = computed(() => lang.value.toLowerCase().startsWith('zh'));
const copied = ref(false);

const promptText = computed(() =>
  isZh.value
    ? '读取 AI-SETUP.zh-CN.md，在当前仓库接入 agent-harness。使用 preset auto、profile minimal、tools claude,codex。执行一键安装、验证生成结果、填写项目事实并汇报。不要让我手动执行命令。'
    : 'Read AI-SETUP.md and set up agent-harness in this repository. Use preset auto, profile minimal, and tools claude,codex. Run one-click setup, verify the generated project, fill the project facts, and report the result. Do not ask me to run commands.',
);

const steps = computed(() =>
  isZh.value
    ? [
        {
          title: '一段提示词交给 AI',
          body: 'Agent 自动识别技术栈、选择最小够用 profile，并确认需要派生的工具入口。',
        },
        {
          title: '装配可验证的 Harness',
          body: '生成精简 AGENTS.md、一级平铺 Skill、项目事实、适配器与确定性 Hooks。',
        },
        {
          title: '用证据完成交付',
          body: '运行 doctor、check、verify，修复问题后再输出风险、测试与人工复核重点。',
        },
      ]
    : [
        {
          title: 'Give your agent one prompt',
          body: 'It detects the stack, picks the smallest fitting profile, and confirms the tool adapters to derive.',
        },
        {
          title: 'Assemble a verifiable harness',
          body: 'Generate a compact AGENTS.md, flat skills, project facts, adapters, and deterministic hooks.',
        },
        {
          title: 'Finish with evidence',
          body: 'Run doctor, check, and verify; report risks, tests, and human review focus only after the fixes.',
        },
      ],
);

const metrics = computed(() =>
  isZh.value
    ? [
        { value: '28', label: '一级平铺 Skill' },
        { value: '13', label: 'Agent 适配器' },
        { value: '4+3', label: '阶段 Hooks' },
        { value: '0', label: '运行时依赖' },
      ]
    : [
        { value: '28', label: 'Flat AAIF skills' },
        { value: '13', label: 'Agent adapters' },
        { value: '4+3', label: 'Hook stages' },
        { value: '0', label: 'Runtime deps' },
      ],
);

const copyLabel = computed(() => {
  if (copied.value) return isZh.value ? '已复制' : 'Copied';
  return isZh.value ? '复制提示词' : 'Copy prompt';
});

async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(promptText.value);
    copied.value = true;
    window.setTimeout(() => {
      copied.value = false;
    }, 1800);
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <section class="home-showcase" aria-labelledby="home-showcase-title">
    <div class="showcase-inner">
      <header class="showcase-head">
        <p class="eyebrow">AI-FIRST SETUP</p>
        <h2 id="home-showcase-title">
          {{ isZh ? '把安装交给 AI，把验证留给证据' : 'Let your agent install it. Keep the evidence.' }}
        </h2>
        <p class="showcase-lead">
          {{
            isZh
              ? '不再维护一份容易过期的命令清单：把目标、profile 与工具清单交给 Agent，由它完成装配、验证与项目事实填写。'
              : 'No stale command checklist to maintain: hand your target, profile, and tool list to an agent and let it assemble, verify, and document the repository.'
          }}
        </p>
      </header>

      <div class="showcase-steps">
        <article v-for="(step, index) in steps" :key="step.title" class="showcase-step">
          <span class="step-index">0{{ index + 1 }}</span>
          <h3>{{ step.title }}</h3>
          <p>{{ step.body }}</p>
        </article>
      </div>

      <div class="prompt-card">
        <div class="prompt-card-head">
          <span>{{ isZh ? '可复制的启动提示词' : 'Copy-ready starter prompt' }}</span>
          <button type="button" class="prompt-copy" @click="copyPrompt">{{ copyLabel }}</button>
        </div>
        <pre><code>{{ promptText }}</code></pre>
      </div>

      <div class="showcase-metrics">
        <div v-for="metric in metrics" :key="metric.label" class="metric">
          <strong>{{ metric.value }}</strong>
          <span>{{ metric.label }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.home-showcase {
  padding: 56px 24px 8px;
}

.showcase-inner {
  max-width: 1152px;
  margin: 0 auto;
  padding: 40px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 24px;
  background:
    radial-gradient(circle at 100% 0%, var(--vp-c-brand-soft), transparent 38%),
    linear-gradient(180deg, var(--vp-c-bg-elv), var(--vp-c-bg-soft));
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.06);
}

.showcase-head {
  max-width: 720px;
}

.eyebrow {
  margin: 0 0 10px;
  color: var(--vp-c-brand-1);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.showcase-head h2 {
  margin: 0;
  border: 0;
  padding: 0;
  font-size: clamp(24px, 3vw, 34px);
  line-height: 1.2;
  letter-spacing: -0.03em;
}

.showcase-lead {
  margin: 14px 0 0;
  color: var(--vp-c-text-2);
  font-size: 15px;
  line-height: 1.75;
}

.showcase-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 28px;
}

.showcase-step {
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg);
  background: color-mix(in srgb, var(--vp-c-bg) 74%, transparent);
}

.step-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-size: 12px;
  font-weight: 700;
}

.showcase-step h3 {
  margin: 14px 0 8px;
  font-size: 16px;
  line-height: 1.4;
}

.showcase-step p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 13.5px;
  line-height: 1.7;
}

.prompt-card {
  margin-top: 18px;
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 16px;
  background: #0b1220;
  color: #cbd5e1;
}

.prompt-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.14);
  color: #94a3b8;
  font-size: 12px;
  font-weight: 600;
}

.prompt-copy {
  padding: 6px 10px;
  border: 1px solid rgba(125, 211, 252, 0.35);
  border-radius: 8px;
  background: rgba(14, 165, 233, 0.12);
  color: #7dd3fc;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.prompt-copy:hover {
  border-color: rgba(125, 211, 252, 0.7);
  background: rgba(14, 165, 233, 0.2);
}

.prompt-card pre {
  margin: 0;
  padding: 16px 18px 18px;
  overflow-x: auto;
  font-family: var(--vp-font-family-mono);
  font-size: 12.5px;
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.prompt-card code {
  padding: 0;
  background: transparent;
  color: inherit;
  font-size: inherit;
}

.showcase-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-top: 22px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg);
  background: color-mix(in srgb, var(--vp-c-bg) 60%, transparent);
}

.metric {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 18px 20px;
  border-right: 1px solid var(--vp-c-divider);
}

.metric:last-child {
  border-right: 0;
}

.metric strong {
  color: var(--vp-c-brand-1);
  font-size: 24px;
  line-height: 1.1;
  letter-spacing: -0.03em;
}

.metric span {
  color: var(--vp-c-text-2);
  font-size: 12.5px;
}

@media (max-width: 767px) {
  .home-showcase {
    padding: 40px 16px 0;
  }

  .showcase-inner {
    padding: 24px 18px;
    border-radius: 18px;
  }

  .showcase-steps {
    grid-template-columns: 1fr;
  }

  .showcase-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .metric:nth-child(2) {
    border-right: 0;
  }

  .metric:nth-child(-n + 2) {
    border-bottom: 1px solid var(--vp-c-divider);
  }
}
</style>
