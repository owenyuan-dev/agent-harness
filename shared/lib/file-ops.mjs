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

  function pruneRemovedManagedFiles() {
    const removed = [];
    const preserved = [];
    if (!upgrade || !oldManifest?.files || typeof oldManifest.files !== 'object') {
      return { removed, preserved };
    }
    const targetAbs = path.resolve(target);
    let realTarget;
    try {
      realTarget = fs.realpathSync(targetAbs);
    } catch {
      return { removed, preserved };
    }
    const realAgents = path.join(realTarget, '.agents');
    const isInsideRealTarget = (p) => p === realTarget || p.startsWith(realTarget + path.sep);

    for (const [rawRel, oldHash] of Object.entries(oldManifest.files)) {
      const candidate = String(rawRel).replace(/\\/g, '/');
      const abs = path.resolve(targetAbs, candidate);
      if (!abs.startsWith(targetAbs + path.sep)) continue;
      const normRel = path.relative(targetAbs, abs).split(path.sep).join('/');
      if (!normRel || normRel === '..' || normRel.startsWith('../')) continue;
      if (managedFiles.has(normRel)) continue;
      if (!fs.existsSync(abs)) continue;
      try {
        if (fs.lstatSync(abs).isSymbolicLink() || !fs.statSync(abs).isFile()) continue;
        const realDir = fs.realpathSync(path.dirname(abs));
        if (!isInsideRealTarget(realDir)) {
          console.warn(`  ⚠ 跳过越界符号链接目录内的文件: ${normRel}`);
          continue;
        }
      } catch {
        continue;
      }
      const currentHash = sha256File(abs);
      if (currentHash !== oldHash && !force) {
        console.log(`  ⚠ 上游已移除但本地已自定义，保留: ${normRel}`);
        preserved.push(normRel);
        continue;
      }
      console.log(`  清理已废弃托管文件: ${normRel}`);
      removed.push(normRel);
      if (!dryRun) {
        fs.rmSync(abs, { force: true });
        let dir = path.dirname(abs);
        while (dir.startsWith(targetAbs + path.sep) && dir !== targetAbs) {
          try {
            const realDir = fs.realpathSync(dir);
            if (!isInsideRealTarget(realDir) || realDir === realTarget || realDir === realAgents) break;
            if (fs.readdirSync(realDir).length === 0) {
              fs.rmdirSync(realDir);
              dir = path.dirname(dir);
            } else {
              break;
            }
          } catch {
            break;
          }
        }
      }
    }
    return { removed, preserved };
  }

  return {
    ensureDir,
    sha256: sha256File,
    writeTemplateManifest,
    writeManagedText,
    copyEntry,
    pruneRemovedManagedFiles,
  };
}
