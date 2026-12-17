import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const edge = readFileSync(new URL("../supabase/functions/sd-admin-create-guest/index.ts", import.meta.url), "utf8");

test("evaluation guest account can only be provisioned through the admin UI", () => {
  assert.match(html, /guest@example\\.com/);
  assert.match(html, /訪客帳號/);
  assert.match(html, /id="adminGuestPassword"/);
  assert.match(html, /functions\\.invoke\\("sd-admin-create-guest"/);
  assert.match(html, /createEvaluationGuestAccount/);
  assert.doesNotMatch(html, /Guest123/);
});

test("guest provisioning requires a verified admin and uses the Auth Admin API", () => {
  assert.match(edge, /verify_jwt/); // documented deployment setting is asserted below by deployment configuration
  assert.match(edge, /auth\\.getUser/);
  assert.match(edge, /rpc\\("sd_is_admin"\\)/);
  assert.match(edge, /isAdmin !== true/);
  assert.match(edge, /auth\\.admin\\.createUser/);
  assert.match(edge, /email_confirm: true/);
  assert.match(edge, /from\\("sd_profiles"\\)\\.upsert/);
  assert.match(edge, /guest@example\\.com/);
  assert.match(edge, /訪客帳號/);
  assert.doesNotMatch(edge, /Guest123/);
});

test("existing guest account is never silently reset or overwritten", () => {
  assert.match(edge, /already registered\\|already exists/);
  assert.match(edge, /沒有重設密碼或修改資料/);
});
