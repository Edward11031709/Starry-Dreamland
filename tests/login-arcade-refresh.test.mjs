import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

function section(startMarker, endMarker) {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker, start);
  assert.notEqual(start, -1, "missing section start: " + startMarker);
  assert.notEqual(end, -1, "missing section end: " + endMarker);
  return html.slice(start, end);
}

test("login defaults to one concise sign-in form and hides registration-only nickname", () => {
  const login = section("function login()", "function authMessage(");
  assert.match(login, /id="authForm"/);
  assert.match(login, /id="authEmail"[^>]*required/);
  assert.match(login, /id="authPassword"[^>]*required/);
  assert.match(login, /id="authNicknameWrap" hidden/);
  assert.match(login, /id="cloudRetryRestore" type="button" hidden/);
  assert.match(login, /data-auth-mode="login"/);
  assert.match(login, /data-auth-mode="register"/);
  assert.match(login, /setAuthMode\("login"\)/);
});

test("mode switching requires nickname only for signup and submit routes to existing Supabase auth", () => {
  const mode = section("function setAuthMode(", "function authMessage(");
  assert.match(mode, /nickname\.required=register/);
  assert.match(mode, /wrap\.hidden=!register/);
  assert.match(mode, /new-password/);
  const delegated = section('document.addEventListener("submit"', 'document.addEventListener("click"');
  assert.match(delegated, /e\.target\.id==="authForm"/);
  assert.match(delegated, /if\(registering\)cloudRegister\(\);else cloudLogin\(\)/);
  assert.match(html, /sb\.auth\.signInWithPassword\(/);
  assert.match(html, /sb\.auth\.signUp\(/);
  assert.match(html, /sb\.auth\.resetPasswordForEmail\(/);
});

test("recovery retry action appears only for session or connection recovery errors", () => {
  const message = section("function authMessage(", "function authFormValues(");
  assert.match(message, /retry\.hidden=!/);
  assert.match(message, /恢復登入\|連線載入\|無法載入 Supabase/);
  assert.match(html, /b\.dataset\.authMode\)\{setAuthMode\(b\.dataset\.authMode\)/);
  assert.match(html, /cloudRetryRestore/);
});

test("reflex arcade game keeps its existing score id and adds short-session combo progression", () => {
  const game = section("function startShootingRange()", "function startMirrorHouse()");
  assert.match(game, /id:"shooting-range"/);
  assert.match(game, /targetCount=18/);
  assert.match(game, /seconds=42/);
  assert.match(game, /bestCombo/);
  assert.match(game, /speedBonus/);
  assert.match(game, /Math\.max\(900,1850-round\*48\)/);
  assert.match(game, /result\(score,status,"shooting-range"\)/);
  assert.match(game, /反應時間/);
});

test("game instructions and park card describe the updated arcade loop", () => {
  assert.match(html, /42 秒內完成 18 波隨機星紋反應挑戰/);
  assert.match(html, /42 秒連續反應靶場/);
  assert.match(html, /ADULT_GAME_IDS=\["moon","cipher","orbit","shooting-range","mirror-house"\]/);
  assert.match(html, /KIDS_GAME_IDS=\["constellation","maze","child-connect","child-memory"\]/);
});
