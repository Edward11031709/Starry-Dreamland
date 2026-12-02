import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source=readFileSync(new URL("../js/starry-3d.js",import.meta.url),"utf8");

function section(startMarker,endMarker){
  const start=source.indexOf(startMarker),end=source.indexOf(endMarker,start);
  assert.notEqual(start,-1,"missing section start: "+startMarker);
  assert.notEqual(end,-1,"missing section end: "+endMarker);
  return source.slice(start,end);
}

test("the ink-wash pass adds fine pigment to existing surface canvases in place",()=>{
  const finish=section("function applyInkWashFinish(","function createReflectionEnvironment(");
  assert.match(finish,/canvas\.getContext\("2d"\)/);
  assert.match(finish,/globalCompositeOperation="soft-light"/);
  assert.match(finish,/context\.quadraticCurveTo/);
  assert.match(finish,/material\.map\.needsUpdate=true/);
  assert.doesNotMatch(finish,/new THREE\.CanvasTexture/);
  assert.doesNotMatch(finish,/material\.(normalMap|roughnessMap|bumpMap)\s*=/);
});

test("the main park applies the pigment glaze to all six existing architectural surface materials",()=>{
  const environment=section("function buildEnvironment(scene) {","// A large connected floating island");
  for(const material of ["wall","roof","road","paving","top","wood"]){
    assert.match(environment,new RegExp("applyInkWashFinish\\(materials\\."+material+"\\,"));
  }
  assert.ok(environment.indexOf('applyInkWashFinish(materials.wall')>environment.indexOf('applyPattern(materials.wall'));
});
