/**
 * cli.mjs — 零依赖严格参数解析
 *
 * 支持布尔 flag、`--key=value` 与 `--key value` 两种取值形式、短别名和 `--` 位置分隔。
 * 未知参数会进入 unknown，由调用方决定退出码与提示。
 */
export function parseCli(argv, spec = {}) {
  const booleanSet = new Set(spec.boolean || []);
  const valueSet = new Set(spec.value || []);
  const aliases = spec.aliases || {};
  const flags = new Set();
  const values = new Map();
  const positional = [];
  const unknown = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--') {
      positional.push(...argv.slice(i + 1));
      break;
    }
    if (!arg.startsWith('-')) {
      positional.push(arg);
      continue;
    }

    const eq = arg.indexOf('=');
    const rawKey = eq === -1 ? arg : arg.slice(0, eq);
    const inline = eq === -1 ? undefined : arg.slice(eq + 1);
    const key = aliases[rawKey] || rawKey;

    if (booleanSet.has(key)) {
      if (inline !== undefined) unknown.push(arg);
      else flags.add(key);
      continue;
    }

    if (valueSet.has(key)) {
      const next = i + 1 < argv.length ? argv[i + 1] : undefined;
      const val = inline !== undefined ? inline : next;
      if (val === undefined || (inline === undefined && val.startsWith('-'))) {
        unknown.push(arg);
        continue;
      }
      if (inline === undefined) i++;
      values.set(key, val);
      continue;
    }

    unknown.push(arg);
  }

  return { flags, values, positional, unknown };
}
