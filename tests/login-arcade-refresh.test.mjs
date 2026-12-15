import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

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
  assert.match(game, /反應/);
});

test("game instructions and park card describe the updated arcade loop", () => {
  assert.match(html, /42 秒內完成 18 波隨機星紋反應挑戰/);
  assert.match(html, /42 秒連續反應靶場/);
  assert.match(html, /ADULT_GAME_IDS=\["moon","cipher","orbit","shooting-range","mirror-house"\]/);
  assert.match(html, /KIDS_GAME_IDS=\["constellation","maze","child-connect","child-memory"\]/);
});


test("login mode UI toggles the nickname field and switches password autocomplete", () => {
  const ui = section("function login()", "function authMessage(");
  let rendered = "";
  const elements = {
    authNicknameWrap: { hidden: false },
    authNickname: { required: false },
    authPassword: { autocomplete: "", placeholder: "" },
    cloudSubmit: { textContent: "" },
    authMessage: { textContent: "", style: {} },
  };
  const buttons = ["login", "register"].map((mode) => ({
    dataset: { authMode: mode },
    setAttribute(name, value) { this[name] = value; },
  }));
  const context = vm.createContext({
    nav() {},
    header() {},
    shell(markup) { rendered = markup; },
    document: {
      getElementById(id) { return elements[id] || null; },
      querySelectorAll() { return buttons; },
    },
  });
  vm.runInContext(ui, context);
  context.login();
  assert.match(rendered, /id="authForm"/);
  assert.equal(elements.authNicknameWrap.hidden, true);
  assert.equal(elements.authNickname.required, false);
  assert.equal(elements.authPassword.autocomplete, "current-password");
  context.setAuthMode("register");
  assert.equal(elements.authNicknameWrap.hidden, false);
  assert.equal(elements.authNickname.required, true);
  assert.equal(elements.authPassword.autocomplete, "new-password");
  assert.equal(elements.cloudSubmit.textContent, "建立帳號");
  context.setAuthMode("login");
  assert.equal(elements.authNicknameWrap.hidden, true);
  assert.equal(elements.authNickname.required, false);
});

test("existing sign-in and signup handlers call Supabase Auth and load the returned player", async () => {
  const authHandlers = section("async function cloudLogin()", "function showPasswordRecovery()");
  const calls = { signIn: null, signUp: null, loaded: [] };
  let values = { email: "traveler@example.test", password: "correct-horse-battery", nickname: "" };
  const context = vm.createContext({
    cloudBusy: false,
    sb: {
      auth: {
        async signInWithPassword(args) {
          calls.signIn = args;
          return { data: { user: { id: "existing-player" } }, error: null };
        },
        async signUp(args) {
          calls.signUp = args;
          return { data: { session: { access_token: "mock-session" }, user: { id: "new-player" } }, error: null };
        },
      },
    },
    authFormValues() { return values; },
    async loadCloudPlayer(user, nicknameHint) { calls.loaded.push({ id: user.id, nicknameHint }); },
    authMessage() {},
    friendlyAuthError(error) { return String(error?.message || error); },
    authRedirectUrl() { return "https://example.test/"; },
  });
  vm.runInContext(authHandlers, context);
  await context.cloudLogin();
  assert.equal(JSON.stringify(calls.signIn), JSON.stringify({ email: values.email, password: values.password }));
  assert.equal(calls.loaded[0].id, "existing-player");
  values = { email: "new@example.test", password: "new-password-123", nickname: "星旅人" };
  await context.cloudRegister();
  assert.equal(calls.signUp.email, values.email);
  assert.equal(calls.signUp.password, values.password);
  assert.equal(calls.signUp.options.data.nickname, values.nickname);
  assert.equal(calls.signUp.options.emailRedirectTo, "https://example.test/");
  assert.equal(calls.loaded[1].id, "new-player");
  assert.equal(calls.loaded[1].nicknameHint, "星旅人");
  assert.equal(context.cloudBusy, false);
});
