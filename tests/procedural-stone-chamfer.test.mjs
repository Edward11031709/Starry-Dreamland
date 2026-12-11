import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source=readFileSync(new URL("../js/starry-3d.js",import.meta.url),"utf8");
const start=source.indexOf("function createPbrSurfaceMaps(");
const end=source.indexOf("function applyPattern(",start);
assert.ok(start>=0&&end>start,"PBR texture generator must remain discoverable");
const generator=source.slice(start,end);

test("stone albedo and height maps share deterministic hand-cut masonry contours",()=>{
 assert.ok(generator.includes('const handCutStone=kind==="stone"'));
 assert.ok(generator.includes("const points=["));
 assert.ok(generator.includes("seed(col,row+41)"));
 assert.ok(generator.includes("const traceStone=(target)=>"));
 assert.ok(generator.includes("color.save();traceStone(color);color.clip()"));
 assert.ok(generator.includes('traceStone(heightCtx);heightCtx.fillStyle="rgb(145,145,145)";heightCtx.fill()'));
 assert.ok(generator.includes('heightCtx.strokeStyle="rgb(178,178,178)"'));
});

test("hand-cut treatment is restricted to stone; paving keeps regular readable joints",()=>{
 assert.ok(generator.includes("if(handCutStone){"));
 assert.ok(generator.includes("Keep the walkway paving regular and readable underfoot"));
 assert.ok(generator.includes("heightCtx.strokeRect(x+2,y+2,colW-4,rowH-4)"));
 assert.ok(generator.includes("for(let fleck=0;fleck<22;fleck++)"));
});

test("stone albedo and height receive deterministic low-contrast mineral pigment washes",()=>{
 assert.ok(generator.includes("for(let wash=0;wash<4;wash++)"));
 assert.ok(generator.includes("const washPoints=[]"));
 assert.ok(generator.includes("const traceWash=target=>"));
 assert.ok(generator.includes('color.globalAlpha=0.035+seed(wash,col+113)*0.025'));
 assert.ok(generator.includes('heightCtx.fillStyle=wash%2?"rgba(38,38,38,0.055)":"rgba(235,235,235,0.06)"'));
 assert.ok(generator.includes("color.globalAlpha=1;color.restore();heightCtx.restore();"));
});
