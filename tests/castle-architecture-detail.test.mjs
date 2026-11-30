import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../js/starry-3d.js", import.meta.url), "utf8");
const start = source.indexOf("function makeLancetArchCurve(");
const end = source.indexOf("function makeWindow(", start);
assert.notEqual(start, -1, "makeLancetArchCurve must exist");
assert.notEqual(end, -1, "makeLancetArchCurve must end before makeWindow");

class MockVector3 {
  constructor(x, y, z) { this.x = x; this.y = y; this.z = z; }
}
class MockCurve3 {
  constructor(points, closed, curveType) {
    this.points = points;
    this.closed = closed;
    this.curveType = curveType;
  }
}
const context = {
  THREE: { Vector3: MockVector3, CatmullRomCurve3: MockCurve3 }
};
vm.runInNewContext(`${source.slice(start, end)}\nthis.makeLancetArchCurve = makeLancetArchCurve;`, context);
const makeLancetArchCurve = context.makeLancetArchCurve;

test("lancet arch control points form a centred, symmetric pointed profile", () => {
  const curve = makeLancetArchCurve(2, 1.5, -4, 2.4, 3.2);
  assert.equal(curve.points.length, 7);
  assert.equal(curve.closed, false);
  assert.equal(curve.curveType, "centripetal");
  const [leftBase, leftSpring, leftShoulder, apex, rightShoulder, rightSpring, rightBase] = curve.points;
  assert.deepEqual([leftBase.x, leftBase.y, leftBase.z], [0.8, 1.5, -4]);
  assert.deepEqual([apex.x, apex.y, apex.z], [2, 4.7, -4]);
  assert.deepEqual([rightBase.x, rightBase.y, rightBase.z], [3.2, 1.5, -4]);
  assert.equal(leftSpring.x + rightSpring.x, 4);
  assert.equal(leftShoulder.x + rightShoulder.x, 4);
  assert.equal(leftSpring.y, rightSpring.y);
  assert.equal(leftShoulder.y, rightShoulder.y);
});

test("moon shrine uses a five-tier roof, shoji panels and a front stair", () => {
  const castleStart = source.indexOf("function buildCastle(");
  const castleEnd = source.indexOf("function buildObservatory(", castleStart);
  const castle = source.slice(castleStart, castleEnd);
  assert.match(castle, /const tiers=\[/);
  assert.match(castle, /function shojiPanels/);
  assert.match(castle, /function tierRoof/);
  assert.match(castle, /new THREE\.BoxGeometry\(1\.62,1\.7,0\.11\)/);
  assert.match(castle, /for\(let step=0;step<5;step\+\+\)/);
  assert.match(castle, /new THREE\.CatmullRomCurve3\(edgePoints,true/);
});
});

test("park threshold uses a torii, shimenawa and paper shide", () => {
  const gateStart = source.indexOf("function buildEntranceGate(");
  const gateEnd = source.indexOf("function buildTicketBooth(", gateStart);
  const gate = source.slice(gateStart, gateEnd);
  assert.match(gate, /MoonlitToriiEntrance/);
  assert.match(gate, /kasagi/);
  assert.match(gate, /ropeCurve/);
  assert.match(gate, /new THREE\.ShapeGeometry\(shape\)/);
  assert.match(gate, /for\(let step=0;step<4;step\+\+\)/);
  assert.match(gate, /new THREE\.TorusGeometry\(0\.78,0\.025,7,72\)/);
});
});
