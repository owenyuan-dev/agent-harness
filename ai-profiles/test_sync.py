#!/usr/bin/env python3
"""ai-profiles 源配置校验与同步渲染的零依赖测试。

运行：python3 test_sync.py
"""

from __future__ import annotations

import copy
import contextlib
import io
import json
import os
import subprocess
import sys
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from unittest import mock

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True

import sync  # noqa: E402


def repository_source() -> dict:
    return json.loads((HERE / "providers.json").read_text(encoding="utf-8"))


def repository_mcp() -> dict:
    return json.loads((HERE / "mcp.json").read_text(encoding="utf-8"))["servers"]


def repository_global_skills() -> dict:
    return json.loads((HERE / "global-skills.json").read_text(encoding="utf-8"))


def fake_keys(source: dict) -> dict[str, str]:
    return {provider["envKey"]: f"secret-{provider['id']}" for provider in source["providers"]}


def write_skill_dir(path: Path, name: str) -> None:
    path.mkdir(parents=True, exist_ok=True)
    (path / "SKILL.md").write_text(
        f"---\nname: {name}\ndescription: \"Demo {name}.\"\nmetadata:\n  applicable_flavors: \"all\"\n---\n\n# {name}\n",
        encoding="utf-8",
    )


def external_skill_entry(cache_dir: Path, name: str = "ext-demo") -> dict:
    write_skill_dir(cache_dir, name)
    return {
        "name": name,
        "source": "github:example/skills",
        "ref": "a" * 40,
        "path": f"skills/{name}",
        "cachePath": str(cache_dir),
        "commitDate": "2020-01-01T00:00:00Z",
        "computedHash": sync.skill_content_hash(cache_dir),
        "verified": True,
        "signature": "gpg:EXAMPLE",
    }


class ValidateSourceTests(unittest.TestCase):
    def test_accepts_repository_source(self) -> None:
        sync.validate_source(repository_source())

    def test_rejects_broken_sources(self) -> None:
        cases = []

        def add(name: str, mutate, needle: str) -> None:
            data = repository_source()
            mutate(data)
            cases.append((name, data, needle))

        add("empty providers", lambda d: d.update(providers=[]), "providers 必须是非空数组")
        add(
            "duplicate provider id",
            lambda d: d["providers"].append(copy.deepcopy(d["providers"][0])),
            "provider id 重复",
        )
        add(
            "missing envKey",
            lambda d: d["providers"][0].pop("envKey"),
            "envKey 必须是非空字符串",
        )
        add(
            "bad envKey",
            lambda d: d["providers"][0].update(envKey="bad-key"),
            "UPPER_SNAKE_CASE",
        )
        add(
            "missing models",
            lambda d: d["providers"][0].update(models=[]),
            "models 必须是非空数组",
        )
        add(
            "duplicate model id",
            lambda d: d["providers"][0]["models"].append(copy.deepcopy(d["providers"][0]["models"][0])),
            "model id 重复",
        )
        add(
            "bad baseUrl",
            lambda d: d["providers"][0].update(baseUrl="ftp://example.com"),
            r"必须是 http\(s\) URL",
        )
        add(
            "bad anthropic model",
            lambda d: d["providers"][0]["anthropic"].pop("model"),
            "anthropic.model 必须是非空字符串",
        )
        add(
            "bad contextTokens",
            lambda d: d["providers"][0]["anthropic"].update(contextTokens=0),
            "contextTokens 必须是正整数",
        )
        add(
            "bad authStyle",
            lambda d: d["providers"][0]["anthropic"].update(authStyle="basic"),
            "authStyle 只能是 apiKey 或 bearer",
        )
        add(
            "bad header value",
            lambda d: d["providers"][3].update(headers={"x-test": 1}),
            "必须是字符串",
        )
        add(
            "unknown default provider",
            lambda d: d["default"].update(provider="missing"),
            "default.provider 未登记",
        )
        add(
            "unknown default model",
            lambda d: d["default"].update(model="missing"),
            "default.model 未在",
        )

        for name, data, needle in cases:
            with self.subTest(case=name):
                with self.assertRaisesRegex(sync.SourceError, needle):
                    sync.validate_source(data)


