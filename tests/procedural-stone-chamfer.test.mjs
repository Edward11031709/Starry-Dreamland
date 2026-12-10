import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source=readFileSync(new URL("../js/starry-3d.js",import.meta.url),"utf8");
const start=source.indexOf("function createPbrSurfaceMaps(");
const end=source.indexOf("function applyPattern(",start);
assert.ok(start>=0&&end>start,"PBR texture generator must remain discoverable");
const generator=source.slice(start,end);

test("stone albedo and height maps share deterministic hand-cut masonry contours",()=>{
 assert.match(generator,/const handCutStone=kind==="stone"/);
 assert.match(generator,/const points=[/);
 assert.match(generator,/seed\(col,row\+41\)/);
 assert.match(generator,/const traceStone=\(target\)=>/);
 assert.match(generator,/color\.save\(\);traceStone\(color\);color\.clip\(\)/);
 assert.match(generator,/traceStone\(heightCtx\);heightCtx\.fillStyle="rgb\(145,145,145\)";heightCtx\.fill\(\)/);
 assert.match(generator,/heightCtx\.strokeStyle="rgb\(178,178,178\)"/);
});

test("hand-cut treatment is restricted to stone; paving keeps regular readable joints",()=>{
 assert.match(generator,/if\(handCutStone\)\{/);
 assert.match(generator,/Keep the walkway paving regular and readable underfoot/);
 assert.match(generator,/heightCtx\.strokeRect\(x\+2,y\+2,colW-4,rowH-4\)/);
 assert.match(generator,/for\(let fleck=0;fleck<22;fleck\+\+\)/);
});
