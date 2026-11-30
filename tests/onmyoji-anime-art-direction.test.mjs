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

test("the visual direction is a dark Japanese spirit shrine rather than a western cathedral",()=>{
  const castle=section("function buildCastle(scene,materials){","function buildObservatory(");
  const gate=section("function buildEntranceGate(scene,materials){","function buildTicketBooth(");
  assert.match(castle,/const tiers=\[/);
  assert.match(castle,/shojiPanels/);
  assert.match(castle,/tierRoof/);
  assert.match(castle,/title:"月見神域"/);
  assert.match(gate,/MoonlitToriiEntrance/);
  assert.match(gate,/Shimenawa|ropeCurve/);
  assert.match(gate,/new THREE\.ShapeGeometry\(shape\)/);
  assert.doesNotMatch(castle,/makeLancetArchCurve|Cathedral gable|pointed double-lancet/i);
});

test("the sakura canopy is layered, softly coloured and batched with instanced meshes",()=>{
  const tree=section("function createTree(parent,x,z,scale,materials){","function makeIsland(");
  assert.match(tree,/MoonlitSakuraTree/);
  assert.match(tree,/new THREE\.InstancedMesh\(blossomGeometry,blossomMaterial,34\)/);
  assert.match(tree,/0xe5bfdc/);
  assert.match(tree,/0xd6c4eb/);
  assert.match(tree,/branches\.instanceMatrix\.needsUpdate=true/);
  assert.doesNotMatch(tree,/new THREE\.DodecahedronGeometry/);
});

test("painted pigment finish preserves the independent PBR map workflow",()=>{
  const finish=section("function applyOnmyojiPaintedFinish(","function createReflectionEnvironment(");
  assert.match(finish,/globalCompositeOperation="soft-light"/);
  assert.match(finish,/new THREE\.CanvasTexture\(canvas\)/);
  assert.match(finish,/material\.bumpMap=bumpMap/);
  assert.match(finish,/material\.map=texture/);
  const environment=section("function buildEnvironment(scene) {","function createParkMotes(");
  assert.match(environment,/applyOnmyojiPaintedFinish\(materials\.wall/);
  assert.match(environment,/applyOnmyojiPaintedFinish\(materials\.roof/);
  assert.match(environment,/applyOnmyojiPaintedFinish\(materials\.wood/);
  assert.match(environment,/applyOnmyojiPaintedFinish\(materials\.paving/);
});

test("the park contains a moon disc and layered spirit mist while retaining the deep night palette",()=>{
  const environment=section("function buildEnvironment(scene) {","function createParkMotes(");
  assert.match(environment,/MoonlitShrineMoon/);
  assert.match(environment,/new THREE\.SphereGeometry\(7\.2,48,32\)/);
  assert.match(environment,/Moonlit/S);
  assert.match(environment,/const mist=new THREE\.Mesh/);
  assert.match(environment,/0x8d7fae/);
});

test("traveller proportions and costume use anime eyes and Japanese layered garments",()=>{
  const avatar=section("function buildPlayer(scene,avatarId=\"wanderer\",customization={}){","function mountAvatarPreview(");
  assert.match(avatar,/const headScale=0\.98/);
  assert.match(avatar,/SphereGeometry\(0\.064,28,20\),eyeWhite/);
  assert.match(avatar,/SphereGeometry\(0\.043,24,18\),iris/);
  assert.match(avatar,/CylinderGeometry\(0\.105,0\.24,0\.52,24,3,true\)/);
  assert.match(avatar,/Crossed haori lapels/);
  assert.match(avatar,/drapeFoldCount=4/);
  assert.match(avatar,/appearance\.hairStyle/);
  assert.match(avatar,/appearance\.hairColor/);
  assert.match(avatar,/appearance\.skinTone/);
  assert.match(avatar,/appearance\.accentColor/);
});

test("the new art pass adds no fake visitors and does not change avatar persistence keys",()=>{
  assert.doesNotMatch(source,/id:"[^"]*(?:npc|townsfolk|villager)/i);
  const avatar=section("function buildPlayer(scene,avatarId=\"wanderer\",customization={}){","function mountAvatarPreview(");
  for(const key of ["hairStyle","hairColor","skinTone","accentColor","avatarType"])assert.match(avatar,new RegExp(key));
  assert.doesNotMatch(avatar,/supabase|\.from\(|insert\(|update\(/i);
});
