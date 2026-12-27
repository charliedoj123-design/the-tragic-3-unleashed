import * as THREE from 'three';

// ============================================================
// THE TRAGIC 3
// CHUCKLE NUTS - REBUILT CHARACTER EDITION
// FUTURISTIC MEDIEVAL BATTLE ARENA
// ============================================================


// ============================================================
// 1. GAME SETUP
// ============================================================

const ARENA_SIZE = 420;
const ARENA_LIMIT = 198;
const ROOF_HEIGHT = 48;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101a2b);
scene.fog = new THREE.Fog(0x101a2b, 170, 540);

const camera = new THREE.PerspectiveCamera(
70,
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

scene.add(new THREE.HemisphereLight(0xa9caff, 0x252033, 2.1));

const sun = new THREE.DirectionalLight(0xffe4bd, 2.7);
sun.position.set(-100, 160, 80);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -240;
sun.shadow.camera.right = 240;
sun.shadow.camera.top = 240;
sun.shadow.camera.bottom = -240;
sun.shadow.camera.far = 500;
scene.add(sun);

const blueLight = new THREE.PointLight(0x087dff, 150, 180);
blueLight.position.set(0, 25, 0);
scene.add(blueLight);

const purpleLight = new THREE.PointLight(0x8b35ff, 110, 160);
purpleLight.position.set(-100, 20, -100);
scene.add(purpleLight);

const cyanLight = new THREE.PointLight(0x00dfff, 110, 160);
cyanLight.position.set(100, 20, 100);
scene.add(cyanLight);


// ============================================================
// 3. MATERIALS
// ============================================================

const mat = {
stone: new THREE.MeshStandardMaterial({
color: 0x555d70,
roughness: 0.9
}),

darkStone: new THREE.MeshStandardMaterial({
color: 0x252b3c,
roughness: 0.85
}),

metal: new THREE.MeshStandardMaterial({
color: 0x78869a,
metalness: 0.75,
roughness: 0.35
}),

darkMetal: new THREE.MeshStandardMaterial({
color: 0x171d2b,
metalness: 0.7,
roughness: 0.4
}),

gold: new THREE.MeshStandardMaterial({
color: 0xd6a746,
metalness: 0.65,
roughness: 0.3
}),

blue: new THREE.MeshStandardMaterial({
color: 0x087dff,
emissive: 0x004cff,
emissiveIntensity: 1.4
}),

cyan: new THREE.MeshStandardMaterial({
color: 0x00dfff,
emissive: 0x00bfff,
emissiveIntensity: 2
}),

purple: new THREE.MeshStandardMaterial({
color: 0x812dff,
emissive: 0x5700ff,
emissiveIntensity: 1.5
}),

red: new THREE.MeshStandardMaterial({
color: 0xb71928,
roughness: 0.7
}),

black: new THREE.MeshStandardMaterial({
color: 0x111318,
roughness: 0.9
})
};


// ============================================================
// 4. WORLD HELPERS AND COLLISIONS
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

function makeBox(
x, y, z,
width, height, depth,
material,
collision = false
) {
const object = new THREE.Mesh(
new THREE.BoxGeometry(width, height, depth),
material
);

object.position.set(x, y, z);
object.castShadow = true;
object.receiveShadow = true;
scene.add(object);

if (collision) {
addCollider(x, y, z, width, height, depth);
}

return object;
}

function makeCylinder(
x, y, z,
radiusTop, radiusBottom,
height, material,
segments = 16
) {
const object = new THREE.Mesh(
new THREE.CylinderGeometry(
radiusTop,
radiusBottom,
height,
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

function makeSphere(x, y, z, radius, material) {
const object = new THREE.Mesh(
new THREE.SphereGeometry(radius, 20, 16),
material
);

object.position.set(x, y, z);
object.castShadow = true;
object.receiveShadow = true;
scene.add(object);

return object;
}


// ============================================================
// 5. ARENA FLOOR
// ============================================================

makeBox(
0, -1, 0,
ARENA_SIZE, 2, ARENA_SIZE,
mat.darkStone
);

for (let x = -200; x <= 200; x += 20) {
for (let z = -200; z <= 200; z += 20) {
makeBox(
x, 0.05, z,
19.7, 0.15, 19.7,
((x + z) / 20) % 2 === 0
? mat.stone
: mat.darkStone
);
}
}

for (let i = -200; i <= 200; i += 20) {
makeBox(i, 0.16, 0, 0.12, 0.08, 400, mat.blue);
makeBox(0, 0.16, i, 400, 0.08, 0.12, mat.blue);
}


// ============================================================
// 6. CENTRAL BATTLE PLATFORM
// ============================================================

makeCylinder(0, 0.5, 0, 48, 48, 1, mat.darkMetal, 64);
makeCylinder(0, 1.1, 0, 40, 40, 0.5, mat.stone, 64);
makeCylinder(0, 1.45, 0, 32, 32, 0.2, mat.gold, 64);
makeCylinder(0, 1.6, 0, 29, 29, 0.2, mat.darkStone, 64);

for (const radius of [24, 18, 12]) {
const ring = new THREE.Mesh(
new THREE.TorusGeometry(radius, 0.18, 8, 100),
mat.cyan
);

ring.rotation.x = Math.PI / 2;
ring.position.y = 1.8;
scene.add(ring);
}

makeCylinder(0, 8, 0, 1.4, 1.4, 13, mat.cyan);
makeSphere(0, 15, 0, 2.5, mat.blue);


// ============================================================
// 7. CENTRAL COLOSSEUM
// ============================================================

for (let i = 0; i < 24; i++) {
const angle = i / 24 * Math.PI * 2;
const x = Math.cos(angle) * 62;
const z = Math.sin(angle) * 62;

makeBox(x, 10, z, 5, 20, 5, mat.stone, true);
makeBox(x, 21, z, 6, 1, 6, mat.gold);
makeBox(x, 12, z, 5.2, 0.3, 5.2, mat.cyan);
}

const colosseumWall = new THREE.Mesh(
new THREE.CylinderGeometry(68, 68, 5, 64, 1, true),
mat.darkStone
);

colosseumWall.position.y = 22;
scene.add(colosseumWall);

const colosseumRing = new THREE.Mesh(
new THREE.TorusGeometry(68, 1.4, 8, 100),
mat.gold
);

colosseumRing.rotation.x = Math.PI / 2;
colosseumRing.position.y = 25;
scene.add(colosseumRing);


// ============================================================
// 8. FOUR GIANT CASTLES
// ============================================================

function createCastle(x, z, rotation = 0) {
const group = new THREE.Group();
group.position.set(x, 0, z);
group.rotation.y = rotation;
scene.add(group);

function part(px, py, pz, w, h, d, material, collision = true) {
const object = new THREE.Mesh(
new THREE.BoxGeometry(w, h, d),
material
);

object.position.set(px, py, pz);
object.castShadow = true;
object.receiveShadow = true;
group.add(object);

if (collision) {
addCollider(
x + px, py, z + pz,
w, h, d
);
}

return object;
}

part(0, 12, 0, 48, 24, 40, mat.stone);

// Main gate
part(0, 7, 20, 14, 14, 2, mat.darkMetal);
part(-9, 10, 20, 3, 20, 4, mat.gold);
part(9, 10, 20, 3, 20, 4, mat.gold);

const corners = [
[-20, -16],
[20, -16],
[-20, 16],
[20, 16]
];

for (const [tx, tz] of corners) {
part(tx, 15, tz, 10, 30, 10, mat.darkStone);
part(tx, 31, tz, 13, 3, 13, mat.gold);

const roof = new THREE.Mesh(
new THREE.ConeGeometry(8, 13, 4),
mat.darkMetal
);

roof.position.set(tx, 39, tz);
roof.rotation.y = Math.PI / 4;
group.add(roof);

const window = new THREE.Mesh(
new THREE.BoxGeometry(3, 6, 0.4),
mat.cyan
);

window.position.set(tx, 15, tz + 5.2);
group.add(window);
}

part(0, 25, 0, 52, 2, 44, mat.darkMetal, false);

for (let i = -20; i <= 20; i += 8) {
part(i, 27, -20, 4, 4, 4, mat.stone, false);
part(i, 27, 20, 4, 4, 4, mat.stone, false);
}

makeCylinder(x, 44, z, 1, 1, 12, mat.cyan);
}

createCastle(-145, -145, Math.PI / 4);
createCastle(145, -145, -Math.PI / 4);
createCastle(-145, 145, -Math.PI / 4);
createCastle(145, 145, Math.PI / 4);


// ============================================================
// 9. OUTER WALLS
// ============================================================

makeBox(0, 14, -210, 420, 28, 8, mat.darkStone, true);
makeBox(0, 14, 210, 420, 28, 8, mat.darkStone, true);
makeBox(-210, 14, 0, 8, 28, 420, mat.darkStone, true);
makeBox(210, 14, 0, 8, 28, 420, mat.darkStone, true);

for (let i = -190; i <= 190; i += 20) {
makeBox(i, 26, -210, 2, 2, 2, mat.cyan);
makeBox(i, 26, 210, 2, 2, 2, mat.cyan);
makeBox(-210, 26, i, 2, 2, 2, mat.cyan);
makeBox(210, 26, i, 2, 2, 2, mat.cyan);
}


// ============================================================
// 10. WATCHTOWERS
// ============================================================

function createWatchtower(x, z) {
makeBox(x, 14, z, 12, 28, 12, mat.stone, true);
makeBox(x, 29, z, 18, 3, 18, mat.gold);

makeCylinder(x, 36, z, 10, 2, 12, mat.darkMetal, 4);
makeCylinder(x, 44, z, 1, 1, 12, mat.cyan);
makeSphere(x, 50, z, 2, mat.blue);
}

for (let i = -180; i <= 180; i += 90) {
createWatchtower(i, -180);
createWatchtower(i, 180);
createWatchtower(-180, i);
createWatchtower(180, i);
}


// ============================================================
// 11. ENERGY PYLONS AND PLATFORMS
// ============================================================

for (let i = 0; i < 16; i++) {
const angle = i / 16 * Math.PI * 2;
const x = Math.cos(angle) * 95;
const z = Math.sin(angle) * 95;

makeCylinder(x, 5, z, 2, 3, 10, mat.darkMetal);
makeCylinder(x, 11, z, 1.2, 1.2, 2, mat.cyan);
makeSphere(x, 13, z, 1.5, mat.blue);
}

function createPlatform(x, y, z, width, depth) {
makeBox(x, y, z, width, 2, depth, mat.darkMetal, true);
makeBox(x, y + 1.1, z, width, 0.25, 0.3, mat.cyan);
}

createPlatform(-90, 8, 0, 30, 22);
createPlatform(90, 8, 0, 30, 22);
createPlatform(0, 8, -90, 30, 22);
createPlatform(0, 8, 90, 30, 22);


// ============================================================
// 12. INVISIBLE FLIGHT CEILING
// ============================================================

const roof = new THREE.Mesh(
new THREE.PlaneGeometry(ARENA_SIZE, ARENA_SIZE),
new THREE.MeshBasicMaterial({
transparent: true,
opacity: 0,
side: THREE.DoubleSide
})
);

roof.rotation.x = -Math.PI / 2;
roof.position.y = ROOF_HEIGHT;
scene.add(roof);


// ============================================================
// 13. CHUCKLE NUTS - CHARACTER MATERIALS
// ============================================================

const skin = new THREE.MeshStandardMaterial({
color: 0xb97955,
roughness: 0.88
});

const skinLight = new THREE.MeshStandardMaterial({
color: 0xc98b68,
roughness: 0.85
});

const hoodie = new THREE.MeshStandardMaterial({
color: 0xe4b91b,
roughness: 0.82
});

const hoodieShadow = new THREE.MeshStandardMaterial({
color: 0xb88a0b,
roughness: 0.9
});

const shirt = new THREE.MeshStandardMaterial({
color: 0x15171b,
roughness: 0.9
});

const pants = new THREE.MeshStandardMaterial({
color: 0x22232b,
roughness: 0.9
});

const shoes = new THREE.MeshStandardMaterial({
color: 0x111318,
roughness: 0.8
});

const hair = new THREE.MeshStandardMaterial({
color: 0x17110f,
roughness: 1
});

const hairHighlight = new THREE.MeshStandardMaterial({
color: 0x30201b,
roughness: 1
});

const redCape = new THREE.MeshStandardMaterial({
color: 0xa90e20,
roughness: 0.75,
side: THREE.DoubleSide
});


// ============================================================
// 14. CHARACTER ROOT
// ============================================================

const player = new THREE.Group();
scene.add(player);
player.position.set(0, 0, 85);

const character = new THREE.Group();
player.add(character);


// Helper for character parts.
// All geometry is positioned in character-local coordinates.

function characterPart(
geometry,
material,
x, y, z,
scaleX = 1,
scaleY = 1,
scaleZ = 1
) {
const object = new THREE.Mesh(geometry, material);

object.position.set(x, y, z);
object.scale.set(scaleX, scaleY, scaleZ);
object.castShadow = true;
object.receiveShadow = true;

character.add(object);
return object;
}

function characterBall(
x, y, z,
scaleX, scaleY, scaleZ,
material
) {
return characterPart(
new THREE.SphereGeometry(1, 24, 20),
material,
x, y, z,
scaleX, scaleY, scaleZ
);
}


// ============================================================
// 15. BODY AND YELLOW ZIP-UP HOODIE
// ============================================================

// Shirt torso
characterBall(
0, 2.15, 0,
0.49, 0.68, 0.34,
shirt
);

// Hoodie body
characterBall(
0, 2.18, 0.015,
0.64, 0.82, 0.42,
hoodie
);

// Hood behind neck
characterBall(
0, 2.9, 0.22,
0.42, 0.32, 0.25,
hoodieShadow
);

// Front shirt panel
characterPart(
new THREE.BoxGeometry(0.42, 0.65, 0.035),
shirt,
0, 2.15, -0.409
);

// Hoodie zipper
characterPart(
new THREE.BoxGeometry(0.035, 1.42, 0.035),
mat.gold,
0, 2.16, -0.438
);

// Hoodie zipper pull
characterPart(
new THREE.BoxGeometry(0.09, 0.16, 0.04),
mat.gold,
0, 2.78, -0.46
);

// Hoodie pocket
characterPart(
new THREE.BoxGeometry(0.65, 0.22, 0.06),
hoodieShadow,
0, 1.65, -0.4
);


// ============================================================
// 16. SPIDER SHIRT GRAPHIC
// ============================================================

characterBall(
0, 2.2, -0.46,
0.105, 0.13, 0.025,
mat.black
);

for (let i = 0; i < 4; i++) {
const side = i < 2 ? -1 : 1;
const y = i % 2 === 0 ? 2.28 : 2.12;

const leg = characterPart(
new THREE.BoxGeometry(0.035, 0.22, 0.025),
mat.black,
side * 0.1, y, -0.46
);

leg.rotation.z = side * 0.55;
}


// ============================================================
// 17. NECK AND HEAD
// ============================================================

// Longer visible neck
characterPart(
new THREE.CylinderGeometry(0.2, 0.23, 0.58, 20),
skin,
0, 3.13, 0
);

// Head
characterBall(
0, 3.78, -0.025,
0.47, 0.55, 0.43,
skin
);

// Cheeks
characterBall(-0.29, 3.61, -0.31, 0.17, 0.19, 0.13, skinLight);
characterBall(0.29, 3.61, -0.31, 0.17, 0.19, 0.13, skinLight);

// Ears
characterBall(-0.47, 3.77, -0.02, 0.105, 0.16, 0.12, skin);
characterBall(0.47, 3.77, -0.02, 0.105, 0.16, 0.12, skin);

// Eyes
characterBall(-0.17, 3.85, -0.425, 0.065, 0.085, 0.035, mat.black);
characterBall(0.17, 3.85, -0.425, 0.065, 0.085, 0.035, mat.black);

// Small eye highlights
characterBall(-0.185, 3.88, -0.455, 0.018, 0.025, 0.012, skinLight);
characterBall(0.155, 3.88, -0.455, 0.018, 0.025, 0.012, skinLight);

// Nose
characterBall(0, 3.69, -0.48, 0.085, 0.12, 0.09, skin);

// Mouth
const mouth = characterPart(
new THREE.TorusGeometry(0.105, 0.018, 8, 24, Math.PI),
mat.black,
0, 3.57, -0.455
);

mouth.rotation.z = Math.PI;


// ============================================================
// 18. ATTACHED CURLY HAIR
// ============================================================

// Hair cap sits directly on the skull.
characterBall(
0, 4.12, 0.015,
0.49, 0.29, 0.45,
hair
);

// Curls around the hairline and top.
// Every curl is attached to the head area.
// No random floating curls are created.

const curls = [
[-0.37, 4.12, -0.18, 0.15],
[-0.23, 4.24, -0.27, 0.14],
[-0.07, 4.30, -0.27, 0.15],
[0.11, 4.29, -0.26, 0.15],
[0.28, 4.20, -0.21, 0.15],
[0.39, 4.10, -0.10, 0.14],
[-0.42, 4.02, 0.03, 0.14],
[0.42, 4.02, 0.03, 0.14],
[-0.34, 4.16, 0.19, 0.15],
[-0.19, 4.27, 0.25, 0.14],
[0, 4.32, 0.27, 0.15],
[0.19, 4.27, 0.25, 0.14],
[0.34, 4.16, 0.19, 0.15],
[-0.28, 4.06, 0.32, 0.14],
[-0.10, 4.14, 0.37, 0.14],
[0.10, 4.14, 0.37, 0.14],
[0.28, 4.06, 0.32, 0.14]
];

for (let i = 0; i < curls.length; i++) {
const [x, y, z, radius] = curls[i];

characterBall(
x, y, z,
radius, radius, radius,
i % 3 === 0 ? hairHighlight : hair
);
}

// A few small front curls
characterBall(-0.22, 4.08, -0.35, 0.12, 0.13, 0.12, hair);
characterBall(0, 4.12, -0.39, 0.13, 0.13, 0.12, hair);
characterBall(0.22, 4.08, -0.35, 0.12, 0.13, 0.12, hair);


// ============================================================
// 19. ARMS
// ============================================================

function createArm(side) {
const pivot = new THREE.Group();

pivot.position.set(side * 0.62, 2.65, 0);
character.add(pivot);

const upperArm = new THREE.Mesh(
new THREE.CapsuleGeometry(0.19, 0.48, 5, 12),
hoodie
);

upperArm.position.y = -0.3;
upperArm.rotation.z = side * -0.08;
upperArm.castShadow = true;
pivot.add(upperArm);

const cuff = new THREE.Mesh(
new THREE.CylinderGeometry(0.17, 0.17, 0.12, 16),
hoodieShadow
);

cuff.position.y = -0.61;
pivot.add(cuff);

const hand = new THREE.Mesh(
new THREE.SphereGeometry(0.17, 18, 14),
skin
);

hand.position.y = -0.77;
hand.castShadow = true;
pivot.add(hand);

return pivot;
}

const leftArm = createArm(-1);
const rightArm = createArm(1);


// ============================================================
// 20. LEGS AND SHOES
// ============================================================

function createLeg(side) {
const pivot = new THREE.Group();

pivot.position.set(side * 0.28, 1.48, 0);
character.add(pivot);

const leg = new THREE.Mesh(
new THREE.CapsuleGeometry(0.21, 0.67, 5, 12),
pants
);

leg.position.y = -0.4;
leg.castShadow = true;
pivot.add(leg);

const shoe = new THREE.Mesh(
new THREE.BoxGeometry(0.42, 0.23, 0.65),
shoes
);

shoe.position.set(0, -0.91, -0.12);
shoe.castShadow = true;
pivot.add(shoe);

const sole = new THREE.Mesh(
new THREE.BoxGeometry(0.43, 0.055, 0.66),
mat.gold
);

sole.position.set(0, -1.04, -0.12);
pivot.add(sole);

return pivot;
}

const leftLeg = createLeg(-1);
const rightLeg = createLeg(1);


// ============================================================
// 21. FLOWING CAPE
// ============================================================

// Build the cape as a flexible grid.
// Its top is attached behind the shoulders.

const capeRows = 12;
const capeColumns = 10;

const capePositions = [];
const capeIndices = [];

for (let row = 0; row <= capeRows; row++) {
const v = row / capeRows;

for (let column = 0; column <= capeColumns; column++) {
const u = column / capeColumns;

const x = (u - 0.5) * (1.1 + v * 0.45);
const y = -v * 2.15;
const z = 0.02;

capePositions.push(x, y, z);
}
}

for (let row = 0; row < capeRows; row++) {
for (let column = 0; column < capeColumns; column++) {
const a = row * (capeColumns + 1) + column;
const b = a + capeColumns + 1;

capeIndices.push(a, b, a + 1);
capeIndices.push(b, b + 1, a + 1);
}
}

const capeGeometry = new THREE.BufferGeometry();

capeGeometry.setAttribute(
'position',
new THREE.Float32BufferAttribute(capePositions, 3)
);

capeGeometry.setIndex(capeIndices);
capeGeometry.computeVertexNormals();

const cape = new THREE.Mesh(capeGeometry, redCape);
cape.position.set(0, 2.85, 0.38);
cape.castShadow = true;
character.add(cape);

const capeBasePositions = capePositions.slice();

function animateCape(time, flying) {
const positions = cape.geometry.attributes.position;

for (let row = 0; row <= capeRows; row++) {
const v = row / capeRows;

for (let column = 0; column <= capeColumns; column++) {
const index = row * (capeColumns + 1) + column;
const base = index * 3;

const x = capeBasePositions[base];
const y = capeBasePositions[base + 1];

const wave = Math.sin(time * (flying ? 8 : 3) + v * 5 + x * 4);

const movement = flying ? 0.48 : 0.12;

positions.array[base] = x + wave * v * movement;
positions.array[base + 1] = y;
positions.array[base + 2] =
capeBasePositions[base + 2] +
v * (flying ? 0.9 : 0.15) +
wave * v * 0.35;
}
}

positions.needsUpdate = true;
cape.geometry.computeVertexNormals();
}


// ============================================================
// 22. CHARACTER COLLISION
// ============================================================

const PLAYER_RADIUS = 0.58;
const PLAYER_HEIGHT = 4.3;

function collidesWithWorld(x, y, z) {
const playerMinY = y + 0.05;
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
// 23. CONTROLS
// ============================================================

const keys = {};

let yaw = 0;
let pitch = 0.16;
let isFlying = false;
let verticalVelocity = 0;
let isGrounded = true;

window.addEventListener('keydown', (event) => {
keys[event.code] = true;

if (event.code === 'Space') {
event.preventDefault();

if (!isFlying && isGrounded) {
verticalVelocity = 10;
isGrounded = false;
}
}

if (event.code === 'KeyF' && !event.repeat) {
isFlying = !isFlying;
verticalVelocity = 0;
}
});

window.addEventListener('keyup', (event) => {
keys[event.code] = false;
});


// ============================================================
// 24. MOUSE CAMERA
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

pitch = THREE.MathUtils.clamp(pitch, -0.65, 0.8);
});


// ============================================================
// 25. HUD
// ============================================================

const hud = document.createElement('div');

hud.style.position = 'fixed';
hud.style.left = '18px';
hud.style.top = '18px';
hud.style.padding = '13px 17px';
hud.style.color = 'white';
hud.style.fontFamily = 'Arial, sans-serif';
hud.style.fontSize = '14px';
hud.style.lineHeight = '1.7';
hud.style.background = 'rgba(5, 10, 25, 0.8)';
hud.style.border = '1px solid #00dfff';
hud.style.borderRadius = '9px';
hud.style.zIndex = '10';

hud.innerHTML = `
<strong style="color:#00dfff;font-size:18px">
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
// 26. MENU BUTTON
// ============================================================

const menuButton = document.createElement('button');

menuButton.innerText = 'MENU';
menuButton.style.position = 'fixed';
menuButton.style.top = '18px';
menuButton.style.right = '18px';
menuButton.style.padding = '12px 24px';
menuButton.style.color = 'white';
menuButton.style.background = '#17243a';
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
// 27. CAMERA FOLLOW
// ============================================================

function updateCamera() {
const distance = 8.5;

const horizontal = Math.cos(pitch) * distance;

const offset = new THREE.Vector3(
Math.sin(yaw) * horizontal,
2.8 + Math.sin(pitch) * distance,
Math.cos(yaw) * horizontal
);

const target = player.position.clone();
target.y += 2.8;

camera.position.copy(target).add(offset);
camera.lookAt(target);
}


// ============================================================
// 28. MOVEMENT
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

const direction = new THREE.Vector3();

if (keys.KeyW || keys['KeyW']) direction.add(forward);
if (keys.KeyS) direction.sub(forward);
if (keys.KeyD) direction.add(right);
if (keys.KeyA) direction.sub(right);

if (direction.lengthSq() > 0) {
direction.normalize();
}

const running = keys.ShiftLeft || keys.ShiftRight;

let speed = running ? 17 : 10;

if (isFlying) {
speed = running ? 28 : 19;
}

if (direction.lengthSq() > 0) {
movePlayerWithCollision(direction, speed * delta);
}

if (isFlying) {
if (keys.Space) {
player.position.y += 22 * delta;
}

if (keys.ControlLeft || keys.ControlRight) {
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

if (player.position.y > ROOF_HEIGHT - PLAYER_HEIGHT) {
player.position.y = ROOF_HEIGHT - PLAYER_HEIGHT;
verticalVelocity = 0;
}

if (player.position.y < 0) {
player.position.y = 0;
verticalVelocity = 0;
}

if (direction.lengthSq() > 0) {
player.rotation.y = Math.atan2(
-direction.x,
-direction.z
);
}
}


// ============================================================
// 29. CHARACTER ANIMATION
// ============================================================

let animationTime = 0;

function updateCharacterAnimation(delta) {
animationTime += delta;

const moving =
keys.KeyW || keys.KeyA ||
keys.KeyS || keys.KeyD;

const running = keys.ShiftLeft || keys.ShiftRight;

if (isFlying) {
character.rotation.x = -0.18;

leftArm.rotation.x = -1.35;
rightArm.rotation.x = -1.35;

leftArm.rotation.z = -0.3;
rightArm.rotation.z = 0.3;

leftLeg.rotation.x = -0.3;
rightLeg.rotation.x = 0.3;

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

leftArm.rotation.z = 0;
rightArm.rotation.z = 0;

character.rotation.x = 0;

} else {
leftLeg.rotation.x = 0;
rightLeg.rotation.x = 0;

leftArm.rotation.x =
Math.sin(animationTime * 2) * 0.04;

rightArm.rotation.x =
Math.sin(animationTime * 2) * 0.04;

leftArm.rotation.z = 0;
rightArm.rotation.z = 0;

character.rotation.x = 0;
}

character.position.y = moving
? Math.abs(Math.sin(animationTime * 8)) * 0.045
: Math.sin(animationTime * 2) * 0.025;

animateCape(animationTime, isFlying);
}


// ============================================================
// 30. MAIN GAME LOOP
// ============================================================

const clock = new THREE.Clock();

function update() {
requestAnimationFrame(update);

const delta = Math.min(clock.getDelta(), 0.04);

updateMovement(delta);
updateCharacterAnimation(delta);
updateCamera();

blueLight.intensity =
150 + Math.sin(animationTime * 2) * 30;

purpleLight.intensity =
110 + Math.sin(animationTime * 1.5) * 25;

cyanLight.intensity =
110 + Math.sin(animationTime * 2.5) * 30;

renderer.render(scene, camera);
}

update();


// ============================================================
// 31. WINDOW RESIZE
// ============================================================

window.addEventListener('resize', () => {
camera.aspect = window.innerWidth / window.innerHeight;
camera.updateProjectionMatrix();

renderer.setSize(
window.innerWidth,
window.innerHeight
);

renderer.setPixelRatio(
Math.min(window.devicePixelRatio, 2)
);
});

console.log('THE TRAGIC 3 - REBUILT CHARACTER EDITION LOADED');
console.log('CHUCKLE NUTS IS READY FOR BATTLE!');
