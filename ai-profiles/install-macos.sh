#!/usr/bin/env bash
# 在 macOS 上搭好 codex / dsh / zcode 的统一 provider 配置（与 Linux 主机一致）。
# 用法：bash install-macos.sh
set -euo pipefail

PKG_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$HOME/.config/ai-profiles"
CODEX_DIR="${CODEX_HOME:-$HOME/.codex}"
# ~/.zshenv 固定 source "$HOME/.codex/env.sh"，因此密钥软链接始终放在 $HOME/.codex
ENV_DIR="$HOME/.codex"
STAMP="$(date +%Y%m%d-%H%M%S)"

echo "==> 1/5 安装统一配置目录：$ROOT"
mkdir -p "$ROOT" "$CODEX_DIR" "$ENV_DIR"
cp "$PKG_DIR/providers.json" "$ROOT/providers.json"
cp "$PKG_DIR/mcp.json" "$ROOT/mcp.json"
cp "$PKG_DIR/AGENTS.md" "$ROOT/AGENTS.md"
cp "$PKG_DIR/sync.py" "$ROOT/sync.py"
if [ -f "$PKG_DIR/global-skills.json" ]; then
  cp "$PKG_DIR/global-skills.json" "$ROOT/global-skills.json"
fi
chmod +x "$ROOT/sync.py"
if [ ! -f "$ROOT/keys.env" ]; then
  cp "$PKG_DIR/keys.env.example" "$ROOT/keys.env"
  echo "    [todo] 已从模板生成 $ROOT/keys.env —— 需要填入真实 Key"
else
  echo "    [keep] 已存在 $ROOT/keys.env"
fi
chmod 600 "$ROOT/keys.env"

echo "==> 2/5 密钥文件软链接（codex / dsh 共用同一份）"
if [ -e "$ENV_DIR/env.sh" ] && [ ! -L "$ENV_DIR/env.sh" ]; then
  mv "$ENV_DIR/env.sh" "$ENV_DIR/env.sh.bak-$STAMP"
fi
ln -sfn "$ROOT/keys.env" "$ENV_DIR/env.sh"
if [ -d "$HOME/.dsh" ]; then
  if [ -e "$HOME/.dsh/.env" ] && [ ! -L "$HOME/.dsh/.env" ]; then
    mv "$HOME/.dsh/.env" "$HOME/.dsh/.env.bak-$STAMP"
  fi
  ln -sfn "$ROOT/keys.env" "$HOME/.dsh/.env"
else
  echo "    [skip] 未发现 ~/.dsh —— 装好 dsh 后重跑本脚本即可"
fi

echo "==> 3/5 shell 加载与别名"
touch "$HOME/.zshenv" "$HOME/.zshrc"
if ! grep -q 'codex/env.sh' "$HOME/.zshenv"; then
  cat >> "$HOME/.zshenv" <<'EOF'

# API keys 单一来源（~/.codex/env.sh 是指向 ~/.config/ai-profiles/keys.env 的软链接）
[ -f "$HOME/.codex/env.sh" ] && source "$HOME/.codex/env.sh"
EOF
fi
if ! grep -qF 'ai-profiles/aliases.zsh' "$HOME/.zshrc"; then
  awk '!/^alias (codex-|claude-|ai-sync=)/' "$HOME/.zshrc" > "$HOME/.zshrc.ai-profiles-tmp"
  cat >> "$HOME/.zshrc.ai-profiles-tmp" <<'EOF'

# codex / claude 的 provider 别名由 ~/.config/ai-profiles/aliases.zsh 统一生成
[ -f "$HOME/.config/ai-profiles/aliases.zsh" ] && source "$HOME/.config/ai-profiles/aliases.zsh"
EOF
  mv "$HOME/.zshrc.ai-profiles-tmp" "$HOME/.zshrc"
  echo "    [zshrc] 已接管别名（source aliases.zsh）"
fi

echo "==> 4/5 codex 模型元数据（内置模型目录 + DeepSeek 条目）"
python3 - "$PKG_DIR/model-catalog.json" "$CODEX_DIR/model-catalog.json" <<'PY'
import json, os, shutil, subprocess, sys, tempfile

pkg, target = sys.argv[1], sys.argv[2]
extra = json.load(open(pkg, encoding="utf-8"))["models"]
models = []
if shutil.which("codex"):
    with tempfile.TemporaryDirectory() as tmp:
        out = subprocess.run(["codex", "debug", "models"], capture_output=True, text=True,
                             env=dict(os.environ, CODEX_HOME=tmp))
        try:
            data = json.loads(out.stdout)
            models = data.get("models", data) if isinstance(data, dict) else data
        except Exception:
            models = []
seen = {m.get("slug") for m in models}
models += [m for m in extra if m.get("slug") not in seen]
with open(target, "w", encoding="utf-8") as fh:
    json.dump({"models": models}, fh, ensure_ascii=False, indent=2)
    fh.write("\n")
print(f"    写入 {len(models)} 个模型条目 -> {target}")
PY

if [ ! -f "$CODEX_DIR/config.toml" ]; then
  : > "$CODEX_DIR/config.toml"
fi
if ! grep -q '^model_catalog_json' "$CODEX_DIR/config.toml"; then
  tmp_cfg="$(mktemp)"
  printf 'model_catalog_json = "%s"\n' "$CODEX_DIR/model-catalog.json" > "$tmp_cfg"
  cat "$CODEX_DIR/config.toml" >> "$tmp_cfg"
  mv "$tmp_cfg" "$CODEX_DIR/config.toml"
fi
chmod 600 "$CODEX_DIR/config.toml"

echo "==> 5/5 同步 codex / dsh / zcode"
python3 "$ROOT/sync.py"

echo ""
echo "完成。接下来："
echo "  1) 填 Key（4 个）：  ${EDITOR:-nano} $ROOT/keys.env"
echo "  2) 再同步一次：      ai-sync   （或 python3 $ROOT/sync.py）"
echo "  2b) 存钥匙串（可选）：ai-sync keys push   # 之后 keys.env 为空也能生成配置"
echo "  3) 重开终端：        exec zsh   # 之后可用 ai-sync / codex-* / claude-* 别名"
echo "  4) 验证 codex：      codex --strict-config doctor --summary"
echo "  5) 使用：            codex / claude（默认渠道）｜codex-bl｜codex-hs｜codex-ds｜codex-go"
echo "                       claude-bl｜claude-hs｜claude-ds｜claude-go"
echo "  6) 共享 skills：     rsync -av ~/.agents/skills/ <新设备>:~/.agents/skills/"
