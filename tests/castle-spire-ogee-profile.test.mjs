import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../js/starry-3d.js",import.meta.url),"utf8");
const start=source.indexOf("function buildTowerSpireProfile(");
const end=source.indexOf("function addTower(",start);
assert.notEqual(start,-1,"tower spire profile helper must exist");
assert.notEqual(end,-1,"profile helpers must precede addTower");

class Vector2 { constructor(x,y){this.x=x;this.y=y;} }
const context={THREE:{Vector2}};
vm.runInNewContext(source.slice(start,end)+"\nthis.buildTowerSpireProfile=buildTowerSpireProfile;this.sampleTowerSpireRadius=sampleTowerSpireRadius;",context);
const build=context.buildTowerSpireProfile,sample=context.sampleTowerSpireRadius;

test("ogee spire profile is dense, monotonic and bounded for corner and focal towers",()=>{
 for(const [radius,height] of [[0.84,0.72],[0.9,1.2],[1.02,2.295]]){
  const profile=build(radius,height);
  assert.equal(profile.length,33,"eight control spans sampled at four intervals");
  assert.equal(profile[0].x,radius*1.28);
  assert.equal(profile[0].y,0);
  assert.equal(profile.at(-1).x,0);
  assert.equal(profile.at(-1).y,height);
  for(let i=1;i<profile.length;i++){
   assert.ok(profile[i].y>profile[i-1].y,"height samples strictly ascend");
   assert.ok(profile[i].x<=profile[i-1].x+1e-9,"radius tapers without bulging");
   assert.ok(profile[i].x>=0&&Number.isFinite(profile[i].x),"radius stays finite and nonnegative");
  }
 }
});

test("profile sampling returns matching radii at collars and interpolates safely",()=>{
 const profile=build(1,2);
 for(const fraction of [0,0.08,0.36,0.68,0.90,1]){
  const radius=sample(profile,2*fraction);
  assert.ok(Number.isFinite(radius)&&radius>=0&&radius<=1.28);
 }
 assert.equal(sample(profile,0),1.28);
 assert.equal(sample(profile,2),0);
});
