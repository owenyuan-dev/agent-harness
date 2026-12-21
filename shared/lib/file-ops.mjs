/**
 * file-ops.mjs — 托管文件复制、冲突处理与 manifest 写入
 *
 * 通过 createFileOps 注入目标目录、dry-run / force / upgrade 等上下文，
 * 避免安装器主体直接持有文件系统细节。
 */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export function sha256Buffer(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

export function sha256File(file) {
  return sha256Buffer(fs.readFileSync(file));
}

export function loadManifestFile(manifestPath) {
  try {
    return JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  } catch {
    return null;
  }
}

export function createFileOps(context) {
  const {
    root,
    target,
    manifestPath,
    dryRun,
    force,
    upgrade,
    oldManifest,
    managedFiles,
  } = context;

  function ensureDir(dir) {
    if (!dryRun) fs.mkdirSync(dir, { recursive: true });
  }

  function recordManaged(dst, src) {
    if (!fs.existsSync(src)) return;
    const rel = path.relative(target, dst).split(path.sep).join('/');
    managedFiles.set(rel, sha256File(src));
  }

  function recordManagedContent(dst, content) {
    const rel = path.relative(target, dst).split(path.sep).join('/');
    managedFiles.set(rel, sha256Buffer(Buffer.from(content, 'utf-8')));
  }

  function writeTemplateManifest(pkg) {
    if (dryRun) return;
    const payload = {
      schemaVersion: 2,
      template: pkg.name,
      version: pkg.version,
      generatedAt: new Date().toISOString().slice(0, 10),
      files: Object.fromEntries([...managedFiles.entries()].sort(([a], [b]) => a.localeCompare(b))),
    };
    ensureDir(path.dirname(manifestPath));
    fs.writeFileSync(manifestPath, JSON.stringify(payload, null, 2) + '\n');
    console.log(`  写入: .agents/.template-manifest.json（${managedFiles.size} 个托管文件）`);
  }

  function writeManagedText(dst, content, forceOverride = false) {
    const rel = path.relative(target, dst).split(path.sep).join('/');
    const exists = fs.existsSync(dst);
    const allowUpgrade = upgrade;
    if (exists && !force && !forceOverride && !allowUpgrade) {
      console.log(`  跳过(已存在): ${rel}`);
      recordManagedContent(dst, content);
      return;
    }
    if (exists && upgrade && !force && !dryRun) {
      const old = oldManifest?.files?.[rel];
      const current = sha256File(dst);
      const userModified = oldManifest && ((old && current !== old) || !old);
      if (userModified) {
        const conflict = dst + '.template-new';
        ensureDir(path.dirname(conflict));
        fs.writeFileSync(conflict, content, 'utf-8');
        console.log(`  ⚠ 保留自定义并写入新版本: ${rel}.template-new`);
        recordManagedContent(dst, content);
        return;
      }
    }
    console.log(`  ${exists && (force || forceOverride || allowUpgrade) ? '覆盖' : '写入'}: ${rel || dst}`);
    if (!dryRun) {
      ensureDir(path.dirname(dst));
      fs.writeFileSync(dst, content, 'utf-8');
    }
    recordManagedContent(dst, content);
  }

  function copyEntry(src, dst, forceOverride = false, managed = true) {
    if (!fs.existsSync(src)) return;
    if (fs.lstatSync(src).isSymbolicLink()) {
      console.warn(`  跳过符号链接: ${path.relative(root, src)}`);
      return;
    }
    try {
      if (fs.lstatSync(dst).isSymbolicLink()) {
        console.warn(`  跳过目标符号链接: ${path.relative(target, dst)}`);
        return;
      }
    } catch { /* dst does not exist yet */ }
    const stat = fs.statSync(src);
    if (stat.isDirectory()) {
      ensureDir(dst);
      for (const entry of fs.readdirSync(src)) {
        copyEntry(path.join(src, entry), path.join(dst, entry), forceOverride, managed);
      }
      return;
    }

    const rel = path.relative(target, dst).split(path.sep).join('/');
    const exists = fs.existsSync(dst);
    const allowUpgrade = upgrade && managed;
    if (exists && !force && !forceOverride && !allowUpgrade) {
      console.log(`  跳过(已存在): ${rel}`);
      if (managed) recordManaged(dst, src);
      return;
    }
    if (exists && upgrade && managed && !force && !dryRun) {
      const old = oldManifest?.files?.[rel];
      const current = sha256File(dst);
      const userModified = oldManifest && ((old && current !== old) || !old);
      if (userModified) {
        const conflict = dst + '.template-new';
        ensureDir(path.dirname(conflict));
        fs.copyFileSync(src, conflict);
        console.log(`  ⚠ 保留自定义并写入新版本: ${rel}.template-new`);
        recordManaged(dst, src);
        return;
      }
    }
    console.log(`  ${exists && (force || forceOverride || allowUpgrade) ? '覆盖' : '写入'}: ${rel || dst}`);
    if (!dryRun) {
      ensureDir(path.dirname(dst));
      fs.copyFileSync(src, dst);
    }
    if (managed) recordManaged(dst, src);
  }

  return {
    ensureDir,
    sha256: sha256File,
    writeTemplateManifest,
    writeManagedText,
    copyEntry,
  };
}
