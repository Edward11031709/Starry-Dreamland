import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const workflow = readFileSync(new URL("../.github/workflows/pages.yml", import.meta.url), "utf8");
const deploy = workflow.slice(workflow.indexOf("\n  deploy:"));
const guide = readFileSync(new URL("../docs/GITHUB_PAGES_DEPLOYMENT_zh-TW.md", import.meta.url), "utf8");
const checklist = readFileSync(new URL("../docs/RELEASE_CHECKLIST_zh-TW.md", import.meta.url), "utf8");

test("PRs validate but do not directly publish the public site", () => {
  assert.match(workflow, /pull_request:\s*\n\s*branches:\s*\[main\]/);
  assert.match(deploy, /needs:\s*validate/);
  assert.match(deploy, /github\.event_name == 'push'/);
  assert.match(deploy, /github\.ref == 'refs\/heads\/main'/);
  assert.match(deploy, /github\.actor == 'Edward11031709'/);
});

test("routine publishing is limited to owner pushes on main after validation", () => {
  assert.match(workflow, /push:\s*\n\s*branches:\s*\[main\]/);
  assert.match(deploy, /github\.event_name == 'push'[\s\S]*github\.actor == 'Edward11031709'/);
  assert.match(deploy, /needs:\s*validate/);
});

test("manual redeployment remains owner-confirmed and main-only", () => {
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(deploy, /github\.event_name == 'workflow_dispatch'/);
  assert.match(deploy, /github\.ref == 'refs\/heads\/main'/);
  assert.match(deploy, /inputs\.confirm_release == true/);
  assert.match(deploy, /environment:\s*\n\s*name:\s*production/);
});

test("documents distinguish routine updates from major changes requiring user acceptance", () => {
  assert.match(guide, /日常低風險更新/);
  assert.match(guide, /重大變更/);
  assert.match(guide, /明確批准/);
  assert.match(checklist, /重大變更（必須先人工測試）/);
  assert.match(checklist, /使用者明確批准/);
});

test("release guides never instruct direct uploads or commits to main", () => {
  assert.doesNotMatch(guide, /Add file\s*→\s*Upload files/);
  assert.doesNotMatch(guide, /Commit changes[\s\S]{0,80}main/);
  assert.doesNotMatch(checklist, /上傳至 main 分支根目錄/);
});
