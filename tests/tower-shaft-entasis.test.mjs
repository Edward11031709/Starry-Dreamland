import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../js/starry-3d.js",import.meta.url),"utf8");
const start=source.indexOf("function buildTowerShaftProfile(");
const end=source.indexOf("function addTower(",start);
assert.notEqual(start,-1,"tower shaft profile helper must exist");
assert.notEqual(end,-1,"shaft profile helper must precede addTower");
class Vector2{constructor(x,y){this.x=x;this.y=y;}}
const context={THREE:{Vector2}};
vm.runInNewContext(source.slice(start,end)+"\nthis.buildTowerShaftProfile=buildTowerShaftProfile;",context);
const build=context.buildTowerShaftProfile;

test("tower shaft profile preserves foot and crown radii with restrained entasis",()=>{
 for(const [radius,height] of [[0.34,2.25],[0.84,3.8],[0.9,4],[1.02,7.65]]){
  const profile=build(radius,height);
  assert.equal(profile.length,25);
  assert.equal(profile[0].x,radius);
  assert.equal(profile[0].y,0);
  assert.equal(profile.at(-1).x,radius*0.86);
  assert.equal(profile.at(-1).y,height);
  assert.ok(Math.max(...profile.map(p=>p.x))<=radius*1.015+1e-9);
  for(let i=1;i<profile.length;i++){
   assert.ok(profile[i].y>profile[i-1].y,"shaft samples ascend");
   assert.ok(profile[i].x>0&&Number.isFinite(profile[i].x),"radius remains positive and finite");
  }
 }
});

test("tower shaft uses a shared lathed masonry profile rather than a straight cylinder",()=>{
 const tower=source.slice(source.indexOf("function addTower("),source.indexOf("function addCrystal("));
 assert.match(tower,/const shaftProfile=buildTowerShaftProfile\(radius,height\)/);
 assert.match(tower,/new THREE\\.LatheGeometry\(shaftProfile,32\)/);
 assert.doesNotMatch(tower,/CylinderGeometry\(radius\*0\.86,radius,height,32,3\)/);
});
