# Spec Delta: <change-id>

> 本文件记录一次 change 对能力契约的增量修改。归档时合并进 `specs/<capability>.md`，并更新 `specs/INDEX.md`。

## Capability

<kebab-case 能力名，与 spec 文件名一致>

## ADDED Requirements

### Requirement: <需求名>

系统 SHALL <行为描述>。

#### Scenario: <场景名>

- GIVEN <前置条件>
- WHEN <触发>
- THEN <结果>

## MODIFIED Requirements

### Requirement: <需求名>

旧行为 → 新行为；说明为何修改。

## REMOVED Requirements

### Requirement: <需求名>

移除原因；迁移路径（若有）。

## 归档检查

- [ ] delta 已合并进 `specs/<capability>.md`
- [ ] `specs/INDEX.md` 已更新状态与归档时间
- [ ] change 目录已移入 `changes/archive/`（若采用归档目录）
