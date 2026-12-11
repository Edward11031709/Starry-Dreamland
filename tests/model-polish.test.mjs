import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../js/starry-3d.js", import.meta.url), "utf8");

test("entrance and ticket booth gain banners, lantern strings and planters without new lights", () => {
  assert.match(source, /function addHangingBanner\(/);
  assert.match(source, /function addLanternString\(/);
  assert.match(source, /function addFlowerPlanter\(/);
  const helperStart = source.indexOf("function addLanternString(");
  const helperEnd = source.indexOf("function addFlowerPlanter(", helperStart);
  assert.doesNotMatch(source.slice(helperStart, helperEnd), /PointLight/);
  assert.match(source, /addHangingBanner\(gate,-3\.15/);
  assert.match(source, /addLanternString\(booth/);
  assert.match(source, /BeveledEntranceWingPanel/);
});

test("central plaza uses a flush radial star-stone medallion", () => {
  assert.match(source, /function makeRadialPlazaTexture\(/);
  assert.match(source, /RadialStarStonePlaza/);
  assert.match(source, /medallion\.position\.set\(0,0\.872,0\)/);
});

test("every outfit has a distinct motif and silhouette without new appearance keys", () => {
  for (const motif of ["star", "moon", "wave", "crystal", "shield", "laurel"]) {
    assert.match(source, new RegExp(`motif:"${motif}"`));
  }
  for (const id of ["wanderer", "moon-priestess", "nebula-prince", "crystal-witch", "astral-knight", "celestial-guardian"]) {
    assert.match(source, new RegExp(`outfitId==="${id}"|"${id}":\\{robe`));
  }
  const buildStart = source.indexOf("function buildPlayer(");
  const buildEnd = source.indexOf("function mount(", buildStart);
  const buildPlayer = source.slice(buildStart, buildEnd);
  const appearanceBlock = buildPlayer.match(/const appearance=\{([\s\S]*?)\};/)[1];
  assert.deepEqual(
    [...appearanceBlock.matchAll(/^\s+(\w+):/gm)].map((m) => m[1]),
    ["hairStyle", "hairColor", "skinTone", "accentColor"]
  );
});

test("walk cycle swings arms and legs in opposition and eases back to rest", () => {
  const start = source.indexOf("function animatePlayerWalk(");
  const end = source.indexOf("function buildEntranceGate(", start);
  const context = vm.createContext({});
  vm.runInContext(source.slice(start, end), context);
  const limb = () => ({ rotation: { x: 0, z: 0 } });
  const player = {
    userData: {
      walkPhase: 0,
      walkAmount: 0,
      limbs: { armL: limb(), armR: limb(), legL: limb(), legR: limb() },
      headRig: limb(),
    },
  };
  for (let i = 0; i < 30; i++) context.animatePlayerWalk(player, 1 / 60, true, 1);
  const { armL, armR, legL, legR } = player.userData.limbs;
  assert.ok(Math.abs(armL.rotation.x) > 0.05, "arms swing while walking");
  assert.ok(Math.sign(armL.rotation.x) === -Math.sign(armR.rotation.x), "arms oppose");
  assert.ok(Math.sign(legL.rotation.x) === -Math.sign(legR.rotation.x), "legs oppose");
  assert.ok(Math.sign(armL.rotation.x) === -Math.sign(legL.rotation.x), "arm opposes same-side leg");
  for (let i = 0; i < 120; i++) context.animatePlayerWalk(player, 1 / 60, false, 1);
  assert.ok(player.userData.walkAmount < 0.01, "walk amount eases to rest");
});

test("local, remote and preview players share the walk animator", () => {
  assert.match(source, /animatePlayerWalk\(player,delta,moving/);
  assert.match(source, /animatePlayerWalk\(entry\.model,delta,remoteDistance>0\.06/);
  assert.match(source, /animatePlayerWalk\(preview\.model,0\.016,false\)/);
  assert.match(source, /player\.userData\.limbs=limbs/);
});
