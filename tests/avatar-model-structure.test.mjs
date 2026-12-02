import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../js/starry-3d.js", import.meta.url), "utf8");
const helperStart = source.indexOf("function createTaperedHairLockGeometry(");
const start = source.indexOf("function buildPlayer(");
const end = source.indexOf("\n\n\nfunction mount(", start);
assert.notEqual(helperStart, -1, "tapered hair geometry helper must exist");
assert.notEqual(start, -1, "buildPlayer must exist");
assert.notEqual(end, -1, "buildPlayer must end before mount");
const hairGeometryHelper = source.slice(helperStart, start);

class MockTransform {
  set(x, y, z) { this.x = x; this.y = y; this.z = z; }
  setScalar(value) { this.x = value; this.y = value; this.z = value; }
}

class MockGroup {
  constructor() {
    this.children = [];
    this.position = new MockTransform();
    this.scale = new MockTransform();
    this.rotation = { x: 0, y: 0, z: 0 };
    this.userData = {};
  }
  add(child) { child.parent = this; this.children.push(child); }
  traverse(callback) {
    callback(this);
    this.children.forEach(child => child.traverse ? child.traverse(callback) : callback(child));
  }
}

class MockMesh extends MockGroup {
  constructor(geometry, material) {
    super();
    this.geometry = geometry;
    this.material = material;
    this.isMesh = true;
    this.frustumCulled = true;
  }
}

class MockGeometry {
  constructor(type, args) {
    this.type = type;
    this.args = args;
  }
}

class MockMaterial {
  constructor(options) { Object.assign(this, options); }
}

class MockColor {
  constructor(value) { this.value = value; }
}

class MockVector3 {
  constructor(x=0,y=0,z=0) { this.x=x; this.y=y; this.z=z; }
  clone() { return new MockVector3(this.x,this.y,this.z); }
  set(x,y,z) { this.x=x; this.y=y; this.z=z; return this; }
  lengthSq() { return this.x*this.x+this.y*this.y+this.z*this.z; }
  dot(vector) { return this.x*vector.x+this.y*vector.y+this.z*vector.z; }
  normalize() {
    const length=Math.sqrt(this.lengthSq());
    if(length>0){this.x/=length;this.y/=length;this.z/=length;}
    return this;
  }
  crossVectors(a,b) {
    this.x=a.y*b.z-a.z*b.y;
    this.y=a.z*b.x-a.x*b.z;
    this.z=a.x*b.y-a.y*b.x;
    return this;
  }
  addScaledVector(vector,scale) {
    this.x+=vector.x*scale;this.y+=vector.y*scale;this.z+=vector.z*scale;
    return this;
  }
}

class MockCatmullRomCurve3 {
  constructor(points) { this.points=points; }
  getPoint(t) {
    const scaled=Math.max(0,Math.min(1,t))*(this.points.length-1);
    const index=Math.min(this.points.length-2,Math.floor(scaled));
    const alpha=scaled-index;
    const a=this.points[index],b=this.points[index+1];
    return new MockVector3(
      a.x+(b.x-a.x)*alpha,
      a.y+(b.y-a.y)*alpha,
      a.z+(b.z-a.z)*alpha
    );
  }
  getTangent(t) {
    const scaled=Math.max(0,Math.min(1,t))*(this.points.length-1);
    const index=Math.min(this.points.length-2,Math.floor(scaled));
    const a=this.points[index],b=this.points[index+1];
    return new MockVector3(b.x-a.x,b.y-a.y,b.z-a.z).normalize();
  }
}

class MockFloat32BufferAttribute {
  constructor(array,itemSize) {
    this.array=array;
    this.itemSize=itemSize;
    this.count=array.length/itemSize;
  }
}

class MockBufferGeometry {
  constructor() {
    this.attributes={};
    this.index=[];
    this.userData={};
    this.normalsComputed=false;
  }
  setAttribute(name,attribute) { this.attributes[name]=attribute; }
  setIndex(index) { this.index=index; }
  computeVertexNormals() { this.normalsComputed=true; }
}

