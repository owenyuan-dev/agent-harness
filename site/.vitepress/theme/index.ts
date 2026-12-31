import DefaultTheme from 'vitepress/theme';
import Layout from './Layout.vue';
import SkillCatalog from './SkillCatalog.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }: { app: { component: (name: string, comp: unknown) => void } }) {
    app.component('SkillCatalog', SkillCatalog);
  },
};
