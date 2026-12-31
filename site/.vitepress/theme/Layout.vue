<script setup lang="ts">
import DefaultTheme from 'vitepress/theme';
import { useData } from 'vitepress';
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import HeroTerminal from './HeroTerminal.vue';
import HomeShowcase from './HomeShowcase.vue';

const { Layout } = DefaultTheme;
const { isDark, lang } = useData();

interface AskSlotInstance {
  setLocale?: (locale: string | undefined) => void;
  setTheme?: (theme: 'light' | 'dark' | 'auto') => void;
  destroy?: () => void;
}

interface AskSlotGlobal {
  mount: (
    target: Element,
    options: {
      baseUrl: string;
      app: string;
      widgetKey?: string;
      mode?: 'float' | 'inline';
      position?: 'bottom-right' | 'bottom-left';
      locale?: string;
      theme?: 'light' | 'dark' | 'auto';
    },
  ) => AskSlotInstance;
}

const baseUrl = (import.meta.env.VITE_ASKSLOT_BASE_URL ?? '').trim().replace(/\/+$/, '');
const appSlug = (import.meta.env.VITE_ASKSLOT_APP ?? '').trim();
const widgetKey = (import.meta.env.VITE_ASKSLOT_WIDGET_KEY ?? '').trim();

const hostRef = ref<HTMLDivElement | null>(null);
let widgetInstance: AskSlotInstance | null = null;

function mapLocale(vpLang: string): string {
  return vpLang.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

function loadAskslotWidget(url: string): Promise<AskSlotGlobal | null> {
  const win = window as unknown as { AskSlotWidget?: AskSlotGlobal };
  if (win.AskSlotWidget) return Promise.resolve(win.AskSlotWidget);
  const existing = document.querySelector<HTMLScriptElement>('script[data-askslot-docs-loader="true"]');
  if (existing) {
    return new Promise((resolve) => {
      existing.addEventListener('load', () => resolve(win.AskSlotWidget ?? null), { once: true });
      existing.addEventListener('error', () => resolve(null), { once: true });
    });
  }
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = `${url}/widget/askslot-widget.js`;
    script.async = true;
    script.dataset.askslotDocsLoader = 'true';
    script.onload = () => resolve(win.AskSlotWidget ?? null);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
}

onMounted(async () => {
  if (!baseUrl || !appSlug || !hostRef.value) return;
  const sdk = await loadAskslotWidget(baseUrl);
  if (!sdk || !hostRef.value) return;
  widgetInstance = sdk.mount(hostRef.value, {
    baseUrl,
    app: appSlug,
    ...(widgetKey ? { widgetKey } : {}),
    mode: 'float',
    position: 'bottom-right',
    locale: mapLocale(lang.value),
    theme: isDark.value ? 'dark' : 'light',
  });
});

watch(lang, (nextLang) => {
  widgetInstance?.setLocale?.(mapLocale(nextLang));
});

watch(isDark, (dark) => {
  widgetInstance?.setTheme?.(dark ? 'dark' : 'light');
});

onBeforeUnmount(() => {
  widgetInstance?.destroy?.();
  widgetInstance = null;
});
</script>

<template>
  <Layout>
    <template #home-hero-image>
      <HeroTerminal />
    </template>
    <template #home-features-after>
      <HomeShowcase />
    </template>
  </Layout>
  <div v-if="baseUrl && appSlug" ref="hostRef" data-askslot-docs-host="" />
</template>
