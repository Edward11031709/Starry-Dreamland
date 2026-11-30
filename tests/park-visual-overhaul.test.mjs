import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../js/starry-3d.js", import.meta.url), "utf8");

function section(startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(start, -1, "missing section start: " + startMarker);
  assert.notEqual(end, -1, "missing section end: " + endMarker);
  return source.slice(start, end);
}

test("tower silhouettes use a sculpted lathed spire with carved ribs and bands", () => {
  const tower = section("function addTower(", "function addCrystal(");
  assert.match(tower, /new THREE\.LatheGeometry\(spireProfile,32\)/);
  assert.match(tower, /new THREE\.TubeGeometry\(new THREE\.CatmullRomCurve3\(points\)/);
  assert.match(tower, /for\(let rib=0;rib<8;rib\+\+\)/);
  assert.match(tower, /new THREE\.TorusGeometry\(ringRadius,0\.022,6,40\)/);
});

test("moonlit trees use layered sakura blossoms and instanced curved branches", () => {
  const tree = section("function createTree(", "function makeIsland(");
  assert.match(tree, /MoonlitSakuraTree/);
  assert.match(tree, /new THREE\.LatheGeometry\(trunkProfile,18\)/);
  assert.match(tree, /new THREE\.InstancedMesh\(branchGeometry,bark,8\)/);
  assert.match(tree, /new THREE\.InstancedMesh\(blossomGeometry,blossomMaterial,34\)/);
  assert.match(tree, /0xe5bfdc/);
  assert.match(tree, /0xd6c4eb/);
  assert.match(tree, /petals\.instanceMatrix\.needsUpdate=true/);
  assert.doesNotMatch(tree, /new THREE\.ConeGeometry/);
});
});

test("castle landmark is a detailed five-tier Japanese spirit shrine", () => {
  const castle = section("function buildCastle(", "function buildObservatory(");
  assert.match(castle, /shrine\.name="StarDreamCastle"/);
  assert.match(castle, /const tiers=\[/);
  assert.match(castle, /function shojiPanels/);
  assert.match(castle, /function tierRoof/);
  assert.match(castle, /const kasagi|new THREE\.CatmullRomCurve3\(edgePoints,true/);
  assert.match(castle, /狛犬|guardian/);
});
});

test("observatory has an enlarged ribbed dome and a detailed telescope", () => {
  const observatory = section("function buildObservatory(", "function buildEntranceGate(");
  assert.match(observatory, /new THREE\.SphereGeometry\(1\.08,40,24/);
  assert.match(observatory, /for\(let rib=0;rib<16;rib\+\+\)/);
  assert.match(observatory, /const telescope=new THREE\.Group/);
  assert.match(observatory, /StargazerObservatory/);
});

test("park entrance is framed by a vermilion torii and ritual approach", () => {
  const gate = section("function buildEntranceGate(", "function buildTicketBooth(");
  assert.match(gate, /MoonlitToriiEntrance/);
  assert.match(gate, /kasagi/);
  assert.match(gate, /ropeCurve/);
  assert.match(gate, /new THREE\.ShapeGeometry\(shape\)/);
  assert.match(gate, /for\(let step=0;step<4;step\+\+\)/);
  assert.match(gate, /2\.78/);
});
});