class MockShape {
  constructor() { this.commands = []; }
  moveTo(...args) { this.commands.push(["moveTo", ...args]); }
  lineTo(...args) { this.commands.push(["lineTo", ...args]); }
  quadraticCurveTo(...args) { this.commands.push(["quadraticCurveTo", ...args]); }
  closePath() { this.commands.push(["closePath"]); }
}

const THREE = new Proxy({
  Group: MockGroup,
  Mesh: MockMesh,
  MeshStandardMaterial: MockMaterial,
  MeshPhysicalMaterial: MockMaterial,
  MeshToonMaterial: MockMaterial,
  MeshBasicMaterial: MockMaterial,
  DataTexture: MockGeometry,
  Color: MockColor,
  Shape: MockShape,
  Vector3: MockVector3,
  CatmullRomCurve3: MockCatmullRomCurve3,
  BufferGeometry: MockBufferGeometry,
  Float32BufferAttribute: MockFloat32BufferAttribute
}, {
  get(target, property) {
    if (property in target) return target[property];
    return class extends MockGeometry {
      constructor(...args) { super(String(property), args); }
    };
  }
});

function makeMaterial(color, roughness = 0.72, metalness = 0.12, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

function addMesh(parent, geometry, material, position, scale, cast = true, receive = true) {
  const mesh = new THREE.Mesh(geometry, material);
  if (position) mesh.position.set(position[0], position[1], position[2]);
  if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

const context = { THREE, makeMaterial, addMesh };
vm.runInNewContext(`${hairGeometryHelper}\n${source.slice(start, end)}\nthis.buildPlayer = buildPlayer;\nthis.createTaperedHairLockGeometry = createTaperedHairLockGeometry;`, context);
const buildPlayer = context.buildPlayer;
const createTaperedHairLockGeometry = context.createTaperedHairLockGeometry;

test("tailored robe builds four low-profile fabric folds that follow its sculpted profile",()=>{
  const scene=new MockGroup();
  const player=buildPlayer(scene,"wanderer",{});
  const robeBody=player.children.find(child=>child.geometry?.type==="LatheGeometry");
  assert.ok(robeBody,"tailored robe body should exist");
  assert.equal(robeBody.userData.drapeFoldCount,4);
  assert.ok(
    player.children.filter(child=>child.geometry?.type==="TubeGeometry").length>=4,
    "curved fabric folds should be attached to the avatar"
  );
  assert.equal(player.userData.appearance.hairStyle,"long");
});

test("all existing hairstyle options build refined strands without changing appearance keys", () => {
  const expectedStrands = new Map([
    ["long", 8],
    ["short", 7],
    ["twin", 8],
    ["hood", 6]
  ]);
  const expectedHairLocks = new Map([
    ["long", 3],
    ["short", 3],
    ["twin", 2],
    ["hood", 0]
  ]);

  for (const [hairStyle, expectedCount] of expectedStrands) {
    const scene = new MockGroup();
    const player = buildPlayer(scene, "wanderer", { appearance: { hairStyle } });

    assert.equal(scene.children[0], player, `${hairStyle} avatar should be attached to the scene`);
    assert.equal(player.userData.appearance.hairStyle, hairStyle);
    assert.equal(player.userData.hairStrandCount, expectedCount);
    assert.equal(player.userData.hairLockCount, expectedHairLocks.get(hairStyle));
    const hairLocks = [];
    player.traverse(object => { if (object.userData?.taperedHairLock) hairLocks.push(object); });
    assert.equal(hairLocks.length, expectedHairLocks.get(hairStyle));
    assert.ok(hairLocks.every(lock => {
      const geometry=lock.geometry;
      const positions=geometry.attributes.position.array;
      const start=geometry.userData.hairLockStart;
      const end=geometry.userData.hairLockEnd;
      const first=positions.slice(0,3);
      const tipOffset=14*9*3;
      const tip=positions.slice(tipOffset,tipOffset+3);
      const radius=(point,center)=>Math.hypot(
        point[0]-center[0],point[1]-center[1],point[2]-center[2]
      );
      return geometry.userData.taperedHairLock &&
        geometry.userData.hairLockTipScale === 0.035 &&
        geometry.userData.hairLockFrameMode === "parallel-transport" &&
        geometry.userData.hairLockClosedEnds === true &&
        geometry.attributes.position.count === 15 * 9 + 2 &&
        geometry.index.length === 14 * 8 * 6 + 8 * 6 &&
        geometry.index.includes(geometry.userData.hairLockBaseCapVertexIndex) &&
        geometry.index.includes(geometry.userData.hairLockTipCapVertexIndex) &&
        positions.every(Number.isFinite) &&
        geometry.normalsComputed &&
        radius(tip,end) < radius(first,start) * 0.05;
    }), `${hairStyle} tapered hair locks should have smooth, indexed geometry and a narrowed tip`);
    assert.equal(player.userData.faceLashCount, 2, `${hairStyle} avatar should include two fine upper lashes`);
    assert.ok(player.userData.animeMaterialCount > 10, "avatar surfaces should use cel-shaded materials");
    assert.ok(player.userData.animeOutlineCount >= 4, "main outfit and head silhouette should have ink contours");
    const toonMeshes = [];
    player.traverse(object => { if (object.isMesh) toonMeshes.push(object); });
    assert.ok(toonMeshes.some(object => object.material instanceof MockMaterial && object.material.gradientMap),
      "avatar must contain MeshToonMaterial surfaces");
    assert.ok(player.children.length > 0, `${hairStyle} avatar should contain model geometry`);
  }
});



test("tapered hair locks keep a stable frame through near-vertical bends and close both ends",()=>{
  const geometry=createTaperedHairLockGeometry(THREE,[
    [0,0,0],[0,0,1],[0.2,1,1.9],[0.8,2,2.0],[1.1,3,1.3]
  ],0.05,0.026,14,8);
  const positions=geometry.attributes.position.array;
  const ringSize=9;
  const ringCount=15;
  let previousSide=null;
  let minimumAdjacentDot=1;
  for(let ring=0;ring<ringCount;ring++){
    const center=[0,0,0];
    for(let j=0;j<8;j++){
      const offset=(ring*ringSize+j)*3;
      center[0]+=positions[offset]/8;
      center[1]+=positions[offset+1]/8;
      center[2]+=positions[offset+2]/8;
    }
    const first=ring*ringSize*3;
    const side=[
      positions[first]-center[0],
      positions[first+1]-center[1],
      positions[first+2]-center[2]
    ];
    const length=Math.hypot(...side);
    assert.ok(length>0&&Number.isFinite(length),"each ring should have a finite cross-section");
    const unit=side.map(value=>value/length);
    if(previousSide){
      const dot=unit[0]*previousSide[0]+unit[1]*previousSide[1]+unit[2]*previousSide[2];
      minimumAdjacentDot=Math.min(minimumAdjacentDot,dot);
    }
    previousSide=unit;
  }
  assert.ok(minimumAdjacentDot>0.2,
    "cross-section orientation should not abruptly roll between neighbouring rings");
  assert.equal(geometry.userData.hairLockFrameMode,"parallel-transport");
  assert.equal(geometry.userData.hairLockClosedEnds,true);
  assert.equal(geometry.attributes.position.count,15*9+2);
  assert.equal(geometry.index.length,14*8*6+8*6);
  assert.ok(geometry.index.includes(geometry.userData.hairLockBaseCapVertexIndex));
  assert.ok(geometry.index.includes(geometry.userData.hairLockTipCapVertexIndex));
  assert.ok(positions.every(Number.isFinite),"all generated vertices should be finite");
});

test("five traveler types receive distinct sculpted face profiles without changing saved appearance keys", () => {
  const expectedShapes = new Map([
    ["wanderer", "balanced-oval"],
    ["mage", "slender-oval"],
    ["knight", "defined-jaw"],
    ["priest", "soft-cheek"],
    ["guardian", "noble-oval"]
  ]);
  const profiles = new Map();

  for (const [avatarType, expectedShape] of expectedShapes) {
    const scene = new MockGroup();
    const player = buildPlayer(scene, "wanderer", {
      avatarType,
      appearance: { hairStyle: "long" }
    });
    const faces = [];
    player.traverse(object => {
      if (object.isMesh && object.userData?.animeFaceShape) faces.push(object);
    });

    assert.equal(faces.length, 1, `${avatarType} should build exactly one face mesh`);
    const face = faces[0];
    assert.equal(face.geometry.type, "LatheGeometry");
    assert.equal(face.geometry.args[1], 48);
    assert.equal(face.userData.animeFaceShape, expectedShape);
    assert.equal(face.userData.faceProfilePointCount, 13);
    assert.equal(player.userData.faceShape, expectedShape);
    assert.equal(player.userData.faceProfileAvatarType, avatarType);

    const profile = face.geometry.args[0];
    const radii = profile.map(point => point.args[0]);
    assert.equal(profile.length, 13);
    assert.equal(radii[0], 0, "chin should close at the profile axis");
    assert.equal(radii.at(-1), 0, "forehead crown should close at the profile axis");
    assert.ok(radii[6] > radii[2], "cheek contour should remain wider than the lower jaw");
    assert.deepEqual(Object.keys(player.userData.appearance).sort(),
      ["accentColor", "hairColor", "hairStyle", "skinTone"]);
    profiles.set(avatarType, radii);
  }

  assert.ok(profiles.get("mage")[3] < profiles.get("wanderer")[3],
    "mage profile should have a subtly narrower jaw");
  assert.ok(profiles.get("knight")[3] > profiles.get("wanderer")[3],
    "knight profile should have a more defined jaw");
  assert.ok(profiles.get("priest")[6] > profiles.get("wanderer")[6],
    "priest profile should have softer cheek fullness");
  assert.ok(profiles.get("guardian")[10] > profiles.get("wanderer")[10],
    "guardian profile should have a slightly broader upper contour");

  const fallback = buildPlayer(new MockGroup(), "wanderer", { avatarType: "unknown-role" });
  assert.equal(fallback.userData.faceShape, "balanced-oval",
    "unknown traveler types should safely fall back to the balanced profile");
});


test("five traveler types receive distinct sculpted eye silhouettes without new saved appearance fields", () => {
  const expectedShapes = new Map([
    ["wanderer", "soft-almond"],
    ["mage", "slender-star"],
    ["knight", "focused-angle"],
    ["priest", "moon-round"],
    ["guardian", "regal-wide"]
  ]);
  const eyeScales = new Map();

  for (const [avatarType, expectedShape] of expectedShapes) {
    const player = buildPlayer(new MockGroup(), "wanderer", {
      avatarType,
      appearance: { hairStyle: "long" }
    });
    const eyes = [];
    player.traverse(object => {
      if (object.isMesh && object.userData?.animeEyeShape) eyes.push(object);
    });

    assert.equal(eyes.length, 2, `${avatarType} should build a matched pair of shaped eyes`);
    assert.equal(player.userData.eyeShape, expectedShape);
    assert.equal(player.userData.eyeProfileAvatarType, avatarType);
    assert.ok(eyes.every(eye => eye.userData.animeEyeShape === expectedShape));
    eyeScales.set(avatarType, [eyes[0].scale.x, eyes[0].scale.y]);
    assert.deepEqual(Object.keys(player.userData.appearance).sort(),
      ["accentColor", "hairColor", "hairStyle", "skinTone"]);
  }

  assert.equal(new Set([...eyeScales.values()].map(scale => scale.join(":"))).size, 5,
    "each traveler archetype should have a distinguishable eye width and height");

  const fallback = buildPlayer(new MockGroup(), "wanderer", { avatarType: "unknown-role" });
  assert.equal(fallback.userData.eyeShape, "soft-almond",
    "unknown traveler types should safely fall back to the balanced eye profile");
});
