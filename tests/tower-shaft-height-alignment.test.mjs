import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source=readFileSync(new URL("../js/starry-3d.js",import.meta.url),"utf8");
const start=source.indexOf("function addTower(");
const end=source.indexOf("function addCrystal(",start);
assert.notEqual(start,-1);assert.notEqual(end,-1);
const tower=source.slice(start,end);

test("tower lathed shaft uses the profile's local zero at the masonry plinth",()=>{
 assert.match(tower,/new THREE\.LatheGeometry\(shaftProfile,32\),materials\.wall,\[0,0\.48,0\]/);
 assert.doesNotMatch(tower,/new THREE\.LatheGeometry\(shaftProfile,32\),materials\.wall,\[0,height\/2\+0\.48,0\]/);
});

test("shaft top meets the existing cap and roof transition without changing tower height",()=>{
 assert.match(tower,/new THREE\.CylinderGeometry\(radius\*1\.12,radius\*1\.28,0\.18,24\),materials\.trim,\[0,height\+0\.56,0\]/);
 assert.match(tower,/const roofHeight=Math\.max\(0\.72,Math\.min\(height\*0\.3,radius\*1\.05\)\)/);
 assert.match(tower,/new THREE\.LatheGeometry\(spireProfile,48\),materials\.roof,\[0,height\+0\.64,0\]/);
});
