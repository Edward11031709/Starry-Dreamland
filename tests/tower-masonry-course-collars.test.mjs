import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../js/starry-3d.js",import.meta.url),"utf8");
const start=source.indexOf("function buildTowerShaftProfile(");
const end=source.indexOf("function addCrystal(",start);
assert.notEqual(start,-1);assert.notEqual(end,-1);
class Vector2{constructor(x,y){this.x=x;this.y=y;}}
const context={THREE:{Vector2}};
vm.runInNewContext(source.slice(start,end)+"\nthis.build=buildTowerShaftProfile;this.sample=sampleTowerShaftRadius;",context);

test("shaft course collars interpolate the actual tapered profile at normalized heights",()=>{
 for(const [r,h] of [[0.34,2.25],[0.84,3.8],[1.02,7.65]]){
  const p=context.build(r,h);
  for(const f of [0.24,0.58]){
   const y=h*f,actual=context.sample(p,y);
   assert.ok(actual>r*0.86&&actual<=r*1.015);
   const nearest=p.reduce((best,q)=>Math.abs(q.y-y)<Math.abs(best.y-y)?q:best,p[0]);
   assert.ok(Math.abs(actual-nearest.x)<r*0.025);
  }
  assert.equal(context.sample(p,0),r);
  assert.equal(context.sample(p,h),r*0.86);
 }
});

test("tower adds two subtle shaft collars aligned to its lathed masonry profile",()=>{
 const tower=source.slice(source.indexOf("function addTower("),source.indexOf("function addCrystal("));
 assert.match(tower,/shaftBands=\[0\.24,0\.58\]/);
 assert.match(tower,/sampleTowerShaftRadius\(shaftProfile,bandY\)/);
 assert.match(tower,/new THREE\.TorusGeometry\(bandRadius,Math\.max\(0\.012,radius\*0\.024\),6,48\)/);
 assert.equal((tower.match(/shaftBands=\[0\.24,0\.58\]/g)||[]).length,1);
});
