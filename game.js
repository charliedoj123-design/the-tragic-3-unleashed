import * as THREE from 'three';

// ============================================================
// THE TRAGIC 3
// GIANT FUTURISTIC-MEDIEVAL BATTLE ARENA
// CHUCKLE NUTS - SUPERHERO EDITION
// ============================================================


// ============================================================
// 1. BASIC SETTINGS
// ============================================================

const ARENA_SIZE = 420;
const ARENA_HALF = ARENA_SIZE / 2;
const ARENA_LIMIT = 198;
const ROOF_HEIGHT = 48;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101a2b);
scene.fog = new THREE.Fog(0x101a2b, 170, 550);

const camera = new THREE.PerspectiveCamera(
75,
window.innerWidth / window.innerHeight,
0.1,
1000
);

const renderer = new THREE.WebGLRenderer({
antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.appendChild(renderer.domElement);


// ============================================================
// 2. LIGHTING
// ============================================================

scene.add(new THREE.HemisphereLight(
0x9fc9ff,
0x202033,
2.0
));

const sunlight = new THREE.DirectionalLight(0xffe2b0, 3.0);
sunlight.position.set(-100, 160, 80);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(4096, 4096);
sunlight.shadow.camera.left = -250;
sunlight.shadow.camera.right = 250;
sunlight.shadow.camera.top = 250;
sunlight.shadow.camera.bottom = -250;
sunlight.shadow.camera.near = 1;
sunlight.shadow.camera.far = 500;
scene.add(sunlight);

const blueLight = new THREE.PointLight(0x168bff, 180, 180);
blueLight.position.set(0, 28, 0);
scene.add(blueLight);

const purpleLight = new THREE.PointLight(0x9b38ff, 130, 150);
purpleLight.position.set(-100, 20, -100);
scene.add(purpleLight);

const cyanLight = new THREE.PointLight(0x00eaff, 130, 150);
cyanLight.position.set(100, 20, 100);
scene.add(cyanLight);


// ============================================================
// 3. MATERIALS
// ============================================================

const materials = {
stone: new THREE.MeshStandardMaterial({
color: 0x555c70,
roughness: 0.85
}),

darkStone: new THREE.MeshStandardMaterial({
color: 0x252b3c,
roughness: 0.8
}),

metal: new THREE.MeshStandardMaterial({
color: 0x7d8799,
metalness: 0.8,
roughness: 0.3
}),

darkMetal: new THREE.MeshStandardMaterial({
color: 0x171d2b,
metalness: 0.8,
roughness: 0.35
}),

gold: new THREE.MeshStandardMaterial({
color: 0xd6a746,
metalness: 0.65,
roughness: 0.3
}),

blue: new THREE.MeshStandardMaterial({
color: 0x087dff,
emissive: 0x004cff,
emissiveIntensity: 1.2
}),

cyan: new THREE.MeshStandardMaterial({
color: 0x00dfff,
emissive: 0x00bfff,
emissiveIntensity: 2
}),

purple: new THREE.MeshStandardMaterial({
color: 0x812dff,
emissive: 0x5700ff,
emissiveIntensity: 1.6
}),

red: new THREE.MeshStandardMaterial({
color: 0xc51d30,
emissive: 0x4b0000,
emissiveIntensity: 0.4
}),

black: new THREE.MeshStandardMaterial({
color: 0x101116,
roughness: 0.9
})
};


// ============================================================
// 4. HELPER FUNCTIONS
// ============================================================

const worldColliders = [];

function addCollider(x, y, z, width, height, depth) {
worldColliders.push({
minX: x - width / 2,
maxX: x + width / 2,
minY: y - height / 2,
maxY: y + height / 2,
minZ: z - depth / 2,
maxZ: z + depth / 2
});
}

function box(
x, y, z,
width, height, depth,
material,
collision = false
) {
const geometry = new THREE.BoxGeometry(
width,
height,
depth
);

const object = new THREE.Mesh(geometry, material);

object.position.set(x, y, z);
object.castShadow = true;
object.receiveShadow = true;

scene.add(object);

if (collision) {
addCollider(
x, y, z,
width, height, depth
);
}

return object;
}

function cylinder(
x, y, z,
radiusTop, radiusBottom,
height, material,
segments = 12
) {
const geometry = new THREE.CylinderGeometry(
radiusTop,
radiusBottom,
height,
segments
);

const object = new THREE.Mesh(geometry, material);

object.position.set(x, y, z);
object.castShadow = true;
object.receiveShadow = true;

scene.add(object);

return object;
}

function sphere(
x, y, z,
radius,
material,
segments = 16
) {
const object = new THREE.Mesh(
new THREE.SphereGeometry(
radius,
segments,
segments
),
material
);

object.position.set(x, y, z);
object.castShadow = true;
object.receiveShadow = true;

scene.add(object);

return object;
}

function glowBar(x, y, z, width, height, depth, material) {
return box(
x, y, z,
width, height, depth,
material,
false
);
}


// ============================================================
// 5. BATTLE ARENA FLOOR
// ============================================================

box(
0, -1, 0,
ARENA_SIZE, 2, ARENA_SIZE,
materials.darkStone,
false
);

const tileSize = 20;

for (let x = -200; x <= 200; x += tileSize) {
for (let z = -200; z <= 200; z += tileSize) {
const tile = box(
x,
0.05,
z,
tileSize - 0.3,
0.15,
tileSize - 0.3,
((x / tileSize + z / tileSize) % 2 === 0)
? materials.stone
: materials.darkStone,
false
);
}
}

// Blue grid lines
for (let i = -200; i <= 200; i += 20) {
glowBar(
i, 0.16, 0,
0.12, 0.08, ARENA_SIZE,
materials.blue
);

glowBar(
0, 0.16, i,
ARENA_SIZE, 0.08, 0.12,
materials.blue
);
}


// ============================================================
// 6. CENTRAL BATTLE PLATFORM
// ============================================================

cylinder(
0, 0.5, 0,
48, 48,
1,
materials.darkMetal,
64
);

cylinder(
0, 1.1, 0,
40, 40,
0.5,
materials.stone,
64
);

cylinder(
0, 1.45, 0,
32, 32,
0.2,
materials.gold,
64
);

cylinder(
0, 1.6, 0,
29, 29,
0.2,
materials.darkStone,
64
);

// Central glowing rings
for (let radius = 24; radius >= 12; radius -= 6) {
const ring = new THREE.Mesh(
new THREE.TorusGeometry(radius, 0.18, 8, 100),
materials.cyan
);

ring.rotation.x = Math.PI / 2;
ring.position.y = 1.8;

scene.add(ring);
}

// Central energy pillar
cylinder(
0, 8, 0,
1.4, 1.4,
13,
materials.cyan,
16
);

sphere(0, 15, 0, 2.5, materials.blue);


// ============================================================
// 7. CENTRAL COLOSSEUM
// ============================================================

const colosseumRadius = 62;

for (let i = 0; i < 24; i++) {
const angle = (i / 24) * Math.PI * 2;

const x = Math.cos(angle) * colosseumRadius;
const z = Math.sin(angle) * colosseumRadius;

const pillar = box(
x, 10, z,
5, 20, 5,
materials.stone,
true
);

pillar.rotation.y = -angle;

cylinder(
x, 20.5, z,
3.2, 3.2,
1,
materials.gold
);

glowBar(
x, 12, z,
5.2, 0.35, 5.2,
materials.cyan
);
}

// Upper circular wall
const wall = new THREE.Mesh(
new THREE.CylinderGeometry(
68, 68, 5, 64, 1, true
),
materials.darkStone
);

wall.position.y = 22;
scene.add(wall);

// Upper rim
const upperRing = new THREE.Mesh(
new THREE.TorusGeometry(68, 1.4, 8, 100),
materials.gold
);

upperRing.rotation.x = Math.PI / 2;
upperRing.position.y = 25;
scene.add(upperRing);


// ============================================================
// 8. CASTLES AROUND THE ARENA
// ============================================================

function createCastle(x, z, rotation = 0) {
const castle = new THREE.Group();
castle.position.set(x, 0, z);
castle.rotation.y = rotation;
scene.add(castle);

function castleBox(
px, py, pz,
w, h, d,
material,
collidable = true
) {
const obj = new THREE.Mesh(
new THREE.BoxGeometry(w, h, d),
material
);

obj.position.set(px, py, pz);
obj.castShadow = true;
obj.receiveShadow = true;

castle.add(obj);

if (collidable) {
addCollider(
x + px,
py,
z + pz,
w,
h,
d
);
}

return obj;
}

// Main castle
castleBox(
0, 12, 0,
48, 24, 40,
materials.stone
);

// Front gate
castleBox(
0, 7, 20.5,
14, 14, 2,
materials.darkMetal
);

castleBox(
-9, 10, 21,
3, 20, 4,
materials.gold
);

castleBox(
9, 10, 21,
3, 20, 4,
materials.gold
);

// Four corner towers
const corners = [
[-20, -16],
[20, -16],
[-20, 16],
[20, 16]
];

for (const [tx, tz] of corners) {
castleBox(
tx, 15, tz,
10, 30, 10,
materials.darkStone
);

castleBox(
tx, 31, tz,
13, 3, 13,
materials.gold
);

const roof = new THREE.Mesh(
new THREE.ConeGeometry(8, 13, 4),
materials.darkMetal
);

roof.position.set(tx, 39, tz);
roof.rotation.y = Math.PI / 4;
castle.add(roof);

const banner = castleBox(
tx, 22, tz + 5.5,
4, 10, 0.3,
materials.red,
false
);

glowBar(
x + tx,
18,
z + tz + 5.8,
3,
0.3,
0.3,
materials.gold
);
}

// Glowing windows
for (let i = -12; i <= 12; i += 12) {
castleBox(
i, 13, 20.3,
3, 6, 0.4,
materials.cyan,
false
);
}

// Castle roof
castleBox(
0, 25, 0,
52, 2, 44,
materials.darkMetal,
false
);

// Decorative battlements
for (let i = -20; i <= 20; i += 8) {
castleBox(
i, 27, -20,
4, 4, 4,
materials.stone,
false
);

castleBox(
i, 27, 20,
4, 4, 4,
materials.stone,
false
);
}

// Energy beacon
const beacon = cylinder(
x, 44, z,
1, 1,
12,
materials.cyan
);

castle.add(beacon);
}

// Four giant castles
createCastle(-145, -145, Math.PI / 4);
createCastle(145, -145, -Math.PI / 4);
createCastle(-145, 145, -Math.PI / 4);
createCastle(145, 145, Math.PI / 4);


// ============================================================
// 9. OUTER ARENA WALLS
// ============================================================

const wallHeight = 28;
const wallThickness = 8;

box(
0, wallHeight / 2, -ARENA_HALF,
ARENA_SIZE, wallHeight, wallThickness,
materials.darkStone,
true
);

box(
0, wallHeight / 2, ARENA_HALF,
ARENA_SIZE, wallHeight, wallThickness,
materials.darkStone,
true
);

box(
-ARENA_HALF, wallHeight / 2, 0,
wallThickness, wallHeight, ARENA_SIZE,
materials.darkStone,
true
);

box(
ARENA_HALF, wallHeight / 2, 0,
wallThickness, wallHeight, ARENA_SIZE,
materials.darkStone,
true
);

// Wall trim
for (let i = -190; i <= 190; i += 20) {
glowBar(
i, 26, -ARENA_HALF,
2, 2, 2,
materials.cyan
);

glowBar(
i, 26, ARENA_HALF,
2, 2, 2,
materials.cyan
);

glowBar(
-ARENA_HALF, 26, i,
2, 2, 2,
materials.cyan
);

glowBar(
ARENA_HALF, 26, i,
2, 2, 2,
materials.cyan
);
}


// ============================================================
// 10. WATCHTOWERS
// ============================================================

function createWatchtower(x, z) {
box(
x, 14, z,
12, 28, 12,
materials.stone,
true
);

box(
x, 29, z,
18, 3, 18,
materials.gold
);

cylinder(
x, 36, z,
10, 2,
12,
materials.darkMetal,
4
);

cylinder(
x, 44, z,
1, 1,
12,
materials.cyan
);

sphere(
x, 50, z,
2,
materials.blue
);
}

for (let i = -180; i <= 180; i += 90) {
createWatchtower(i, -180);
createWatchtower(i, 180);
createWatchtower(-180, i);
createWatchtower(180, i);
}


// ============================================================
// 11. ENERGY PYLONS AND DECORATIONS
// ============================================================

for (let i = 0; i < 16; i++) {
const angle = (i / 16) * Math.PI * 2;

const radius = 95;

const x = Math.cos(angle) * radius;
const z = Math.sin(angle) * radius;

cylinder(
x, 5, z,
2, 3,
10,
materials.darkMetal
);

cylinder(
x, 11, z,
1.2, 1.2,
2,
materials.cyan
);

sphere(
x, 13, z,
1.5,
materials.blue
);
}

// Floating platforms
function createPlatform(x, y, z, width, depth) {
box(
x, y, z,
width, 2, depth,
materials.darkMetal,
true
);

glowBar(
x, y + 1.1, z,
width, 0.25, 0.3,
materials.cyan
);
}

createPlatform(-90, 8, 0, 30, 22);
createPlatform(90, 8, 0, 30, 22);
createPlatform(0, 8, -90, 30, 22);
createPlatform(0, 8, 90, 30, 22);


// ============================================================
// 12. INVISIBLE ROOF
// ============================================================

const roofGeometry = new THREE.PlaneGeometry(
ARENA_SIZE,
ARENA_SIZE
);

const roofMaterial = new THREE.MeshBasicMaterial({
transparent: true,
opacity: 0,
side: THREE.DoubleSide
});

const invisibleRoof = new THREE.Mesh(
roofGeometry,
roofMaterial
);

invisibleRoof.rotation.x = -Math.PI / 2;
invisibleRoof.position.y = ROOF_HEIGHT;
scene.add(invisibleRoof);


// ============================================================
// 13. CHUCKLE NUTS CHARACTER
// ============================================================

const player = new THREE.Group();
scene.add(player);

player.position.set(0, 0, 85);

const character = new THREE.Group();
player.add(character);

const skinMaterial = new THREE.MeshStandardMaterial({
color: 0xb97955,
roughness: 0.85
});

const hoodieMaterial = new THREE.MeshStandardMaterial({
color: 0xe4b91b,
roughness: 0.85
});

const hoodieDarkMaterial = new THREE.MeshStandardMaterial({
color: 0xa77a0a,
roughness: 0.9
});

const shirtMaterial = new THREE.MeshStandardMaterial({
color: 0x111318,
roughness: 0.9
});

const pantsMaterial = new THREE.MeshStandardMaterial({
color: 0x22232b,
roughness: 0.9
});

const shoeMaterial = new THREE.MeshStandardMaterial({
color: 0x171717,
roughness: 0.85
});

const hairMaterial = new THREE.MeshStandardMaterial({
color: 0x17120f,
roughness: 1
});

const capeMaterial = new THREE.MeshStandardMaterial({
color: 0x9e101b,
roughness: 0.7,
side: THREE.DoubleSide
});

const outlineMaterial = new THREE.MeshBasicMaterial({
color: 0x08080b,
side: THREE.BackSide
});

function characterMesh(
geometry,
material,
x, y, z,
sx = 1, sy = 1, sz = 1
) {
const object = new THREE.Mesh(geometry, material);

object.position.set(x, y, z);
object.scale.set(sx, sy, sz);
object.castShadow = true;
object.receiveShadow = true;

character.add(object);

return object;
}

function characterSphere(
x, y, z,
sx, sy, sz,
material
) {
return characterMesh(
new THREE.SphereGeometry(1, 24, 20),
material,
x, y, z,
sx, sy, sz
);
}

// Body
characterSphere(
0, 2.15, 0,
0.62, 0.85, 0.38,
hoodieMaterial
);

// Shirt visible through hoodie
characterSphere(
0, 2.1, -0.365,
0.34, 0.55, 0.06,
shirtMaterial
);

// Hoodie front zipper
characterMesh(
new THREE.BoxGeometry(0.045, 1.35, 0.04),
materials.gold,
0, 2.15, -0.42
);

// Hoodie pocket
characterMesh(
new THREE.BoxGeometry(0.65, 0.23, 0.08),
hoodieDarkMaterial,
0, 1.7, -0.4
);

// Spider graphic on shirt
characterSphere(
0, 2.2, -0.435,
0.12, 0.15, 0.025,
materials.black
);

for (let i = 0; i < 4; i++) {
const side = i < 2 ? -1 : 1;
const offset = i % 2 === 0 ? -1 : 1;

const leg = characterMesh(
new THREE.BoxGeometry(0.06, 0.28, 0.05),
materials.black,
side * 0.04,
2.2 + offset * 0.08,
-0.46
);

leg.rotation.z = side * 0.6;
}

// Neck
characterMesh(
new THREE.CylinderGeometry(
0.22, 0.24, 0.55, 20
),
skinMaterial,
0, 3.05, 0
);

// Head
const head = characterSphere(
0, 3.65, -0.02,
0.48, 0.57, 0.44,
skinMaterial
);

// Face
characterSphere(
-0.18, 3.7, -0.42,
0.065, 0.09, 0.035,
materials.black
);

characterSphere(
0.18, 3.7, -0.42,
0.065, 0.09, 0.035,
materials.black
);

// Nose
characterSphere(
0, 3.55, -0.47,
0.09, 0.12, 0.1,
skinMaterial
);

// Smile
characterMesh(
new THREE.TorusGeometry(0.13, 0.025, 8, 20, Math.PI),
materials.black,
0, 3.43, -0.47
);

// Curly hair base
characterSphere(
0, 4.05, 0.01,
0.5, 0.35, 0.46,
hairMaterial
);

// Individual curls
for (let i = 0; i < 24; i++) {
const angle = (i / 24) * Math.PI * 2;

const x = Math.cos(angle) * 0.39;
const z = Math.sin(angle) * 0.34;

characterSphere(
x,
4.12 + Math.sin(i * 2.1) * 0.08,
z,
0.15, 0.15, 0.15,
hairMaterial
);
}

for (let i = 0; i < 8; i++) {
characterSphere(
(Math.random() - 0.5) * 0.7,
4.3 + Math.random() * 0.08,
(Math.random() - 0.5) * 0.5,
0.13, 0.13, 0.13,
hairMaterial
);
}


// ============================================================
// 14. ARMS AND LEGS
// ============================================================

const leftArm = new THREE.Group();
leftArm.position.set(-0.63, 2.65, 0);
character.add(leftArm);

const rightArm = new THREE.Group();
rightArm.position.set(0.63, 2.65, 0);
character.add(rightArm);

function makeArm(group) {
const upper = new THREE.Mesh(
new THREE.CapsuleGeometry(0.19, 0.55, 4, 12),
hoodieMaterial
);

upper.position.y = -0.35;
upper.rotation.z = 0.12;
upper.castShadow = true;
group.add(upper);

const hand = new THREE.Mesh(
new THREE.SphereGeometry(0.19, 16, 12),
skinMaterial
);

hand.position.y = -0.78;
hand.castShadow = true;
group.add(hand);
}

makeArm(leftArm);
makeArm(rightArm);

const leftLeg = new THREE.Group();
leftLeg.position.set(-0.28, 1.4, 0);
character.add(leftLeg);

const rightLeg = new THREE.Group();
rightLeg.position.set(0.28, 1.4, 0);
character.add(rightLeg);

function makeLeg(group) {
const leg = new THREE.Mesh(
new THREE.CapsuleGeometry(0.2, 0.75, 4, 12),
pantsMaterial
);

leg.position.y = -0.45;
leg.castShadow = true;
group.add(leg);

const shoe = new THREE.Mesh(
new THREE.BoxGeometry(0.42, 0.23, 0.65),
shoeMaterial
);

shoe.position.set(0, -0.96, -0.12);
shoe.castShadow = true;
group.add(shoe);
}

makeLeg(leftLeg);
makeLeg(rightLeg);


// ============================================================
// 15. CURVED RED CAPE
// ============================================================

const capeShape = new THREE.Shape();

capeShape.moveTo(-0.55, 0);
capeShape.quadraticCurveTo(-0.9, -0.8, -0.8, -1.7);
capeShape.quadraticCurveTo(-0.6, -2.15, -0.3, -2.0);
capeShape.quadraticCurveTo(0, -2.25, 0.3, -2.0);
capeShape.quadraticCurveTo(0.6, -2.15, 0.8, -1.7);
capeShape.quadraticCurveTo(0.9, -0.8, 0.55, 0);
capeShape.lineTo(-0.55, 0);

const capeGeometry = new THREE.ShapeGeometry(
capeShape,
16
);

const cape = new THREE.Mesh(
capeGeometry,
capeMaterial
);

cape.position.set(0, 2.75, 0.35);
cape.rotation.x = 0.05;
cape.castShadow = true;

character.add(cape);


// ============================================================
// 16. CHARACTER OUTLINE
// ============================================================

function addOutline(object, scale = 1.035) {
if (!object.geometry) return;

const outline = new THREE.Mesh(
object.geometry,
outlineMaterial
);

outline.position.copy(object.position);
outline.rotation.copy(object.rotation);
outline.scale.copy(object.scale).multiplyScalar(scale);

object.add(outline);
}

// Subtle comic-book outlines on major body parts
for (const object of character.children) {
if (object.isMesh && object !== cape) {
addOutline(object, 1.025);
}
}


// ============================================================
// 17. COLLISION SYSTEM
// ============================================================

const PLAYER_RADIUS = 0.65;
const PLAYER_HEIGHT = 4.2;

function collidesWithWorld(x, y, z) {
const playerMinY = y + 0.1;
const playerMaxY = y + PLAYER_HEIGHT;

for (const obstacle of worldColliders) {
if (
playerMaxY <= obstacle.minY ||
playerMinY >= obstacle.maxY
) {
continue;
}

const closestX = THREE.MathUtils.clamp(
x,
obstacle.minX,
obstacle.maxX
);

const closestZ = THREE.MathUtils.clamp(
z,
obstacle.minZ,
obstacle.maxZ
);

const dx = x - closestX;
const dz = z - closestZ;

if (
dx * dx + dz * dz <
PLAYER_RADIUS * PLAYER_RADIUS
) {
return true;
}
}

return false;
}

function movePlayerWithCollision(direction, distance) {
const oldX = player.position.x;
const oldZ = player.position.z;

// Move on X
player.position.x += direction.x * distance;

if (
collidesWithWorld(
player.position.x,
player.position.y,
player.position.z
)
) {
player.position.x = oldX;
}

// Move on Z
player.position.z += direction.z * distance;

if (
collidesWithWorld(
player.position.x,
player.position.y,
player.position.z
)
) {
player.position.z = oldZ;
}

// Arena boundaries
player.position.x = THREE.MathUtils.clamp(
player.position.x,
-ARENA_LIMIT,
ARENA_LIMIT
);

player.position.z = THREE.MathUtils.clamp(
player.position.z,
-ARENA_LIMIT,
ARENA_LIMIT
);
}


// ============================================================
// 18. CONTROLS
// ============================================================

const keys = {};

let yaw = 0;
let pitch = 0.15;

let isFlying = false;
let verticalVelocity = 0;

let isGrounded = true;

const clock = new THREE.Clock();

window.addEventListener('keydown', (event) => {
keys[event.code] = true;

if (event.code === 'KeyF') {
isFlying = !isFlying;
verticalVelocity = 0;
}

if (event.code === 'Space') {
event.preventDefault();

if (!isFlying && isGrounded) {
verticalVelocity = 10;
isGrounded = false;
}
}
});

window.addEventListener('keyup', (event) => {
keys[event.code] = false;
});


// ============================================================
// 19. MOUSE CAMERA
// ============================================================

renderer.domElement.addEventListener('click', () => {
if (document.pointerLockElement !== renderer.domElement) {
renderer.domElement.requestPointerLock();
}
});

document.addEventListener('mousemove', (event) => {
if (document.pointerLockElement !== renderer.domElement) {
return;
}

yaw -= event.movementX * 0.0025;
pitch -= event.movementY * 0.0025;

pitch = THREE.MathUtils.clamp(
pitch,
-0.7,
0.9
);
});


// ============================================================
// 20. HUD
// ============================================================

const hud = document.createElement('div');

hud.style.position = 'fixed';
hud.style.left = '20px';
hud.style.top = '20px';
hud.style.color = 'white';
hud.style.fontFamily = 'Arial, sans-serif';
hud.style.fontSize = '15px';
hud.style.padding = '14px 18px';
hud.style.background = 'rgba(5, 10, 25, 0.75)';
hud.style.border = '1px solid #00cfff';
hud.style.borderRadius = '10px';
hud.style.zIndex = '10';
hud.style.lineHeight = '1.7';

hud.innerHTML = `
<strong style="color:#00dfff;font-size:18px;">
THE TRAGIC 3
</strong><br>
CHUCKLE NUTS<br>
WASD - Move<br>
SHIFT - Run<br>
SPACE - Jump / Fly Up<br>
F - Toggle Flight<br>
CTRL - Fly Down<br>
MOUSE - Look Around
`;

document.body.appendChild(hud);


// ============================================================
// 21. MENU BUTTON
// ============================================================

const menuButton = document.createElement('button');

menuButton.innerText = 'MENU';

menuButton.style.position = 'fixed';
menuButton.style.top = '20px';
menuButton.style.right = '20px';
menuButton.style.padding = '12px 24px';
menuButton.style.background = '#17243a';
menuButton.style.color = 'white';
menuButton.style.border = '2px solid #00dfff';
menuButton.style.borderRadius = '8px';
menuButton.style.fontSize = '16px';
menuButton.style.fontWeight = 'bold';
menuButton.style.cursor = 'pointer';
menuButton.style.zIndex = '20';

menuButton.addEventListener('click', () => {
window.location.href = './index.html';
});

document.body.appendChild(menuButton);


// ============================================================
// 22. CAMERA FOLLOW
// ============================================================

const cameraOffset = new THREE.Vector3();

function updateCamera() {
const distance = 9;

const horizontalDistance = Math.cos(pitch) * distance;

cameraOffset.set(
Math.sin(yaw) * horizontalDistance,
3 + Math.sin(pitch) * distance,
Math.cos(yaw) * horizontalDistance
);

const targetPosition = player.position.clone();

targetPosition.y += 3.1;

camera.position.copy(
targetPosition.clone().add(cameraOffset)
);

camera.lookAt(targetPosition);
}


// ============================================================
// 23. MOVEMENT AND FLIGHT
// ============================================================

function updateMovement(delta) {
const forward = new THREE.Vector3(
-Math.sin(yaw),
0,
-Math.cos(yaw)
);

const right = new THREE.Vector3(
Math.cos(yaw),
0,
-Math.sin(yaw)
);

const movementDirection = new THREE.Vector3();

if (keys['KeyW']) movementDirection.add(forward);
if (keys['KeyS']) movementDirection.sub(forward);
if (keys['KeyD']) movementDirection.add(right);
if (keys['KeyA']) movementDirection.sub(right);

if (movementDirection.lengthSq() > 0) {
movementDirection.normalize();
}

const running = keys['ShiftLeft'] || keys['ShiftRight'];

let currentSpeed = running ? 18 : 10;

if (isFlying) {
currentSpeed = running ? 30 : 19;
}

if (movementDirection.lengthSq() > 0) {
movePlayerWithCollision(
movementDirection,
currentSpeed * delta
);
}

if (isFlying) {
if (keys['Space']) {
player.position.y += 22 * delta;
}

if (keys['ControlLeft'] || keys['ControlRight']) {
player.position.y -= 22 * delta;
}

verticalVelocity = 0;

} else {
verticalVelocity -= 24 * delta;

player.position.y += verticalVelocity * delta;

if (player.position.y <= 0) {
player.position.y = 0;
verticalVelocity = 0;
isGrounded = true;
}
}

// Invisible roof limit
if (player.position.y > ROOF_HEIGHT - PLAYER_HEIGHT) {
player.position.y = ROOF_HEIGHT - PLAYER_HEIGHT;
verticalVelocity = 0;
}

if (player.position.y < 0) {
player.position.y = 0;
verticalVelocity = 0;
}

// Face the direction of movement
if (movementDirection.lengthSq() > 0) {
const targetRotation = Math.atan2(
movementDirection.x,
movementDirection.z
);

player.rotation.y = targetRotation;
}
}


// ============================================================
// 24. CHARACTER ANIMATIONS
// ============================================================

let animationTime = 0;

function updateCharacterAnimation(delta) {
animationTime += delta;

const moving =
keys['KeyW'] ||
keys['KeyA'] ||
keys['KeyS'] ||
keys['KeyD'];

const running =
keys['ShiftLeft'] ||
keys['ShiftRight'];

if (isFlying) {
character.rotation.x = -0.2;

leftArm.rotation.x = -1.4;
rightArm.rotation.x = -1.4;

leftArm.rotation.z = -0.35;
rightArm.rotation.z = 0.35;

leftLeg.rotation.x = -0.35;
rightLeg.rotation.x = 0.35;

cape.rotation.x = -0.35;
cape.rotation.z =
Math.sin(animationTime * 5) * 0.1;

} else if (moving) {
const speed = running ? 12 : 8;

leftLeg.rotation.x =
Math.sin(animationTime * speed) * 0.65;

rightLeg.rotation.x =
Math.sin(animationTime * speed + Math.PI) * 0.65;

leftArm.rotation.x =
Math.sin(animationTime * speed + Math.PI) * 0.5;

rightArm.rotation.x =
Math.sin(animationTime * speed) * 0.5;

character.rotation.x = 0;

cape.rotation.x =
Math.sin(animationTime * 6) * 0.08;

} else {
leftLeg.rotation.x = 0;
rightLeg.rotation.x = 0;

leftArm.rotation.x =
Math.sin(animationTime * 2) * 0.035;

rightArm.rotation.x =
Math.sin(animationTime * 2) * 0.035;

character.position.y =
Math.sin(animationTime * 2) * 0.035;

character.rotation.x = 0;

cape.rotation.x =
Math.sin(animationTime * 2) * 0.04;
}
}


// ============================================================
// 25. ENERGY EFFECTS
// ============================================================

let energyTime = 0;

function updateEnergyEffects(delta) {
energyTime += delta;

blueLight.intensity =
150 + Math.sin(energyTime * 2) * 35;

purpleLight.intensity =
110 + Math.sin(energyTime * 1.5) * 30;

cyanLight.intensity =
110 + Math.sin(energyTime * 2.5) * 35;
}


// ============================================================
// 26. MAIN GAME LOOP
// ============================================================

function update() {
requestAnimationFrame(update);

const delta = Math.min(clock.getDelta(), 0.04);

updateMovement(delta);
updateCharacterAnimation(delta);
updateEnergyEffects(delta);
updateCamera();

renderer.render(scene, camera);
}

update();


// ============================================================
// 27. WINDOW RESIZE
// ============================================================

window.addEventListener('resize', () => {
camera.aspect =
window.innerWidth / window.innerHeight;

camera.updateProjectionMatrix();

renderer.setSize(
window.innerWidth,
window.innerHeight
);

renderer.setPixelRatio(
Math.min(window.devicePixelRatio, 2)
);
});

console.log('THE TRAGIC 3 - BATTLE ARENA LOADED');
console.log('Chuckle Nuts is ready for battle!');