test("ticket booth is an octagonal pavilion with a ribbed lantern roof", () => {
  const booth = section("function buildTicketBooth(", "function buildCarousel(");
  assert.match(booth, /StarDreamTicketPavilion/);
  assert.match(booth, /new THREE\.CylinderGeometry\(1\.42,1\.52,1\.66,10\)/);
  assert.match(booth, /new THREE\.LatheGeometry\(roofProfile,40\)/);
  assert.match(booth, /new THREE\.TubeGeometry\(new THREE\.CatmullRomCurve3\(points\)/);
  assert.match(booth, /STARDREAM TICKETS/);
});

test("district gateways repeat the Japanese torii, rope and shide design", () => {
  const environment = section("function buildEnvironment(", "function createParkMotes(");
  assert.match(environment, /function addOrnamentalArch\(x,z,width,title,subtitle\)/);
  assert.match(environment, /new THREE\.ShapeGeometry\(shape\)/);
  assert.match(environment, /new THREE\.CylinderGeometry\(0\.18,0\.24,2\.85,16\)/);
  assert.match(environment, /addOrnamentalArch\(0,18\.2,8\.6,"月櫻參道"/);
  assert.match(environment, /addOrnamentalArch\(-17\.2,5\.7,7\.3/);
});
});

test("castle approach includes a matched pair of moonlit reflecting pools", () => {
  const pool = section("function addReflectingPool(", "function buildEnvironment(");
  const environment = section("function buildEnvironment(", "function createParkMotes(");
  assert.match(pool, /new THREE\.CylinderGeometry\(0\.98,0\.98,0\.035,56\)/);
  assert.match(pool, /new THREE\.TorusGeometry\(0\.28\+ripple\*0\.19/);
  assert.match(environment, /addReflectingPool\(island,materials,-5\.35,-14\.95\)/);
  assert.match(environment, /addReflectingPool\(island,materials,5\.35,-14\.95\)/);
  assert.match(environment, /addCollider\(-5\.35,-14\.95,1\.35/);
  assert.match(environment, /addCollider\(5\.35,-14\.95,1\.35/);
});

test("floating island perimeter is finished with instanced balustrade", () => {
  const environment = section("function buildEnvironment(", "function createParkMotes(");
  assert.match(environment, /FloatingIslandPerimeterBalustrade/);
  assert.match(environment, /new THREE\.InstancedMesh\(postGeometry,materials\.silverMetal,128\)/);
  assert.match(environment, /new THREE\.InstancedMesh\(capGeometry,materials\.crystal,128\)/);
  assert.match(environment, /playableRadius:41\.2/);
});

test("night environment uses a layered indigo twilight sky dome", () => {
  const sky = section("function createSkyDome(", "function createStarfield(");
  const mount = section("function mount(host)", "const avatarPreviews=");
  assert.match(sky, /LayeredIndigoTwilightSky/);
  assert.match(sky, /new THREE\.SphereGeometry\(210,64,32\)/);
  assert.match(sky, /createLinearGradient/);
  assert.match(mount, /const skyDome = createSkyDome\(scene\)/);
});

test("service stalls are rebuilt as architectural crystal pavilions, without fabric awnings", () => {
  const service = section("function buildArcadeStalls(", "function addReflectingPool(");
  assert.match(service, /CelestialServicePavilions/);
  assert.match(service, /makeLancetArchCurve\(0,0\.88,0\.02,1\.78,1\.58\)/);
  assert.match(service, /octagonal roof/i);
  assert.doesNotMatch(service, /scalloped front edge|alternating fabric panels/);
  assert.match(service, /StardustExchangePavilion/);
  assert.match(service, /TravelerSupplyPavilion/);
});

test("signature rides are enlarged with matching boarding and collision boundaries", () => {
  const ferris = section("function buildFerrisWheel(", "function buildRollerCoaster(");
  const coaster = section("function buildRollerCoaster(", "function buildTeacupRide(");
  const teacups = section("function buildTeacupRide(", "function buildDropTower(");
  const environment = section("function buildEnvironment(", "function createParkMotes(");
  assert.match(ferris, /root\.scale\.setScalar\(1\.4\)/);
  assert.match(ferris, /for\(let i=0;i<12;i\+\+\)/);
  assert.match(ferris, /interactionRadius:6\.1,dismountRadius:6\.8/);
  assert.match(coaster, /root\.scale\.setScalar\(1\.55\)/);
  assert.match(coaster, /interactionRadius:7\.4,dismountRadius:8\.0/);
  assert.match(teacups, /new THREE\.LatheGeometry\(cupProfile,32\)/);
  assert.match(teacups, /handle\.scale\.set\(1,1\.25,0\.82\)/);
  assert.match(environment, /addCollider\(25,-17,5\.0,"星河摩天輪"\)/);
  assert.match(environment, /addCollider\(-24\.5,-19\.0,6\.6,"星際雲霄飛車"\)/);
  assert.match(environment, /addCollider\(-13,-11\.5,3\.55,"星月茶杯"\)/);
});


test("shooting gallery has a sculpted gable facade and pointed entrance portal", () => {
  const gallery = section("function buildShootingGallery(", "function buildMirrorHouse(");
  assert.match(gallery, /new THREE\.ExtrudeGeometry\(gableShape/);
  assert.match(gallery, /makeLancetArchCurve\(0,0\.58,0\.74,5\.4,2\.72\)/);
  assert.match(gallery, /NEON SHOOTING GALLERY/);
});

test("mirror house uses a pointed crystal portal and matching cathedral gable", () => {
  const mirror = section("function buildMirrorHouse(", "function buildArcadeStalls(");
  assert.match(mirror, /const portalMaterial=new THREE\.MeshPhysicalMaterial/);
  assert.match(mirror, /makeLancetGeometry\(2\.22,2\.6\)/);
  assert.match(mirror, /makeLancetArchCurve\(0,0\.63,0\.24,2\.78,2\.86\)/);
  assert.match(mirror, /new THREE\.ExtrudeGeometry\(gableShape/);
});

test("cosmic coaster includes a departure pavilion clear of its moving rails", () => {
  const coaster = section("function buildRollerCoaster(", "function buildTeacupRide(");
  assert.match(coaster, /departure pavilion/i);
  assert.match(coaster, /new THREE\.BoxGeometry\(2\.72,0\.16,1\.3\)/);
  assert.match(coaster, /makeLancetArchCurve\(-2\.3,0\.92,2\.34,2\.5,1\.52\)/);
  assert.match(coaster, /sign\.position\.set\(-2\.3,3\.75,2\.44\)/);
});

test("carousel and Ferris wheel bases have layered structural plinths", () => {
  const carousel = section("function buildCarousel(", "function buildFerrisWheel(");
  const ferris = section("function buildFerrisWheel(", "function buildRollerCoaster(");
  assert.match(carousel, /root\.scale\.setScalar\(1\.12\)/);
  assert.match(ferris, /new THREE\.CylinderGeometry\(1\.88,2\.08,0\.28,48\)/);
  assert.match(ferris, /for\(let mark=0;mark<12;mark\+\+\)/);
});
