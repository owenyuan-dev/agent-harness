# enhancements/ — 可选增强层

> 在 shared + flavor 之上，按需叠加的重型能力包。**单项目建议不装**，命中「适用」时才启用。
> 增强包源自源项目的重度场景 skill，已去项目特定化，保留方法论骨架 + 占位。

## 可一键安装

| 包 | 适用 | 不适用 |
|----|------|--------|
| [multi-project-config](./multi-project-config/) | 单仓库多品牌 / 多租户 / 多项目构建 | 单项目（徒增复杂度） |

```bash
node init-template.mjs /path/to/project --enhancement=multi-project-config --yes
```

## 历史参考（已归档）

`schema-rendering`、`theme-color-system`、`monitoring` 三包源项目特性强、通用化难度高，已移出 init，归档到 `docs/archive/enhancements/`，仅作方法论参考，不再随模板分发安装。
