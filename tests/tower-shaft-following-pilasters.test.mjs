import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source=readFileSync(new URL("../js/starry-3d.js",import.meta.url),"utf8");
const start=source.indexOf("function addTower(");
const end=source.indexOf("function addCrystal(",start);
assert.ok(start>=0&&end>start);
const tower=source.slice(start,end);

test("tower pilasters sample the shaft profile and use a restrained curved stone tube",()=>{
 assert.match(tower,/const pilasterFractions=\[0\.08,0\.25,0\.43,0\.61,0\.79,0\.94\]/);
 assert.match(tower,/sampleTowerShaftRadius\(shaftProfile,y\)\+radius\*0\.018/);
 assert.match(tower,/new THREE\.CatmullRomCurve3\(points\)/);
 assert.match(tower,/new THREE\.TubeGeometry\(pilaster,24,Math\.max\(0\.012,radius\*0\.018\),5,false\)/);
 assert.match(tower,/for\(let rib=0;rib<8;rib\+\+\)/);
 assert.doesNotMatch(tower,/const angle=rib\/12\*Math\.PI\*2,rr=radius\*0\.865/);
 assert.doesNotMatch(tower,/new THREE\.BoxGeometry\(0\.052,height\*0\.82,0\.068\)/);
});

test("pilaster styling does not alter ride or collision definitions",()=>{
 assert.match(tower,/buildTowerShaftProfile\(radius,height\)/);
 assert.match(tower,/new THREE\.LatheGeometry\(shaftProfile,32\)/);
 assert.match(tower,/const roofHeight=Math\.max\(0\.72,Math\.min\(height\*0\.3,radius\*1\.05\)\)/);
});
