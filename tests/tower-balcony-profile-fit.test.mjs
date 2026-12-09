import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const source=readFileSync(new URL("../js/starry-3d.js",import.meta.url),"utf8");
const start=source.indexOf("function addTower("),end=source.indexOf("function addCrystal(",start);
assert.notEqual(start,-1);assert.notEqual(end,-1);
const tower=source.slice(start,end);
test("balcony ring and balusters derive radial placement from the sculpted shaft profile",()=>{
 assert.ok(tower.includes("const balconyY=height*0.76"));
 assert.ok(tower.includes("sampleTowerShaftRadius(shaftProfile,balconyY)"));
 assert.ok(tower.includes("balconyShaftRadius+radius*0.035"));
 assert.ok(tower.includes("TorusGeometry(balconyRadius,0.045,8,48)"));
 assert.ok(tower.includes("rr=balconyRadius-radius*0.012"));
 assert.ok(!tower.includes("rr=radius*0.97"));
});
