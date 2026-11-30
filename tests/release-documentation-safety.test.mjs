import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pages = readFileSync(new URL("../.github/workflows/pages.yml", import.meta.url), "utf8");
const ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
const guide = readFileSync(new URL("../docs/GITHUB_PAGES_DEPLOYMENT_zh-TW.md", import.meta.url), "utf8");
const checklist = readFileSync(new URL("../docs/RELEASE_CHECKLIST_zh-TW.md", import.meta.url), "utf8");
const agent = readFileSync(new URL("../AGENT.md", import.meta.url), "utf8");

function triggerBlock(source) {
  const match = source.match(/^on:\n([\s\S]*?)(?=^permissions:)/m);
  assert.ok(match, "workflow must declare an on: block before permissions");
  return match[1];
}

test("production Pages workflow is manual-dispatch only", () => {
  const triggers = triggerBlock(pages);
  assert.match(triggers, /^  workflow_dispatch:/m);
  assert.doesNotMatch(triggers, /^  (?:push|pull_request|schedule|workflow_run):/m);
  assert.match(triggers, /approved_commit_sha:[\s\S]*?type: string/);
  assert.match(triggers, /confirm_release:[\s\S]*?default: false/);
  assert.match(pages, /github\.event_name == 'workflow_dispatch'/);
  assert.match(pages, /github\.ref == 'refs\/heads\/main'/);
  assert.match(pages, /github\.actor == 'Edward11031709'/);
  assert.match(pages, /inputs\.confirm_release == true/);
  assert.match(pages, /inputs\.approved_commit_sha == github\.sha/);
  assert.doesNotMatch(pages, /github\.event_name == 'push'/);
});

test("development CI validates PRs and dev/feature pushes without Pages deployment permissions", () => {
  const triggers = triggerBlock(ci);
  assert.match(triggers, /^  pull_request:/m);
  assert.match(triggers, /^  push:/m);
  assert.match(triggers, /'dev\/\*\*'/);
  assert.match(triggers, /'feature\/\*\*'/);
  assert.doesNotMatch(ci, /actions\/deploy-pages/);
  assert.doesNotMatch(ci, /^\s+pages:\s*write/m);
  assert.doesNotMatch(ci, /^\s+id-token:\s*write/m);
  assert.doesNotMatch(ci, /name:\s*production/);
});

test("the two workflows are separated by responsibility", () => {
  assert.match(ci, /node --test tests\/\*\.test\.mjs/);
  assert.match(pages, /actions\/deploy-pages@/);
  assert.doesNotMatch(triggerBlock(pages), /^  push:/m);
});

test("agent and release documents prohibit automation from merging or publishing", () => {
  assert.match(agent, /不得合併 PR、推送.{0,12}main.{0,30}觸發 production workflow/);
  assert.match(agent, /正式發布只有在使用者檢查並明確批准指定 commit SHA 後/);
  assert.match(guide, /正式發布：只允許使用者手動觸發/);
  assert.match(guide, /自動化不得合併/);
  assert.match(checklist, /正式發布（只能由使用者手動執行）/);
});

test("release guides never instruct direct uploads or auto publication", () => {
  assert.doesNotMatch(guide, /Add file\s*→\s*Upload files/);
  assert.doesNotMatch(guide, /push.*main.*部署/i);
  assert.match(checklist, /自動化只更新開發分支／PR；沒有合併 PR、推送 main 或觸發 production workflow/);
});