class ValidateMcpTests(unittest.TestCase):
    def test_accepts_repository_mcp(self) -> None:
        sync.validate_mcp_servers(repository_mcp())

    def test_rejects_broken_mcp(self) -> None:
        cases = []

        def add(name: str, mutate, needle: str) -> None:
            data = repository_mcp()
            mutate(data)
            cases.append((name, data, needle))

        add(
            "unknown transport",
            lambda d: d["context7"].update(transport="grpc"),
            "transport 未知",
        )
        add("missing command", lambda d: d["context7"].pop("command"), "command 必须是非空字符串")
        add("bad args", lambda d: d["context7"].update(args="npx"), "args 必须是字符串数组")
        add(
            "bad env",
            lambda d: d["context7"].update(env={"MODE": 1}),
            "env 必须是字符串键值对象",
        )
        add("missing url", lambda d: d["mcp-deepwiki"].pop("url"), "url 必须是非空字符串")
        add(
            "bad url",
            lambda d: d["mcp-deepwiki"].update(url="ws://example.com"),
            r"必须是 http\(s\) URL",
        )
        add(
            "bad enabled",
            lambda d: d["context7"].update(enabled="yes"),
            "enabled 必须是布尔值",
        )
        add(
            "bad timeout",
            lambda d: d["context7"].update(timeoutMs=0),
            "timeoutMs 必须是正数",
        )

        for name, data, needle in cases:
            with self.subTest(case=name):
                with self.assertRaisesRegex(sync.SourceError, needle):
                    sync.validate_mcp_servers(data)

    def test_load_mcp_servers_filters_disabled(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "mcp.json"
            path.write_text(
                json.dumps(
                    {
                        "servers": {
                            "enabled": {"transport": "stdio", "command": "npx"},
                            "disabled": {"transport": "stdio", "command": "npx", "enabled": False},
                        }
                    }
                ),
                encoding="utf-8",
            )
            with mock.patch.object(sync, "MCP_SOURCE", path):
                loaded = sync.load_mcp_servers()
            self.assertEqual(loaded, {"enabled": {"transport": "stdio", "command": "npx"}})

    def test_load_mcp_servers_rejects_non_object_servers(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "mcp.json"
            path.write_text(json.dumps({"servers": []}), encoding="utf-8")
            with mock.patch.object(sync, "MCP_SOURCE", path):
                with self.assertRaisesRegex(sync.SourceError, "mcp.servers 必须是对象"):
                    sync.load_mcp_servers()

    def test_load_mcp_servers_uses_default_and_named_packs(self) -> None:
        with mock.patch.object(sync, "MCP_SOURCE", HERE / "mcp.json"):
            self.assertEqual(set(sync.load_mcp_servers()), {"context7", "open-websearch", "mcp-deepwiki"})
            self.assertEqual(
                set(sync.load_mcp_servers(["core", "ui"])),
                {"context7", "open-websearch", "mcp-deepwiki", "Playwright"},
            )
            with mock.patch.dict("os.environ", {"AI_PROFILES_MCP_PACKS": "code"}):
                self.assertEqual(set(sync.load_mcp_servers()), {"serena"})
            with self.assertRaisesRegex(sync.SourceError, "mcp.packs 不存在: missing"):
                sync.load_mcp_servers(["missing"])

    def test_load_mcp_servers_rejects_broken_packs(self) -> None:
        cases = []

        def add(name: str, mutate, needle: str) -> None:
            data = {
                "servers": {
                    "a": {"transport": "stdio", "command": "npx"},
                    "b": {"transport": "stdio", "command": "npx"},
                },
                "defaultPacks": ["core"],
                "packs": {"core": ["a"], "extra": ["b"]},
            }
            mutate(data)
            cases.append((name, data, needle))

        add("packs not object", lambda d: d.update(packs=[]), "mcp.packs 必须是非空对象")
        add("empty packs", lambda d: d.update(packs={}), "mcp.packs 必须是非空对象")
        add("empty pack members", lambda d: d["packs"].update(core=[]), "mcp.packs.core 必须是非空数组")
        add("unknown server", lambda d: d["packs"].update(core=["missing"]), "引用了不存在的 server: missing")
        add("duplicate server", lambda d: d["packs"].update(extra=["a"]), "mcp.packs 中 server 重复: a")
        add("missing defaults", lambda d: d.pop("defaultPacks"), "mcp.defaultPacks 必须是非空数组")
        add("unknown default pack", lambda d: d.update(defaultPacks=["missing"]), "mcp.defaultPacks 引用了不存在的 pack: missing")
        add("duplicate default pack", lambda d: d.update(defaultPacks=["core", "core"]), "mcp.defaultPacks 重复")

        for name, data, needle in cases:
            with self.subTest(case=name), tempfile.TemporaryDirectory() as tmp:
                path = Path(tmp) / "mcp.json"
                path.write_text(json.dumps(data), encoding="utf-8")
                with mock.patch.object(sync, "MCP_SOURCE", path):
                    with self.assertRaisesRegex(sync.SourceError, needle):
                        sync.load_mcp_servers()

    def test_sync_claude_mcp_removes_unselected_catalog_servers(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "mcp.json"
            path.write_text(
                json.dumps(
                    {
                        "defaultPacks": ["core"],
                        "packs": {"core": ["keep"], "ui": ["drop"]},
                        "servers": {
                            "keep": {"transport": "stdio", "command": "npx", "args": ["keep"]},
                            "drop": {"transport": "stdio", "command": "npx", "args": ["drop"]},
                        },
                    }
                ),
                encoding="utf-8",
            )
            state = {
                "keep": sync.claude_mcp_entry({"transport": "stdio", "command": "npx", "args": ["keep"]}),
                "drop": sync.claude_mcp_entry({"transport": "stdio", "command": "npx", "args": ["drop"]}),
            }
            with mock.patch.object(sync, "MCP_SOURCE", path), \
                mock.patch.object(sync, "claude_mcp_state", return_value=state), \
                mock.patch.object(sync.shutil, "which", return_value="/usr/bin/claude"), \
                mock.patch.object(sync.subprocess, "run") as run:
                with contextlib.redirect_stdout(io.StringIO()) as stdout:
                    drifted = sync.sync_claude_mcp({"keep": {"transport": "stdio", "command": "npx", "args": ["keep"]}}, False)
                self.assertEqual(drifted, 1)
                self.assertIn("MCP -drop (not selected)", stdout.getvalue())
                run.assert_called_once_with(["claude", "mcp", "remove", "drop", "-s", "user"], capture_output=True, text=True)


class ValidateGlobalSkillsTests(unittest.TestCase):
    def test_accepts_repository_manifest(self) -> None:
        sync.validate_global_skills(repository_global_skills())

    def test_rejects_broken_manifests(self) -> None:
        cases = []

        def add(name: str, mutate, needle: str) -> None:
            data = repository_global_skills()
            mutate(data)
            cases.append((name, data, needle))

        add("bad version", lambda d: d.update(version=2), "version 必须为 1")
        add(
            "missing templateRoot",
            lambda d: d.pop("templateRoot"),
            "templateRoot 必须是非空字符串",
        )
        add(
            "bad strategy",
            lambda d: d.update(strategy="hardlink"),
            "strategy 只能是 copy 或 symlink",
        )
        add("empty targets", lambda d: d.update(targets=[]), "targets 必须是非空数组")
        add("unknown target", lambda d: d.update(targets=["zcode"]), "含未知目标")
        add("duplicate target", lambda d: d.update(targets=["agents", "agents"]), "targets 重复")
        add("skills not list", lambda d: d.update(skills="dev-review"), "skills 必须是数组")
        add("bad skill name", lambda d: d.update(skills=["Bad_Skill"]), "skills 含非法名称")
        add("duplicate skill", lambda d: d.update(skills=["demo", "demo"]), "skills 重复")

        for name, data, needle in cases:
            with self.subTest(case=name):
                with self.assertRaisesRegex(sync.SourceError, needle):
                    sync.validate_global_skills(data)

    def test_accepts_external_skill_entry_with_policy(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            data = repository_global_skills()
            data["skills"] = [external_skill_entry(Path(tmp) / "ext-demo")]
            sync.validate_global_skills(data, now=datetime(2026, 12, 31, tzinfo=timezone.utc))

    def test_rejects_broken_external_entries_and_policy(self) -> None:
        now = datetime(2026, 12, 31, tzinfo=timezone.utc)
        with tempfile.TemporaryDirectory() as tmp:
            base_entry = external_skill_entry(Path(tmp) / "ext-demo")

            def manifest_with(entry: dict) -> dict:
                data = repository_global_skills()
                data["skills"] = [entry]
                return data

            cases = []

            def add(name: str, mutate, needle: str) -> None:
                data = manifest_with(copy.deepcopy(base_entry))
                mutate(data)
                cases.append((name, data, needle))

            add("policy not object", lambda d: d.update(externalPolicy=[]), "externalPolicy 必须是对象")
            add(
                "unknown policy field",
                lambda d: d.update(externalPolicy={"minimumAgeDays": 7, "verifiedOnly": True, "extra": 1}),
                "externalPolicy 含未知字段: extra",
            )
            add(
                "negative min age",
                lambda d: d.update(externalPolicy={"minimumAgeDays": -1, "verifiedOnly": True}),
                "minimumAgeDays 必须是非负整数",
            )
            add(
                "non-bool verifiedOnly",
                lambda d: d.update(externalPolicy={"minimumAgeDays": 7, "verifiedOnly": "yes"}),
                "verifiedOnly 必须是布尔值",
            )
            add("unknown entry field", lambda d: d["skills"][0].update(extra=1), "含未知字段: extra")
            add("bad entry name", lambda d: d["skills"][0].update(name="Bad_Skill"), "含非法名称")
            add("missing source", lambda d: d["skills"][0].pop("source"), "source 必须是非空字符串")
            add("short ref", lambda d: d["skills"][0].update(ref="abc123"), "ref 必须是完整 Git commit SHA")
            add("escaping path", lambda d: d["skills"][0].update(path="../outside"), "不能包含 ..")
            add("absolute path", lambda d: d["skills"][0].update(path="/etc"), "相对路径")
            add("missing cachePath", lambda d: d["skills"][0].pop("cachePath"), "cachePath 必须是非空字符串")
            add("bad commitDate", lambda d: d["skills"][0].update(commitDate="not-a-date"), "不是合法 ISO-8601")
            add(
                "too new commit",
                lambda d: d["skills"][0].update(commitDate="2026-12-30T00:00:00Z"),
                "commitDate 过新",
            )
            add(
                "bad computedHash",
                lambda d: d["skills"][0].update(computedHash="xyz"),
                "computedHash 必须是 64 位小写 SHA-256",
            )
            add("non-bool verified", lambda d: d["skills"][0].update(verified="yes"), "verified 必须是布尔值")
            add(
                "missing signature when verifiedOnly",
                lambda d: d["skills"][0].pop("signature"),
                "未满足 verifiedOnly 策略",
            )
            add(
                "empty signature",
                lambda d: d["skills"][0].update(signature=""),
                "signature 必须是非空字符串",
            )
            add(
                "unverified when verifiedOnly",
                lambda d: d["skills"][0].update(verified=False),
                "未满足 verifiedOnly 策略",
            )
            add(
                "duplicate with local",
                lambda d: d.update(skills=["ext-demo", d["skills"][0]]),
                "skills 重复: ext-demo",
            )

            for name, data, needle in cases:
                with self.subTest(case=name):
                    with self.assertRaisesRegex(sync.SourceError, needle):
                        sync.validate_global_skills(data, now=now)


class SkillsCommandTests(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.home = Path(self.tmp.name)
        self.template_root = self.home / "ai-template"
        script = self.template_root / "shared" / "scripts" / "install-global-skills.mjs"
        script.parent.mkdir(parents=True)
        script.write_text("// stub\n", encoding="utf-8")
        self.manifest_path = self.home / "global-skills.json"
        self.manifest = {
            "version": 1,
            "templateRoot": str(self.template_root),
            "strategy": "copy",
            "targets": ["agents", "claude"],
            "skills": ["demo"],
        }
        self._write_manifest()
        self.patches = [
            mock.patch.object(sync, "HOME", self.home),
            mock.patch.object(sync, "GLOBAL_SKILLS_SOURCE", self.manifest_path),
            mock.patch.object(sync.shutil, "which", return_value="/usr/bin/node"),
        ]
        for patcher in self.patches:
            patcher.start()

    def tearDown(self) -> None:
        for patcher in reversed(self.patches):
            patcher.stop()
        self.tmp.cleanup()

    def _write_manifest(self) -> None:
        self.manifest_path.write_text(json.dumps(self.manifest), encoding="utf-8")

    def test_expand_home_path_uses_sync_home(self) -> None:
        self.assertEqual(
            sync.expand_home_path("~/projects/ai-template"),
            self.home / "projects" / "ai-template",
        )

    def test_empty_manifest_is_noop(self) -> None:
        self.manifest["skills"] = []
        self._write_manifest()
        with mock.patch.object(sync.subprocess, "run") as run:
            with contextlib.redirect_stdout(io.StringIO()) as stdout:
                self.assertEqual(sync.skills_command("plan"), 0)
        run.assert_not_called()
        self.assertIn("未配置 skills", stdout.getvalue())

    def test_check_reports_drift(self) -> None:
        payload = {
            "ok": True,
            "entries": [
                {"target": "agents", "skill": "demo", "state": "copied", "path": "/a"},
                {"target": "claude", "skill": "demo", "state": "missing", "path": "/b"},
            ],
        }
        completed = subprocess.CompletedProcess([], 0, json.dumps(payload), "")
        with mock.patch.object(sync.subprocess, "run", return_value=completed) as run:
            with contextlib.redirect_stdout(io.StringIO()) as stdout, contextlib.redirect_stderr(io.StringIO()) as stderr:
                code = sync.skills_command("check")
        self.assertEqual(code, 1)
        self.assertIn("missing", stdout.getvalue())
        self.assertIn("缺失或漂移", stderr.getvalue())
        command = run.call_args[0][0]
        self.assertIn("--skills=demo", command)
        self.assertIn("--targets=agents,claude", command)
        self.assertIn("--list", command)
        self.assertIn("--json", command)

    def test_plan_returns_zero_even_with_drift(self) -> None:
        payload = {"ok": True, "entries": [{"target": "agents", "skill": "demo", "state": "missing", "path": "/a"}]}
        completed = subprocess.CompletedProcess([], 0, json.dumps(payload), "")
        with mock.patch.object(sync.subprocess, "run", return_value=completed):
            with contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(sync.skills_command("plan"), 0)

    def test_check_passes_when_all_installed_or_copied(self) -> None:
        payload = {
            "ok": True,
            "entries": [
                {"target": "agents", "skill": "demo", "state": "copied", "path": "/a"},
                {"target": "claude", "skill": "demo", "state": "installed", "path": "/b"},
            ],
        }
        completed = subprocess.CompletedProcess([], 0, json.dumps(payload), "")
        with mock.patch.object(sync.subprocess, "run", return_value=completed):
            with contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(sync.skills_command("check"), 0)

    def test_check_detects_stale_copied_content(self) -> None:
        source_dir = self.template_root / "shared" / "skills" / "demo"
        source_dir.mkdir(parents=True)
        (source_dir / "SKILL.md").write_text("source\n", encoding="utf-8")
        target_dir = self.home / ".agents" / "skills" / "demo"
        target_dir.mkdir(parents=True)
        (target_dir / "SKILL.md").write_text("old copy\n", encoding="utf-8")
        payload = {
            "ok": True,
            "entries": [{"target": "agents", "skill": "demo", "state": "copied", "path": str(target_dir)}],
        }
        completed = subprocess.CompletedProcess([], 0, json.dumps(payload), "")
        with mock.patch.object(sync.subprocess, "run", return_value=completed):
            with contextlib.redirect_stdout(io.StringIO()) as stdout, contextlib.redirect_stderr(io.StringIO()):
                self.assertEqual(sync.skills_command("check"), 1)
        self.assertIn("stale", stdout.getvalue())

        (target_dir / "SKILL.md").write_text("source\n", encoding="utf-8")
        with mock.patch.object(sync.subprocess, "run", return_value=completed):
            with contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(sync.skills_command("check"), 0)

    def test_warns_when_global_manifest_uses_dev_prefix(self) -> None:
        self.manifest["skills"] = ["dev-orchestrate"]
        self._write_manifest()
        payload = {"ok": True, "entries": [{"target": "agents", "skill": "dev-orchestrate", "state": "installed", "path": "/a"}]}
        completed = subprocess.CompletedProcess([], 0, json.dumps(payload), "")
        with mock.patch.object(sync.subprocess, "run", return_value=completed):
            with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()) as stderr:
                self.assertEqual(sync.skills_command("check"), 0)
        self.assertIn("可能与项目同名 Skills 冲突", stderr.getvalue())

    def test_apply_uses_copy_and_json(self) -> None:
        payload = {
            "ok": True,
            "actions": [{"target": "agents", "skill": "demo", "action": "installed", "path": "/a"}],
            "warnings": [],
            "errors": [],
        }
        completed = subprocess.CompletedProcess([], 0, json.dumps(payload), "")
        with mock.patch.object(sync.subprocess, "run", return_value=completed) as run:
            with contextlib.redirect_stdout(io.StringIO()) as stdout:
                code = sync.skills_command("apply")
        self.assertEqual(code, 0)
        self.assertIn("installed agents demo /a", stdout.getvalue())
        command = run.call_args[0][0]
        self.assertIn("--copy", command)
        self.assertIn("--json", command)
        self.assertNotIn("--list", command)

    def test_symlink_strategy_omits_copy(self) -> None:
        self.manifest["strategy"] = "symlink"
        self._write_manifest()
        payload = {"ok": True, "actions": []}
        completed = subprocess.CompletedProcess([], 0, json.dumps(payload), "")
        with mock.patch.object(sync.subprocess, "run", return_value=completed) as run:
            with contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(sync.skills_command("apply"), 0)
        self.assertNotIn("--copy", run.call_args[0][0])

    def test_missing_installer_fails_cleanly(self) -> None:
        (self.template_root / "shared" / "scripts" / "install-global-skills.mjs").unlink()
        with contextlib.redirect_stderr(io.StringIO()) as stderr:
            self.assertEqual(sync.skills_command("plan"), 2)
        self.assertIn("未找到安装器", stderr.getvalue())

    def test_invalid_manifest_fails_cleanly(self) -> None:
        self.manifest["targets"] = ["unknown"]
        self._write_manifest()
        with contextlib.redirect_stderr(io.StringIO()) as stderr:
            self.assertEqual(sync.skills_command("plan"), 2)
        self.assertIn("INVALID global-skills.json", stderr.getvalue())

    def test_non_json_installer_output_fails_cleanly(self) -> None:
        completed = subprocess.CompletedProcess([], 1, "not json", "boom")
        with mock.patch.object(sync.subprocess, "run", return_value=completed):
            with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
                self.assertEqual(sync.skills_command("check"), 1)

    def _external_entry(self, name: str = "ext-demo", **overrides) -> dict:
        cache = self.home / ".cache" / "ai-profiles" / "external-skills" / name
        entry = external_skill_entry(cache, name)
        entry.update(overrides)
        return entry

    def test_external_manifest_uses_source_and_lists_states(self) -> None:
        entry = self._external_entry()
        self.manifest["skills"] = ["demo", entry]
        self._write_manifest()

        def fake_run(command, **kwargs):
            if any(arg.startswith("--source=") for arg in command):
                payload = {
                    "ok": True,
                    "entries": [
                        {"target": "agents", "skill": "ext-demo", "state": "installed", "path": "/ext"}
                    ],
                }
            else:
                payload = {
                    "ok": True,
                    "entries": [{"target": "agents", "skill": "demo", "state": "installed", "path": "/demo"}],
                }
            return subprocess.CompletedProcess(command, 0, json.dumps(payload), "")

        with mock.patch.object(sync.subprocess, "run", side_effect=fake_run) as run:
            with contextlib.redirect_stdout(io.StringIO()) as stdout:
                self.assertEqual(sync.skills_command("check"), 0)
        self.assertEqual(run.call_count, 2)
        first = run.call_args_list[0][0][0]
        second = run.call_args_list[1][0][0]
        self.assertIn("--skills=demo", first)
        self.assertFalse(any(arg.startswith("--source=") for arg in first))
        self.assertIn("--skills=ext-demo", second)
        self.assertIn(f"--source={entry['cachePath']}", second)
        self.assertIn("installed", stdout.getvalue())
        self.assertIn("ext-demo", stdout.getvalue())

    def test_external_hash_mismatch_fails_before_installer(self) -> None:
        entry = self._external_entry()
        entry["computedHash"] = "0" * 64
        self.manifest["skills"] = [entry]
        self._write_manifest()
        with mock.patch.object(sync.subprocess, "run") as run:
            for action in ("plan", "check", "apply"):
                with self.subTest(action=action):
                    with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()) as stderr:
                        self.assertEqual(sync.skills_command(action), 1)
                    self.assertIn("EXTERNAL_VERIFY_FAILED", stderr.getvalue())
                    self.assertIn("内容 hash 不匹配", stderr.getvalue())
        run.assert_not_called()

    def test_external_missing_cache_fails(self) -> None:
        entry = self._external_entry(cachePath=str(self.home / "missing-cache"))
        self.manifest["skills"] = [entry]
        self._write_manifest()
        with mock.patch.object(sync.subprocess, "run") as run:
            with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()) as stderr:
                self.assertEqual(sync.skills_command("check"), 1)
        run.assert_not_called()
        self.assertIn("缓存目录不存在", stderr.getvalue())

    def test_external_apply_copies_from_cache(self) -> None:
        entry = self._external_entry()
        self.manifest["skills"] = [entry]
        self._write_manifest()
        payload = {
            "ok": True,
            "actions": [{"target": "agents", "skill": "ext-demo", "action": "installed", "path": "/ext"}],
            "warnings": [],
            "errors": [],
        }
        completed = subprocess.CompletedProcess([], 0, json.dumps(payload), "")
        with mock.patch.object(sync.subprocess, "run", return_value=completed) as run:
            with contextlib.redirect_stdout(io.StringIO()) as stdout:
                self.assertEqual(sync.skills_command("apply"), 0)
        command = run.call_args[0][0]
        self.assertIn("--skills=ext-demo", command)
        self.assertIn(f"--source={entry['cachePath']}", command)
        self.assertIn("--copy", command)
        self.assertIn("--json", command)
        self.assertNotIn("--list", command)
        self.assertIn("installed agents ext-demo", stdout.getvalue())

    def test_external_check_detects_stale_copied_content(self) -> None:
        entry = self._external_entry()
        self.manifest["skills"] = [entry]
        self._write_manifest()
        source_skill = Path(entry["cachePath"]) / "SKILL.md"
        target_dir = self.home / ".agents" / "skills" / "ext-demo"
        target_dir.mkdir(parents=True)
        target_skill = target_dir / "SKILL.md"
        target_skill.write_text("old copy\n", encoding="utf-8")
        payload = {
            "ok": True,
            "entries": [{"target": "agents", "skill": "ext-demo", "state": "copied", "path": str(target_dir)}],
        }
        completed = subprocess.CompletedProcess([], 0, json.dumps(payload), "")
        with mock.patch.object(sync.subprocess, "run", return_value=completed):
            with contextlib.redirect_stdout(io.StringIO()) as stdout, contextlib.redirect_stderr(io.StringIO()):
                self.assertEqual(sync.skills_command("check"), 1)
        self.assertIn("stale", stdout.getvalue())

        target_skill.write_text(source_skill.read_text(encoding="utf-8"), encoding="utf-8")
        with mock.patch.object(sync.subprocess, "run", return_value=completed):
            with contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(sync.skills_command("check"), 0)

    def test_audit_reports_provenance_and_fails_on_drift_or_hash(self) -> None:
        entry = self._external_entry()
        self.manifest["skills"] = [entry]
        self._write_manifest()
        installed = {
            "ok": True,
            "entries": [{"target": "agents", "skill": "ext-demo", "state": "installed", "path": "/ext"}],
        }
        completed = subprocess.CompletedProcess([], 0, json.dumps(installed), "")
        with mock.patch.object(sync.subprocess, "run", return_value=completed):
            with contextlib.redirect_stdout(io.StringIO()) as stdout:
                self.assertEqual(sync.skills_command("audit"), 0)
        text = stdout.getvalue()
        self.assertIn("external  ext-demo", text)
        self.assertIn("ref=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", text)
        self.assertIn("hash=ok", text)
        self.assertIn("verified=yes", text)
        self.assertIn("signature=present", text)
        self.assertIn("state=installed", text)

        missing = {
            "ok": True,
            "entries": [{"target": "agents", "skill": "ext-demo", "state": "missing", "path": "/ext"}],
        }
        completed = subprocess.CompletedProcess([], 0, json.dumps(missing), "")
        with mock.patch.object(sync.subprocess, "run", return_value=completed):
            with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()) as stderr:
                self.assertEqual(sync.skills_command("audit"), 1)
        self.assertIn("审计未通过", stderr.getvalue())

        entry["computedHash"] = "0" * 64
        self._write_manifest()
        with mock.patch.object(sync.subprocess, "run", return_value=completed):
            with contextlib.redirect_stdout(io.StringIO()) as stdout, contextlib.redirect_stderr(io.StringIO()) as stderr:
                self.assertEqual(sync.skills_command("audit"), 1)
        self.assertIn("hash=mismatch", stdout.getvalue())
        self.assertIn("内容 hash 不匹配", stderr.getvalue())

    def test_skill_content_hash_is_deterministic_and_rejects_symlink(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            skill_dir = Path(tmp) / "skill"
            write_skill_dir(skill_dir, "demo")
            (skill_dir / "references").mkdir()
            (skill_dir / "references" / "note.md").write_text("hello\n", encoding="utf-8")
            first = sync.skill_content_hash(skill_dir)
            (skill_dir / ".git").mkdir()
            (skill_dir / ".git" / "HEAD").write_text("ref: refs/heads/main\n", encoding="utf-8")
            self.assertEqual(sync.skill_content_hash(skill_dir), first)
            (skill_dir / "link.md").symlink_to(skill_dir / "references" / "note.md")
            with self.assertRaisesRegex(sync.SourceError, "不允许符号链接"):
                sync.skill_content_hash(skill_dir)


class BackupTests(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.home = Path(self.tmp.name) / "home"
        self.home.mkdir()
        self.backup_root = self.home / ".config" / "ai-profiles" / "backups"
        self.target = self.home / ".codex" / "config.toml"
        self.target.parent.mkdir(parents=True)
        self.target.write_text("old\n", encoding="utf-8")
        self.patches = [
            mock.patch.object(sync, "HOME", self.home),
            mock.patch.object(sync, "BACKUP_ROOT", self.backup_root),
        ]
        for patcher in self.patches:
            patcher.start()

    def tearDown(self) -> None:
        for patcher in reversed(self.patches):
            patcher.stop()
        self.tmp.cleanup()

    def test_backup_copies_existing_file_and_creates_private_run(self) -> None:
        session = sync.BackupSession()
        dest = session.backup(self.target)
        self.assertIsNotNone(dest)
        self.assertEqual(dest.read_text(encoding="utf-8"), "old\n")
        self.assertEqual(session.run_dir.stat().st_mode & 0o777, 0o700)
        self.assertEqual(session.backed_up, [self.target])
        self.assertIsNone(session.backup(self.home / "missing.toml"))

    def test_restore_backs_up_current_state_before_overwrite(self) -> None:
        session = sync.BackupSession()
        session.backup(self.target)
        run_id = session.run_dir.name
        self.target.write_text("current\n", encoding="utf-8")

        with contextlib.redirect_stdout(io.StringIO()) as stdout:
            self.assertEqual(sync.backups_command(run_id), 0)

        self.assertEqual(self.target.read_text(encoding="utf-8"), "old\n")
        self.assertIn("SAFETY_BACKUP", stdout.getvalue())
        self.assertIn("RESTORED", stdout.getvalue())
        runs = sync.list_backup_runs()
        self.assertEqual(len(runs), 2)
        safety_run = next(run for run in runs if run.name != run_id)
        safety_file = safety_run / ".codex" / "config.toml"
        self.assertEqual(safety_file.read_text(encoding="utf-8"), "current\n")

    def test_list_and_prune_backups(self) -> None:
        for index in range(3):
            run_dir = sync.create_backup_run()
            (run_dir / f"file-{index}.txt").write_text("x\n", encoding="utf-8")
            (run_dir / f"file-{index}-2.txt").write_text("y\n", encoding="utf-8")

        with contextlib.redirect_stdout(io.StringIO()) as stdout:
            self.assertEqual(sync.backups_command("list"), 0)
        self.assertEqual(stdout.getvalue().count("2 files"), 3)
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(sync.prune_backups(2), 0)
        self.assertEqual(len(sync.list_backup_runs()), 2)
        with contextlib.redirect_stderr(io.StringIO()):
            self.assertEqual(sync.prune_backups(0), 2)
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(sync.backups_command("prune", keep=1), 0)
        self.assertEqual(len(sync.list_backup_runs()), 1)

    def test_restore_rejects_unknown_or_unsafe_run_id(self) -> None:
        self.assertEqual(sync.backups_command("no-such-run"), 2)
        self.assertEqual(sync.backups_command("../escape"), 2)


class RenderTests(unittest.TestCase):
    def setUp(self) -> None:
        self.source = repository_source()
        self.mcp = repository_mcp()
        self.keys = fake_keys(self.source)

    def test_codex_config_preserves_unmanaged_and_is_idempotent(self) -> None:
        sample = 'model = "old"\nmodel_provider = "old"\napproval_policy = "never"\n\n[tui]\ntheme = "dark"\n'
        rendered = sync.render_codex_config(sample, self.source, self.mcp)
        self.assertTrue(rendered.startswith('model_provider = "opencode-go"\nmodel = "deepseek-v4.1-flash"'))
        self.assertIn('[tui]\ntheme = "dark"', rendered)
        self.assertIn("[model_providers.opencode-go]", rendered)
        self.assertIn("[mcp_servers.context7]", rendered)
        self.assertEqual(rendered.count(sync.MARK_START), 1)
        self.assertEqual(rendered.count("[model_providers."), 4)
        self.assertEqual(rendered.count("[mcp_servers."), 6)
        self.assertEqual(sync.render_codex_config(rendered, self.source, self.mcp), rendered)

    def test_codex_profiles_generated_for_all_providers(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            with mock.patch.object(sync, "CODEX_PROFILES_DIR", Path(tmp)):
                files = sync.render_codex_profiles(self.source)
            self.assertEqual(len(files), 4)
            for provider in self.source["providers"]:
                content = files[Path(tmp) / f"{provider['id']}.config.toml"]
                self.assertIn(f'model_provider = "{provider["id"]}"', content)

    def test_dsh_patch_preserves_custom_and_is_idempotent(self) -> None:
        sample = "- id: custom-hooks\n  config:\n    enabled: true\n"
        rendered = sync.render_dsh_patch(sample, self.source, self.mcp)
        self.assertIn("- id: custom-hooks", rendered)
        self.assertEqual(rendered.count("- id: llm-pi-ai"), 1)
        self.assertEqual(rendered.count("- id: agent-default-model"), 1)
        self.assertIn("mcp-context7", rendered)
        self.assertEqual(sync.render_dsh_patch(rendered, self.source, self.mcp), rendered)

    def test_dsh_patch_replaces_legacy_rows(self) -> None:
        sample = "- id: llm-pi-ai\n  config:\n    old: true\n- id: custom-hooks\n  config:\n    enabled: true\n"
        rendered = sync.render_dsh_patch(sample, self.source, self.mcp)
        self.assertIn("- id: custom-hooks", rendered)
        self.assertEqual(rendered.count("- id: llm-pi-ai"), 1)
        self.assertIn("providers:", rendered)

    def test_zcode_rules_merge_and_update_default(self) -> None:
        data = json.loads(sync.ZCODE_SKELETON)
        rules = data["config"]["providerConfigRules"]["providerRules"]
        rules.append({"providerId": "custom-provider", "custom": True})
        rules.append({"providerId": "opencode-go", "customFlag": "keep", "config": {"old": 1}})
        rendered = sync.render_zcode(json.dumps(data), self.source, self.keys)
        parsed = json.loads(rendered)
        by_id = {
            rule["providerId"]: rule
            for rule in parsed["config"]["providerConfigRules"]["providerRules"]
        }
        self.assertTrue(by_id["custom-provider"]["custom"])
        self.assertEqual(by_id["opencode-go"]["customFlag"], "keep")
        self.assertEqual(
            by_id["opencode-go"]["config"]["api"]["headers"]["x-opencode-session"],
            "opencode-zcode",
        )
        self.assertEqual(
            parsed["config"]["defaultModelSelection"],
            {"providerId": "opencode-go", "modelId": "deepseek-v4.1-flash"},
        )

    def test_zcode_mcp_settings_preserves_other_settings(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "setting.json"
            path.write_text(
                json.dumps({"mcp": {"servers": {"old": {"type": "stdio"}}}, "other": {"keep": True}}),
                encoding="utf-8",
            )
            servers = copy.deepcopy(self.mcp)
            servers["context7"]["timeoutMs"] = 5000
            rendered = sync.render_zcode_mcp_settings(path, servers)
        parsed = json.loads(rendered)
        self.assertEqual(parsed["other"], {"keep": True})
        self.assertNotIn("old", parsed["mcp"]["servers"])
        self.assertEqual(len(parsed["mcp"]["servers"]), 6)
        self.assertEqual(parsed["mcp"]["servers"]["context7"]["timeoutMs"], 5000)
        self.assertEqual(parsed["mcp"]["servers"]["mcp-deepwiki"]["type"], "http")

    def test_claude_env_api_key_and_bearer_variants(self) -> None:
        bailian = next(p for p in self.source["providers"] if p["id"] == "bailian")
        env = sync.claude_env(bailian, self.keys, "claude")
        self.assertEqual(env["ANTHROPIC_API_KEY"], "secret-bailian")
        self.assertNotIn("ANTHROPIC_AUTH_TOKEN", env)
        self.assertEqual(env["CLAUDE_CODE_MAX_CONTEXT_TOKENS"], "128000")

        opencode = next(p for p in self.source["providers"] if p["id"] == "opencode-go")
        env = sync.claude_env(opencode, self.keys, "claude")
        self.assertEqual(env["ANTHROPIC_AUTH_TOKEN"], "secret-opencode-go")
        self.assertNotIn("ANTHROPIC_API_KEY", env)
        self.assertEqual(env["ANTHROPIC_CUSTOM_HEADERS"], "x-opencode-session: opencode-claude")

        with self.assertRaises(ValueError):
            sync.claude_env({"id": "x", "envKey": "K", "models": [{"id": "m"}]}, {}, "claude")

    def test_claude_settings_preserves_unmanaged_fields(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "settings.json"
            path.write_text(
                json.dumps(
                    {
                        "env": {"KEEP": "1", "ANTHROPIC_API_KEY": "old"},
                        "hooks": {"PreToolUse": []},
                        "permissions": {"allow": []},
                    }
                ),
                encoding="utf-8",
            )
            rendered = sync.render_claude_settings(path, self.source, self.keys)
        parsed = json.loads(rendered)
        self.assertEqual(parsed["env"]["KEEP"], "1")
        self.assertEqual(parsed["env"]["ANTHROPIC_AUTH_TOKEN"], "secret-opencode-go")
        self.assertNotIn("ANTHROPIC_API_KEY", parsed["env"])
        self.assertEqual(parsed["hooks"], {"PreToolUse": []})
        self.assertEqual(parsed["permissions"], {"allow": []})

    def test_claude_profiles_only_for_anthropic_providers(self) -> None:
        source = repository_source()
        source["providers"][0].pop("anthropic")
        with tempfile.TemporaryDirectory() as tmp:
            with mock.patch.object(sync, "CLAUDE_PROFILES_DIR", Path(tmp)):
                files = sync.render_claude_profiles(source, fake_keys(source))
        self.assertEqual(len(files), 3)
        self.assertNotIn("bailian", {path.stem for path in files})

    def test_claude_mcp_entry(self) -> None:
        self.assertEqual(
            sync.claude_mcp_entry({"transport": "stdio", "command": "npx", "args": ["-y"]}),
            {"type": "stdio", "command": "npx", "args": ["-y"]},
        )
        self.assertEqual(
            sync.claude_mcp_entry({"transport": "http", "url": "https://example.com/mcp"}),
            {"type": "http", "url": "https://example.com/mcp"},
        )
        with self.assertRaises(ValueError):
            sync.claude_mcp_entry({"transport": "grpc"})

    def test_aliases_include_anthropic_only_aliases(self) -> None:
        rendered = sync.render_aliases(self.source)
        self.assertIn('alias ai-sync="python3 $HOME/.config/ai-profiles/sync.py"', rendered)
        self.assertIn('alias codex-bl="codex -p bailian"', rendered)
        self.assertIn('alias claude-go="claude --settings $HOME/.config/ai-profiles/claude/opencode-go.json"', rendered)
        source = repository_source()
        source["providers"][0].pop("anthropic")
        rendered = sync.render_aliases(source)
        self.assertIn('alias codex-bl="codex -p bailian"', rendered)
        self.assertNotIn("alias claude-bl=", rendered)

    def test_managed_helpers_are_idempotent(self) -> None:
        text = "a = 1\n"
        once = sync.replace_managed(text, "x = 2")
        self.assertEqual(sync.replace_managed(once, "x = 2"), once)
        self.assertEqual(sync.strip_managed(once).strip(), "a = 1")

    def test_sync_agent_links_backs_up_and_is_idempotent(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            source = root / "AGENTS.md"
            source.write_text("# rules\n", encoding="utf-8")
            targets = [root / name / "AGENTS.md" for name in ("codex", "zcode", "dsh", "claude")]
            for target in targets:
                target.parent.mkdir(parents=True)
                target.write_text("old\n", encoding="utf-8")
            with (
                mock.patch.object(sync, "AGENTS_SOURCE", source),
                mock.patch.object(sync, "CODEX_AGENTS", targets[0]),
                mock.patch.object(sync, "ZCODE_AGENTS", targets[1]),
                mock.patch.object(sync, "DSH_AGENTS", targets[2]),
                mock.patch.object(sync, "CLAUDE_AGENTS", targets[3]),
            ):
                with contextlib.redirect_stdout(io.StringIO()):
                    self.assertEqual(sync.sync_agent_links(False), 4)
                for target in targets:
                    self.assertTrue(target.is_symlink())
                    self.assertEqual(os.readlink(target), str(source))
                backups = list(root.glob("*/AGENTS.md.bak-ai-profiles-*"))
                self.assertEqual(len(backups), 4)
                with contextlib.redirect_stdout(io.StringIO()):
                    self.assertEqual(sync.sync_agent_links(False), 0)
                    self.assertEqual(sync.sync_agent_links(True), 0)

    def test_sync_agent_links_extra_targets_are_opt_in(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            source = root / "AGENTS.md"
            source.write_text("# rules\n", encoding="utf-8")
            codex, zcode, dsh, claude = [root / n / "AGENTS.md" for n in ("codex", "zcode", "dsh", "claude")]
            opencode = root / "opencode" / "AGENTS.md"
            gemini = root / "gemini" / "GEMINI.md"
            for target in (codex, zcode, dsh, claude, opencode, gemini):
                target.parent.mkdir(parents=True)
                target.write_text("old\n", encoding="utf-8")
            with (
                mock.patch.object(sync, "AGENTS_SOURCE", source),
                mock.patch.object(sync, "CODEX_AGENTS", codex),
                mock.patch.object(sync, "ZCODE_AGENTS", zcode),
                mock.patch.object(sync, "DSH_AGENTS", dsh),
                mock.patch.object(sync, "CLAUDE_AGENTS", claude),
                mock.patch.object(sync, "OPENCODE_AGENTS", opencode),
                mock.patch.object(sync, "GEMINI_AGENTS", gemini),
                mock.patch.dict(os.environ, {sync.EXTRA_AGENT_ENV: "opencode,gemini"}),
            ):
                with contextlib.redirect_stdout(io.StringIO()):
                    self.assertEqual(sync.sync_agent_links(True), 6)
                    self.assertEqual(sync.sync_agent_links(False), 6)
                self.assertTrue(opencode.is_symlink())
                self.assertTrue(gemini.is_symlink())
                self.assertEqual(os.readlink(opencode), str(source))
                self.assertEqual(os.readlink(gemini), str(source))
                with contextlib.redirect_stdout(io.StringIO()):
                    self.assertEqual(sync.sync_agent_links(False), 0)
                    self.assertEqual(sync.sync_agent_links(True), 0)

    def test_extra_agent_targets_ignores_unknown_names(self) -> None:
        with mock.patch.dict(os.environ, {sync.EXTRA_AGENT_ENV: "opencode,unknown,gemini"}):
            with contextlib.redirect_stderr(io.StringIO()) as stderr:
                targets = sync.extra_agent_targets()
        self.assertEqual(len(targets), 2)
        self.assertIn("忽略未知额外 AGENTS 目标", stderr.getvalue())


class CliValidationTests(unittest.TestCase):
    def test_cli_rejects_invalid_providers_json(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            home = Path(tmp)
            config = home / ".config" / "ai-profiles"
            config.mkdir(parents=True)
            (config / "providers.json").write_text(
                json.dumps({"default": {}, "providers": []}), encoding="utf-8"
            )
            (config / "mcp.json").write_text(json.dumps({"servers": {}}), encoding="utf-8")
            result = subprocess.run(
                [sys.executable, str(HERE / "sync.py"), "--check"],
                env={**os.environ, "HOME": str(home)},
                capture_output=True,
                text=True,
            )
        self.assertEqual(result.returncode, 2)
        self.assertIn("INVALID providers.json", result.stderr)

    def test_cli_rejects_invalid_mcp_json(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            home = Path(tmp)
            config = home / ".config" / "ai-profiles"
            config.mkdir(parents=True)
            (config / "providers.json").write_text(
                json.dumps(repository_source()), encoding="utf-8"
            )
            (config / "mcp.json").write_text(
                json.dumps({"servers": {"bad": {"transport": "stdio"}}}), encoding="utf-8"
            )
            result = subprocess.run(
                [sys.executable, str(HERE / "sync.py"), "--check"],
                env={**os.environ, "HOME": str(home)},
                capture_output=True,
                text=True,
            )
        self.assertEqual(result.returncode, 2)
        self.assertIn("INVALID mcp.json", result.stderr)

    def test_cli_skills_plan_with_empty_manifest(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            home = Path(tmp)
            config = home / ".config" / "ai-profiles"
            config.mkdir(parents=True)
            (config / "global-skills.json").write_text(
                json.dumps(
                    {
                        "version": 1,
                        "templateRoot": "~/projects/ai-template",
                        "strategy": "copy",
                        "targets": ["agents", "claude"],
                        "skills": [],
                    }
                ),
                encoding="utf-8",
            )
            result = subprocess.run(
                [sys.executable, str(HERE / "sync.py"), "skills", "plan"],
                env={**os.environ, "HOME": str(home)},
                capture_output=True,
                text=True,
            )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("未配置 skills", result.stdout)

    def test_cli_apply_backs_up_existing_config(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            home = Path(tmp)
            config = home / ".config" / "ai-profiles"
            config.mkdir(parents=True)
            (config / "providers.json").write_text(
                json.dumps(repository_source()), encoding="utf-8"
            )
            (config / "mcp.json").write_text(json.dumps({"servers": {}}), encoding="utf-8")
            codex_config = home / ".codex" / "config.toml"
            codex_config.parent.mkdir(parents=True)
            codex_config.write_text("old\n", encoding="utf-8")
            result = subprocess.run(
                [sys.executable, str(HERE / "sync.py"), "apply"],
                env={**os.environ, "HOME": str(home)},
                capture_output=True,
                text=True,
            )
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("BACKUP", result.stdout)
            backup_runs = sorted((config / "backups").iterdir())
            self.assertEqual(len(backup_runs), 1)
            self.assertEqual(
                (backup_runs[0] / ".codex" / "config.toml").read_text(encoding="utf-8"),
                "old\n",
            )


if __name__ == "__main__":
    unittest.main(verbosity=2)
