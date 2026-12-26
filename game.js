import * as THREE from 'three';

// ======================================================
// THE TRAGIC 3 - GIANT FUTURISTIC MEDIEVAL BATTLE ARENA
// CHUCKLE NUTS - SUPERHERO EDITION
// ======================================================

const ARENA_SIZE = 420;
const ARENA_HALF = ARENA_SIZE / 2;
const ARENA_LIMIT = 198;
const ROOF_HEIGHT = 48;

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101b30);
scene.fog = new THREE.Fog(0x101b30, 180, 650);

// CAMERA
const camera = new THREE.PerspectiveCamera(
70, window.innerWidth / window.innerHeight, 0.1, 1000
);

// RENDERER
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.appendChild(renderer.domElement);

// ======================================================
// COMIC BOOK MATERIALS
// ======================================================

const toonData = new Uint8Array([
35, 35, 35, 255,
105, 105, 105, 255,
185, 185, 185, 255,
255, 255, 255, 255
]);

const toonGradient = new THREE.DataTexture(
toonData, 4, 1, THREE.RGBAFormat
);
toonGradient.minFilter = THREE.NearestFilter;
toonGradient.magFilter = THREE.NearestFilter;
toonGradient.generateMipmaps = false;
toonGradient.needsUpdate = true;

function toon(color) {
return new THREE.MeshToonMaterial({
color,
gradientMap: toonGradient
});
}

const M = {
hoodie: toon(0xe6ad20),
hoodieDark: toon(0x96600d),
hoodieLight: toon(0xffd95a),
shirt: toon(0x111318),
pants: toon(0x252a35),
pantsLight: toon(0x414958),
shoes: toon(0x17191e),
shoeWhite: toon(0xe5e5e5),
skin: toon(0xb77d59),
skinLight: toon(0xd69a72),
skinDark: toon(0x805039),
hair: toon(0x211711),
white: toon(0xf1eee8),
eye: toon(0x17120f),
eyebrow: toon(0x241812),
mouth: toon(0x572e27),
spider: toon(0xb6bbc3),
zipper: toon(0xc6cbd1),
sole: toon(0xd9d9d9),
cape: toon(0xb51224),
capeLight: toon(0xe02b3d)
};

const stone = new THREE.MeshStandardMaterial({
color: 0x515d70, roughness: 0.85
});
const darkStone = new THREE.MeshStandardMaterial({
color: 0x222e42, roughness: 0.8
});
const metal = new THREE.MeshStandardMaterial({
color: 0x35465e, metalness: 0.75, roughness: 0.3
});
const darkMetal = new THREE.MeshStandardMaterial({
color: 0x111b2b, metalness: 0.7, roughness: 0.4
});
const blueGlow = new THREE.MeshBasicMaterial({
color: 0x00cfff
});
const cyanGlow = new THREE.MeshBasicMaterial({
color: 0x65efff
});
const purpleGlow = new THREE.MeshBasicMaterial({
color: 0x9b58ff
});
const gold = new THREE.MeshStandardMaterial({
color: 0xc69a42, metalness: 0.65, roughness: 0.35
});

// ======================================================
// LIGHTING
// ======================================================

scene.add(new THREE.HemisphereLight(0xa9caff, 0x25283c, 2));

const sunlight = new THREE.DirectionalLight(0xffe3bd, 2.5);
sunlight.position.set(-100, 150, 80);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(4096, 4096);
sunlight.shadow.camera.left = -250;
sunlight.shadow.camera.right = 250;
sunlight.shadow.camera.top = 250;
sunlight.shadow.camera.bottom = -250;
sunlight.shadow.bias = -0.0002;
scene.add(sunlight);

const blueLight = new THREE.PointLight(0x087dff, 180, 150);
blueLight.position.set(0, 25, 0);
scene.add(blueLight);

const purpleLight = new THREE.PointLight(0x843cff, 100, 100);
purpleLight.position.set(100, 18, -100);
scene.add(purpleLight);

const fillLight = new THREE.DirectionalLight(0x8bbaff, 1.2);
fillLight.position.set(100, 40, -100);
scene.add(fillLight);

// ======================================================
// HELPER FUNCTIONS
// ======================================================

const outlineMaterial = new THREE.MeshBasicMaterial({
color: 0x08080b,
side: THREE.BackSide,
depthWrite: false
});

function mesh(geometry, material, parent, x, y, z, outline = false) {
const object = new THREE.Mesh(geometry, material);
object.position.set(x, y, z);
object.castShadow = true;
object.receiveShadow = true;
parent.add(object);

if (outline) {
const edge = new THREE.Mesh(geometry, outlineMaterial);
edge.scale.setScalar(1.024);
edge.renderOrder = 1;
object.renderOrder = 2;
object.add(edge);
}

return object;
}

function box(parent, material, x, y, z, sx, sy, sz, outline = false) {
const object = mesh(
new THREE.BoxGeometry(sx, sy, sz),
material, parent, x, y, z, outline
);
return object;
}

function sphere(parent, material, x, y, z, sx, sy, sz, outline = false) {
const object = mesh(
new THREE.SphereGeometry(1, 24, 18),
material, parent, x, y, z, outline
);
object.scale.set(sx, sy, sz);
return object;
}

function cylinder(parent, material, x, y, z, rTop, rBottom, height, sides = 12) {
return mesh(
new THREE.CylinderGeometry(rTop, rBottom, height, sides),
material, parent, x, y, z
);
}

function glowBar(parent, x, y, z, sx, sy, sz, material = blueGlow) {
const object = box(parent, material, x, y, z, sx, sy, sz);
return object;
}

// ======================================================
// ARENA GROUND
// ======================================================

const ground = mesh(
new THREE.PlaneGeometry(ARENA_SIZE, ARENA_SIZE),
new THREE.MeshStandardMaterial({
color: 0x303b48,
roughness: 0.95
}),
scene, 0, 0, 0
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;

// Large stone battlefield tiles
for (let x = -200; x <= 200; x += 20) {
for (let z = -200; z <= 200; z += 20) {
const tile = box(
scene,
(Math.abs(x / 20 + z / 20) % 2 === 0) ? stone : darkStone,
x, 0.015, z, 19.8, 0.035, 19.8
);
tile.receiveShadow = true;
tile.castShadow = false;
}
}

// Grid lines across the battlefield
for (let i = -200; i <= 200; i += 20) {
glowBar(scene, i, 0.06, 0, 0.12, 0.025, 400, blueGlow);
glowBar(scene, 0, 0.06, i, 400, 0.025, 0.12, blueGlow);
}

// Central arena floor
const centerPlatform = cylinder(
scene, darkMetal, 0, 0.18, 0, 75, 75, 0.35, 64
);
centerPlatform.receiveShadow = true;

const centerRing = cylinder(
scene, blueGlow, 0, 0.37, 0, 76, 76, 0.12, 64
);

const innerRing = cylinder(
scene, gold, 0, 0.40, 0, 52, 52, 0.12, 64
);

// ======================================================
// CENTRAL BATTLE COLISEUM
// ======================================================

const coliseum = new THREE.Group();
scene.add(coliseum);

cylinder(coliseum, darkStone, 0, 0.55, 0, 43, 47, 1, 48);
cylinder(coliseum, stone, 0, 1.1, 0, 41, 43, 0.35, 48);

for (let i = 0; i < 32; i++) {
const angle = (i / 32) * Math.PI * 2;
const x = Math.cos(angle) * 39;
const z = Math.sin(angle) * 39;

const pillar = box(
coliseum, stone, x, 7, z, 4, 13, 4
);
pillar.rotation.y = -angle;

box(
coliseum, darkStone,
x, 14, z, 5.2, 1.2, 5.2
);

box(
coliseum, metal,
x, 4, z, 4.2, 0.35, 4.2
);

// Glowing pillar strips
glowBar(
coliseum, x, 7, z - 2.05,
0.18, 9, 0.08, blueGlow
);
}

cylinder(coliseum, darkStone, 0, 13, 0, 47, 43, 1.5, 48);
cylinder(coliseum, gold, 0, 13.9, 0, 46, 46, 0.25, 48);

// Colosseum gates
for (let i = 0; i < 4; i++) {
const angle = i * Math.PI / 2;
const x = Math.sin(angle) * 40;
const z = Math.cos(angle) * 40;

const gate = new THREE.Group();
gate.position.set(x, 0, z);
gate.rotation.y = angle;
coliseum.add(gate);

box(gate, darkMetal, 0, 5, 0, 12, 10, 2);
box(gate, metal, 0, 10.5, 0, 15, 1, 3);
box(gate, blueGlow, 0, 4.5, -1.1, 7, 8, 0.12);
box(gate, gold, -5, 5, 0, 1, 11, 3);
box(gate, gold, 5, 5, 0, 1, 11, 3);
}

// ======================================================
// HUGE FUTURISTIC MEDIEVAL FORTRESS
// ======================================================

function createCastle(x, z, rotation = 0, scale = 1) {
const castle = new THREE.Group();
castle.position.set(x, 0, z);
castle.rotation.y = rotation;
castle.scale.setScalar(scale);
scene.add(castle);

box(castle, darkStone, 0, 9, 0, 48, 18, 30);
box(castle, stone, 0, 18.5, 0, 50, 1.5, 32);

// Main entrance
box(castle, darkMetal, 0, 5, -15.2, 12, 10, 1);
box(castle, blueGlow, 0, 5, -15.8, 8, 8, 0.15);

// Tall towers
for (const side of [-1, 1]) {
for (const depth of [-1, 1]) {
const tx = side * 20;
const tz = depth * 10;

cylinder(
castle, stone, tx, 14, tz,
5, 6, 28, 12
);

cylinder(
castle, darkMetal, tx, 29, tz,
7, 5, 3, 12
);

const roof = mesh(
new THREE.ConeGeometry(7, 12, 12),
darkStone, castle, tx, 36, tz
);

cylinder(
castle, gold, tx, 43, tz,
0.7, 0.7, 1, 8
);

glowBar(
castle, tx, 15, tz - 5,
0.35, 17, 0.2, blueGlow
);
}
}

// Castle roofline
for (let i = -2; i <= 2; i++) {
box(
castle, stone, i * 8, 21, 0,
2, 5, 29
);
}

// Neon windows
for (let i = -2; i <= 2; i++) {
box(
castle, cyanGlow,
i * 7, 10, -15.3,
1.2, 4, 0.12
);
}

return castle;
}

createCastle(0, -145, 0, 1.5);
createCastle(-145, 0, Math.PI / 2, 1);
createCastle(145, 0, -Math.PI / 2, 1);
createCastle(0, 145, Math.PI, 1);

// ======================================================
// PERIMETER WALLS AND GIANT WATCHTOWERS
// ======================================================

for (const side of [-1, 1]) {
box(scene, darkStone, side * 205, 12, 0, 8, 24, 420);
box(scene, stone, side * 205, 24.5, 0, 12, 2, 424);

box(scene, darkStone, 0, 12, side * 205, 420, 24, 8);
box(scene, stone, 0, 24.5, side * 205, 424, 2, 12);

glowBar(scene, side * 200, 12, 0, 0.3, 20, 400, blueGlow);
glowBar(scene, 0, 12, side * 200, 400, 20, 0.3, blueGlow);
}

function createWatchtower(x, z) {
const tower = new THREE.Group();
tower.position.set(x, 0, z);
scene.add(tower);

box(tower, darkStone, 0, 17, 0, 16, 34, 16);
box(tower, stone, 0, 35, 0, 20, 3, 20);
box(tower, darkMetal, 0, 38, 0, 14, 3, 14);

const roof = mesh(
new THREE.ConeGeometry(12, 17, 8),
darkStone, tower, 0, 48, 0
);

cylinder(tower, gold, 0, 57, 0, 0.7, 0.7, 2, 8);

for (const side of [-1, 1]) {
glowBar(tower, side * 7.9, 18, 0, 0.25, 25, 0.25);
glowBar(tower, 0, 18, side * 7.9, 0.25, 25, 0.25);
}
}

for (const x of [-195, 195]) {
for (const z of [-195, 195]) {
createWatchtower(x, z);
}
}

// Smaller defensive towers along the walls
for (let i = -2; i <= 2; i++) {
if (i === 0) continue;
createWatchtower(i * 65, -195);
createWatchtower(i * 65, 195);
createWatchtower(-195, i * 65);
createWatchtower(195, i * 65);
}

// ======================================================
// FUTURISTIC ENERGY PYLONS
// ======================================================

function createEnergyPylon(x, z, height = 24) {
const pylon = new THREE.Group();
pylon.position.set(x, 0, z);
scene.add(pylon);

box(pylon, darkMetal, 0, height / 2, 0, 5, height, 5);
box(pylon, metal, 0, height + 1, 0, 8, 2, 8);

glowBar(pylon, 0, height / 2, -2.55, 0.6, height * 0.75, 0.15);
glowBar(pylon, 0, height + 2.5, 0, 5, 0.3, 5, cyanGlow);

sphere(pylon, cyanGlow, 0, height + 4, 0, 2, 2, 2);

const light = new THREE.PointLight(0x00cfff, 35, 45);
light.position.set(0, height + 4, 0);
pylon.add(light);
}

for (const x of [-120, -60, 60, 120]) {
for (const z of [-120, -60, 60, 120]) {
if (Math.abs(x) < 50 && Math.abs(z) < 50) continue;
createEnergyPylon(x, z, 20 + Math.random() * 12);
}
}

// ======================================================
// BRIDGES AND RAISED PLATFORMS
// ======================================================

function createBridge(x, z, length, rotation = 0) {
const bridge = new THREE.Group();
bridge.position.set(x, 5, z);
bridge.rotation.y = rotation;
scene.add(bridge);

box(bridge, darkStone, 0, 0, 0, 12, 1.5, length);
box(bridge, metal, 0, 0.9, 0, 11, 0.3, length - 1);

for (let i = -length / 2 + 3; i < length / 2; i += 8) {
glowBar(bridge, 0, 1.1, i, 9, 0.12, 0.25);
}

for (const side of [-1, 1]) {
box(bridge, stone, side * 6, 2, 0, 1, 3, length);
glowBar(bridge, side * 6, 3.6, 0, 0.2, 0.2, length, cyanGlow);
}
}

createBridge(0, -70, 70);
createBridge(0, 70, 70);
createBridge(-70, 0, 70, Math.PI / 2);
createBridge(70, 0, 70, Math.PI / 2);

// Floating-looking raised platforms
function createPlatform(x, z, size = 18, height = 8) {
const platform = new THREE.Group();
platform.position.set(x, height, z);
scene.add(platform);

box(platform, darkStone, 0, 0, 0, size, 2, size);
box(platform, metal, 0, 1.1, 0, size - 1, 0.3, size - 1);

for (const side of [-1, 1]) {
glowBar(platform, side * (size / 2 - 1), 1.4, 0, 0.2, 0.2, size - 2);
glowBar(platform, 0, 1.4, side * (size / 2 - 1), size - 2, 0.2, 0.2);
}

for (const side of [-1, 1]) {
cylinder(
platform, darkMetal,
side * (size / 3), -3, side * (size / 3),
1.2, 2, 5, 8
);
}
}

createPlatform(-85, -85, 24, 7);
createPlatform(85, -85, 24, 7);
createPlatform(-85, 85, 24, 7);
createPlatform(85, 85, 24, 7);
createPlatform(-150, -80, 20, 5);
createPlatform(150, 80, 20, 5);

// ======================================================
// DECORATIVE RUINS AND ROCKS
// ======================================================

for (let i = 0; i < 100; i++) {
const angle = Math.random() * Math.PI * 2;
const radius = 85 + Math.random() * 95;
const x = Math.cos(angle) * radius;
const z = Math.sin(angle) * radius;

if (Math.abs(x) > 190 || Math.abs(z) > 190) continue;

const rock = mesh(
new THREE.DodecahedronGeometry(1, 1),
stone, scene, x, 0.7, z
);

const scale = 1 + Math.random() * 3;
rock.scale.set(scale, scale * 0.7, scale);
rock.rotation.set(Math.random(), Math.random(), Math.random());
}

// ======================================================
// INVISIBLE ROOF AND ARENA LIMITS
// ======================================================

// Invisible ceiling surface: it is not rendered, but the
// movement system below enforces its height.
const invisibleRoof = new THREE.Mesh(
new THREE.PlaneGeometry(ARENA_SIZE, ARENA_SIZE),
new THREE.MeshBasicMaterial({
transparent: true,
opacity: 0,
side: THREE.DoubleSide,
depthWrite: false
})
);
invisibleRoof.rotation.x = -Math.PI / 2;
invisibleRoof.position.y = ROOF_HEIGHT;
scene.add(invisibleRoof);

// ======================================================
// PLAYER - CHUCKLE NUTS
// ======================================================

const player = new THREE.Group();
scene.add(player);

const visual = new THREE.Group();
player.add(visual);

const torso = new THREE.Group();
visual.add(torso);

// Hoodie body
sphere(torso, M.hoodie, 0, 1.13, 0, 0.35, 0.45, 0.205, true);
sphere(torso, M.hoodie, 0, 1.38, 0, 0.38, 0.17, 0.205, true);
sphere(torso, M.hoodieLight, -0.12, 1.29, -0.135, 0.16, 0.14, 0.075);
sphere(torso, M.hoodieLight, 0.12, 1.29, -0.135, 0.16, 0.14, 0.075);
sphere(torso, M.hoodieDark, 0, 1.04, -0.16, 0.23, 0.12, 0.055);

// Shirt and hood
sphere(torso, M.shirt, 0, 1.15, -0.19, 0.19, 0.29, 0.035);
sphere(torso, M.hoodieDark, 0, 1.49, 0.115, 0.27, 0.23, 0.12, true);
sphere(torso, M.hoodieLight, 0, 1.48, 0.015, 0.20, 0.13, 0.045);

// Hoodie panels
sphere(torso, M.hoodieLight, -0.16, 1.14, -0.145, 0.14, 0.34, 0.055);
sphere(torso, M.hoodie, 0.16, 1.14, -0.145, 0.14, 0.34, 0.055);

// Zipper
function segment(parent, material, start, end, radius = 0.01) {
const a = new THREE.Vector3(...start);
const b = new THREE.Vector3(...end);
const direction = new THREE.Vector3().subVectors(b, a);

const object = mesh(
new THREE.CylinderGeometry(radius, radius, direction.length(), 10),
material, parent,
...a.clone().add(b).multiplyScalar(0.5).toArray()
);

object.quaternion.setFromUnitVectors(
new THREE.Vector3(0, 1, 0),
direction.normalize()
);
return object;
}

segment(torso, M.zipper, [0, 1.43, -0.215], [0, 0.85, -0.18], 0.009);

// Spider logo
sphere(torso, M.spider, 0, 1.15, -0.225, 0.03, 0.05, 0.009);
sphere(torso, M.spider, 0, 1.21, -0.223, 0.02, 0.022, 0.009);

for (const side of [-1, 1]) {
for (let i = 0; i < 4; i++) {
const y = 1.20 - i * 0.035;
const spread = 0.07 + (i % 2) * 0.025;
segment(torso, M.spider,
[side * 0.015, y, -0.228],
[side * spread, y + 0.025, -0.228], 0.005);
segment(torso, M.spider,
[side * spread, y + 0.025, -0.228],
[side * (spread + 0.025), y - 0.015, -0.228], 0.005);
}
}

// Head and neck
const head = new THREE.Group();
head.position.set(0, 1.78, 0);
torso.add(head);

mesh(
new THREE.CapsuleGeometry(0.105, 0.46, 8, 20),
M.skin, head, 0, -0.30, 0, true
);

sphere(head, M.skin, 0, 0, 0, 0.205, 0.255, 0.19, true);
sphere(head, M.skin, 0, -0.115, -0.015, 0.17, 0.12, 0.17);

for (const side of [-1, 1]) {
sphere(head, M.skinLight, side * 0.12, -0.045, -0.13, 0.07, 0.065, 0.045);
sphere(head, M.skin, side * 0.203, 0.005, 0, 0.055, 0.085, 0.065);
sphere(head, M.white, side * 0.078, 0.035, -0.171, 0.047, 0.032, 0.023);
sphere(head, M.eye, side * 0.078, 0.033, -0.193, 0.018, 0.025, 0.012);
segment(head, M.eyebrow,
[side * 0.13, 0.095, -0.17],
[side * 0.045, 0.105, -0.18], 0.012);
}

sphere(head, M.skinLight, 0, -0.005, -0.18, 0.035, 0.065, 0.045);
segment(head, M.mouth, [-0.047, -0.135, -0.173], [0.047, -0.135, -0.173], 0.008);

// Curly dark hair
sphere(head, M.hair, 0, 0.13, 0.025, 0.225, 0.15, 0.20, true);
sphere(head, M.hair, 0, 0.10, -0.12, 0.205, 0.09, 0.10);

for (let i = 0; i < 125; i++) {
const angle = i * 2.399;
const radius = 0.025 + (i % 9) * 0.020;
const x = Math.cos(angle) * radius;
const z = Math.sin(angle) * radius * 0.78;
const y = 0.15 + (i % 6) * 0.016;
const size = 0.024 + (i % 4) * 0.009;

sphere(head, M.hair, x, y, z,
size, size * 0.88, size * 0.95);
}

for (const side of [-1, 1]) {
for (let i = 0; i < 11; i++) {
sphere(
head, M.hair,
side * (0.17 + (i % 2) * 0.025),
0.12 - i * 0.025,
-0.025 + (i % 3) * 0.045,
0.045, 0.042, 0.045
);
}
}

// Back of hair
sphere(head, M.hair, 0, 0.025, 0.115, 0.195, 0.205, 0.13, true);

for (let row = 0; row < 7; row++) {
for (let col = -3; col <= 3; col++) {
const x = col * 0.047 + (row % 2) * 0.018;
const nx = x / 0.20;
const depth = Math.sqrt(Math.max(0.12, 1 - nx * nx));
const z = 0.115 + depth * 0.105;
const size = 0.035 + ((row + col + 8) % 3) * 0.006;

sphere(head, M.hair, x, 0.17 - row * 0.052, z,
size, size * 0.95, size * 0.8);
}
}

// ======================================================
// ARMS AND LEGS
// ======================================================

const arms = {};
const legs = {};

for (const side of [-1, 1]) {
const arm = new THREE.Group();
arm.position.set(side * 0.36, 1.37, -0.08);
torso.add(arm);

sphere(arm, M.hoodie, 0, -0.035, 0, 0.145, 0.15, 0.14, true);

mesh(
new THREE.CapsuleGeometry(0.112, 0.29, 8, 20),
M.hoodie, arm, 0, -0.21, 0, true
);

const elbow = new THREE.Group();
elbow.position.set(0, -0.39, 0);
arm.add(elbow);

sphere(elbow, M.hoodie, 0, 0, 0, 0.115, 0.12, 0.11);

mesh(
new THREE.CapsuleGeometry(0.098, 0.28, 8, 20),
M.hoodie, elbow, 0, -0.16, 0, true
);

mesh(
new THREE.CapsuleGeometry(0.064, 0.08, 8, 12),
M.skin, elbow, 0, -0.39, -0.005
);

sphere(elbow, M.skin, 0, -0.46, -0.015, 0.075, 0.085, 0.045);

for (let f = 0; f < 4; f++) {
mesh(
new THREE.CapsuleGeometry(0.014, 0.055, 4, 8),
M.skin, elbow, (f - 1.5) * 0.033, -0.525, -0.025
);
}

arms[side] = { shoulder: arm, elbow };

const leg = new THREE.Group();
leg.position.set(side * 0.17, 0.83, 0);
torso.add(leg);

sphere(leg, M.pants, 0, -0.045, 0, 0.155, 0.18, 0.15, true);

mesh(
new THREE.CapsuleGeometry(0.125, 0.32, 8, 20),
M.pants, leg, 0, -0.20, 0, true
);

const knee = new THREE.Group();
knee.position.set(0, -0.39, 0);
leg.add(knee);

sphere(knee, M.pantsLight, 0, 0, -0.015, 0.12, 0.12, 0.12);

mesh(
new THREE.CapsuleGeometry(0.105, 0.30, 8, 20),
M.pants, knee, 0, -0.18, 0, true
);

sphere(knee, M.shoes, 0, -0.425, -0.075, 0.12, 0.075, 0.19, true);
sphere(knee, M.shoes, 0, -0.44, -0.19, 0.115, 0.065, 0.105);
sphere(knee, M.sole, 0, -0.482, -0.09, 0.125, 0.022, 0.20);

for (let lace = 0; lace < 3; lace++) {
const z = -0.10 - lace * 0.035;
segment(knee, M.shoeWhite,
[-0.035, -0.385, z],
[0.035, -0.385, z], 0.005);
}

legs[side] = { hip: leg, knee };
}

// ======================================================
// FLIGHT ENERGY JETS
// ======================================================

let isFlying = false;
const energyJets = [];

function createEnergyJet(parent, position) {
const jet = new THREE.Group();
jet.position.set(...position);
parent.add(jet);

const outerMat = new THREE.MeshBasicMaterial({
color: 0x087cff,
transparent: true,
opacity: 0.75,
blending: THREE.AdditiveBlending,
depthWrite: false
});

const innerMat = new THREE.MeshBasicMaterial({
color: 0x8eeaff,
transparent: true,
opacity: 0.9,
blending: THREE.AdditiveBlending,
depthWrite: false
});

const outer = mesh(
new THREE.ConeGeometry(0.075, 0.48, 12),
outerMat, jet, 0, 0, 0
);
outer.rotation.x = Math.PI / 2;
outer.position.z = 0.25;

const inner = mesh(
new THREE.ConeGeometry(0.035, 0.32, 12),
innerMat, jet, 0, 0, 0
);
inner.rotation.x = Math.PI / 2;
inner.position.z = 0.20;

jet.visible = false;
energyJets.push({ group: jet, outer, inner, offset: Math.random() * 10 });
}

for (const side of [-1, 1]) {
createEnergyJet(arms[side].elbow, [0, -0.46, 0.045]);
createEnergyJet(legs[side].knee, [0, -0.43, 0.10]);
}

function updateEnergyJets(time) {
for (const jet of energyJets) {
jet.group.visible = isFlying;
if (!isFlying) continue;

const pulse = 1 + Math.sin(time * 18 + jet.offset) * 0.13;
jet.group.scale.set(pulse, pulse, 0.85 + pulse * 0.2);
jet.outer.material.opacity = 0.58 + Math.sin(time * 15 + jet.offset) * 0.15;
jet.inner.material.opacity = 0.75 + Math.sin(time * 20 + jet.offset) * 0.2;
}
}

// ======================================================
// CAPE
// ======================================================

const capeGroup = new THREE.Group();
torso.add(capeGroup);
capeGroup.position.set(0, 1.48, 0.12);

const capeWidthSegments = 36;
const capeLengthSegments = 40;
const capeVertices = [];
const capeIndices = [];

for (let y = 0; y <= capeLengthSegments; y++) {
const t = y / capeLengthSegments;

for (let x = 0; x <= capeWidthSegments; x++) {
const u = (x / capeWidthSegments) * 2 - 1;
const width = 0.34 + t * 0.62 + Math.sin(t * Math.PI) * 0.14;
const shoulderWrap = Math.pow(Math.abs(u), 2) * 0.13;
const lowerCurve = Math.pow(Math.abs(u), 2) * 0.10 * t;
const curvedEdge = Math.pow(Math.abs(u), 2.5) * t * 0.19;

capeVertices.push(
u * width,
-t * 1.95 + curvedEdge + lowerCurve,
0.16 - shoulderWrap + t * 0.11
);
}
}

for (let y = 0; y < capeLengthSegments; y++) {
for (let x = 0; x < capeWidthSegments; x++) {
const a = y * (capeWidthSegments + 1) + x;
const b = a + capeWidthSegments + 1;
capeIndices.push(a, b, a + 1, b, b + 1, a + 1);
}
}

const capeGeometry = new THREE.BufferGeometry();
capeGeometry.setAttribute(
'position',
new THREE.Float32BufferAttribute(capeVertices, 3)
);
capeGeometry.setIndex(capeIndices);
capeGeometry.computeVertexNormals();

const cape = new THREE.Mesh(capeGeometry, M.cape);
cape.castShadow = true;
capeGroup.add(cape);

const capeBasePositions = new Float32Array(capeVertices);

function updateCape(time, delta) {
const positions = capeGeometry.attributes.position;
const intensity = isFlying ? 1 : 0.18;

for (let y = 0; y <= capeLengthSegments; y++) {
const t = y / capeLengthSegments;

for (let x = 0; x <= capeWidthSegments; x++) {
const index = y * (capeWidthSegments + 1) + x;
const u = (x / capeWidthSegments) * 2 - 1;
const base = index * 3;

const wave = Math.sin(time * 5 - t * 7 + u * 2) * 0.14 * t * intensity;
const flutter = Math.sin(time * 8 + u * 5 + t * 4) * 0.045 * t * intensity;

positions.setX(index,
capeBasePositions[base] + u * t * 0.035 * Math.sin(time * 3));
positions.setY(index, capeBasePositions[base + 1]);
positions.setZ(index,
capeBasePositions[base + 2] + wave + flutter);
}
}

positions.needsUpdate = true;
capeGeometry.computeVertexNormals();

capeGroup.scale.y = THREE.MathUtils.damp(
capeGroup.scale.y, isFlying ? 1 : 0.72, 5, delta
);
}

// ======================================================
// MOVEMENT SETTINGS
// ======================================================

const keys = {};
let verticalVelocity = 0;
let isGrounded = true;
let flightLean = 0;

const gravity = -22;
const jumpStrength = 8;
const walkSpeed = 4;
const runSpeed = 8;
const flySpeed = 10;

let currentSpeed = 0;

// ======================================================
// CAMERA
// ======================================================

let cameraYaw = 0;
let cameraPitch = 0.12;

const cameraDistance = 6;
const cameraHeight = 2.1;
let pointerLocked = false;

renderer.domElement.addEventListener('click', function () {
renderer.domElement.requestPointerLock();
});

document.addEventListener('pointerlockchange', function () {
pointerLocked = document.pointerLockElement === renderer.domElement;
});

document.addEventListener('mousemove', function (event) {
if (!pointerLocked) return;

cameraYaw -= event.movementX * 0.0025;
cameraPitch -= event.movementY * 0.002;

cameraPitch = THREE.MathUtils.clamp(cameraPitch, -0.35, 0.65);
});

// ======================================================
// KEYBOARD CONTROLS
// ======================================================

document.addEventListener('keydown', function (event) {
keys[event.code] = true;

if (event.code === 'Space' && !event.repeat) {
if (!isFlying && isGrounded) {
verticalVelocity = jumpStrength;
isGrounded = false;
}
}

if (event.code === 'KeyF' && !event.repeat) {
isFlying = !isFlying;

if (isFlying) {
verticalVelocity = 0;
isGrounded = false;
}
}
});

document.addEventListener('keyup', function (event) {
keys[event.code] = false;
});

window.addEventListener('keydown', function (event) {
if ([
'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'
].includes(event.code)) {
event.preventDefault();
}
});

// ======================================================
// CAMERA FOLLOW
// ======================================================

const cameraTarget = new THREE.Vector3();
const desiredCameraPosition = new THREE.Vector3();

function updateCamera() {
const forward = new THREE.Vector3(
-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw)
);

cameraTarget.set(
player.position.x,
player.position.y + cameraHeight,
player.position.z
);

desiredCameraPosition.copy(cameraTarget);
desiredCameraPosition.addScaledVector(forward, -cameraDistance);
desiredCameraPosition.y += Math.sin(cameraPitch) * cameraDistance;

camera.position.lerp(desiredCameraPosition, 0.14);
camera.lookAt(cameraTarget);
}

// ======================================================
// CHARACTER ANIMATION
// ======================================================

let animationTime = 0;

function updateCharacterAnimation(delta) {
animationTime += delta;

const speedRatio = THREE.MathUtils.clamp(currentSpeed / runSpeed, 0, 1);
const isMoving = currentSpeed > 0.2;
const isIdle = !isMoving && isGrounded && !isFlying;

let armSwing = 0;
let legSwing = 0;
let bounce = 0;
let lean = 0;

if (isIdle) {
const breathing = Math.sin(animationTime * 1.8);
torso.scale.y = THREE.MathUtils.damp(
torso.scale.y, 1 + breathing * 0.007, 5, delta
);
bounce = breathing * 0.008;
armSwing = 0.025;
} else {
torso.scale.y = THREE.MathUtils.damp(torso.scale.y, 1, 8, delta);
}

if (isMoving && currentSpeed <= walkSpeed + 0.5) {
armSwing = 0.45;
legSwing = 0.50;
bounce = Math.abs(Math.sin(animationTime * 8)) * 0.025;
lean = 0.04;
}

if (isMoving && currentSpeed > walkSpeed + 0.5) {
armSwing = 0.85;
legSwing = 0.95;
bounce = Math.abs(Math.sin(animationTime * 11)) * 0.055;
lean = 0.12;
}

if (!isGrounded && !isFlying) {
armSwing = -0.8;
legSwing = 0.25;
lean = -0.08;
}

if (isFlying) {
const targetFlightLean = keys['KeyW'] ? 1 : 0;
flightLean = THREE.MathUtils.damp(flightLean, targetFlightLean, 2.8, delta);
lean = -flightLean * 1.48;
armSwing = THREE.MathUtils.lerp(0.05, Math.PI, flightLean);
legSwing = 0.15 * flightLean;
} else {
flightLean = 0;
}

const wave = Math.sin(
animationTime * (currentSpeed > walkSpeed + 0.5 ? 11 : 8)
);

for (const side of [-1, 1]) {
const arm = arms[side];
const leg = legs[side];

let armTarget = isFlying ? armSwing : armSwing * wave * side;
if (!isFlying) armTarget = Math.max(armTarget, 0.02);

arm.shoulder.rotation.x = THREE.MathUtils.damp(
arm.shoulder.rotation.x, armTarget, 7, delta
);

arm.shoulder.rotation.z = THREE.MathUtils.damp(
arm.shoulder.rotation.z,
side * THREE.MathUtils.lerp(0.04, 0.12, flightLean),
7, delta
);

arm.elbow.rotation.x = THREE.MathUtils.damp(
arm.elbow.rotation.x,
Math.max(isFlying ? -0.12 : (isMoving ? -0.25 : -0.05), 0.02),
7, delta
);

leg.hip.rotation.x = THREE.MathUtils.damp(
leg.hip.rotation.x,
isFlying ? -0.12 * flightLean : legSwing * wave * side,
7, delta
);

leg.knee.rotation.x = THREE.MathUtils.damp(
leg.knee.rotation.x,
isFlying ? 0.12 * flightLean :
Math.max(0, -wave * side) * speedRatio * 0.65,
7, delta
);
}

torso.position.y = THREE.MathUtils.damp(torso.position.y, bounce, 8, delta);
torso.rotation.x = THREE.MathUtils.damp(torso.rotation.x, lean, 7, delta);

head.rotation.x = THREE.MathUtils.damp(
head.rotation.x,
isFlying ? flightLean * 1.48 : (!isGrounded ? 0.05 : 0),
7, delta
);

if (isIdle) {
head.rotation.y = Math.sin(animationTime * 0.8) * 0.025;
head.rotation.z = THREE.MathUtils.damp(
head.rotation.z, Math.sin(animationTime * 0.65) * 0.012, 4, delta
);
} else {
head.rotation.y = THREE.MathUtils.damp(head.rotation.y, 0, 8, delta);
head.rotation.z = THREE.MathUtils.damp(head.rotation.z, 0, 8, delta);
}
}

// ======================================================
// HEALTH HUD
// ======================================================

let health = 100;

const hud = document.createElement('div');
hud.style.cssText = `
position:fixed; inset:0; pointer-events:none;
z-index:10; font-family:Arial,sans-serif;
`;
document.body.appendChild(hud);

const healthContainer = document.createElement('div');
healthContainer.style.cssText = `
position:absolute; bottom:28px; left:25px;
width:210px; color:white; font-weight:bold;
text-shadow:2px 2px 3px black;
`;

healthContainer.innerHTML = `
<div style="margin-bottom:7px;font-size:14px;">
HEALTH <span id="healthNumber">100</span>
</div>
<div style="width:100%;height:15px;background:#252525;
border:2px solid white;border-radius:8px;overflow:hidden;">
<div id="healthFill" style="width:100%;height:100%;
background:#36dc65;transition:width 0.2s;"></div>
</div>
`;
hud.appendChild(healthContainer);

function updateHealthBar() {
health = THREE.MathUtils.clamp(health, 0, 100);
const fill = document.getElementById('healthFill');
const number = document.getElementById('healthNumber');
if (!fill || !number) return;

fill.style.width = health + '%';
number.textContent = Math.round(health);
fill.style.background =
health > 50 ? '#36dc65' :
health > 25 ? '#ffc12e' : '#ed3434';
}

function damagePlayer(amount) {
health -= amount;
updateHealthBar();
}

function healPlayer(amount) {
health += amount;
updateHealthBar();
}

// ======================================================
// ARENA MINIMAP
// ======================================================

const minimap = document.createElement('canvas');
minimap.width = 200;
minimap.height = 200;

minimap.style.cssText = `
position:absolute; bottom:22px; right:22px;
width:165px; height:165px;
border:3px solid white; border-radius:50%;
background:rgba(12,25,30,0.85);
box-shadow:0 0 15px #00aaff;
`;

hud.appendChild(minimap);
const mapContext = minimap.getContext('2d');

function drawMinimap() {
const ctx = mapContext;
const center = 100;
const scale = 0.43;

ctx.clearRect(0, 0, 200, 200);
ctx.save();
ctx.beginPath();
ctx.arc(center, center, 96, 0, Math.PI * 2);
ctx.clip();

ctx.fillStyle = '#1b293b';
ctx.fillRect(0, 0, 200, 200);

// Arena boundaries
ctx.strokeStyle = '#c7a75b';
ctx.lineWidth = 3;
ctx.strokeRect(
center - ARENA_HALF * scale,
center - ARENA_HALF * scale,
ARENA_SIZE * scale,
ARENA_SIZE * scale
);

// Grid
ctx.strokeStyle = 'rgba(80,190,255,0.25)';
ctx.lineWidth = 1;

for (let i = 0; i <= 200; i += 20) {
ctx.beginPath();
ctx.moveTo(i, 0);
ctx.lineTo(i, 200);
ctx.stroke();

ctx.beginPath();
ctx.moveTo(0, i);
ctx.lineTo(200, i);
ctx.stroke();
}

// Central coliseum
ctx.fillStyle = '#78899c';
ctx.beginPath();
ctx.arc(center, center, 43 * scale, 0, Math.PI * 2);
ctx.fill();

ctx.strokeStyle = '#00d9ff';
ctx.lineWidth = 2;
ctx.beginPath();
ctx.arc(center, center, 43 * scale, 0, Math.PI * 2);
ctx.stroke();

// Castle markers
ctx.fillStyle = '#e2bd69';
for (const [x, z] of [[0, -145], [-145, 0], [145, 0], [0, 145]]) {
ctx.fillRect(
center + x * scale - 4,
center + z * scale - 4,
8, 8
);
}

// Player marker
ctx.save();
ctx.translate(center, center);
ctx.rotate(-player.rotation.y);
ctx.fillStyle = '#ffffff';
ctx.strokeStyle = '#111111';
ctx.lineWidth = 2;
ctx.beginPath();
ctx.moveTo(0, -13);
ctx.lineTo(9, 9);
ctx.lineTo(0, 5);
ctx.lineTo(-9, 9);
ctx.closePath();
ctx.fill();
ctx.stroke();
ctx.restore();

ctx.restore();
}

// ======================================================
// MENU BUTTON
// ======================================================

const menuButton = document.createElement('button');
menuButton.textContent = 'MENU';

menuButton.style.cssText = `
position:fixed; top:20px; right:20px;
padding:11px 20px; background:#151515;
color:white; border:2px solid white;
border-radius:6px; font-size:14px;
font-weight:bold; cursor:pointer;
pointer-events:auto; z-index:20;
`;

document.body.appendChild(menuButton);

menuButton.addEventListener('click', function () {
if (document.pointerLockElement) {
document.exitPointerLock();
}
window.location.href = './index.html';
});

// ======================================================
// GAME LOOP
// ======================================================

const clock = new THREE.Clock();
const forwardVector = new THREE.Vector3();
const rightVector = new THREE.Vector3();
const movementDirection = new THREE.Vector3();

function update() {
requestAnimationFrame(update);

const delta = Math.min(clock.getDelta(), 0.05);

let moveForward = 0;
let moveSideways = 0;

if (keys['KeyW']) moveForward += 1;
if (keys['KeyS']) moveForward -= 1;
if (keys['KeyA']) moveSideways -= 1;
if (keys['KeyD']) moveSideways += 1;

const moving = moveForward !== 0 || moveSideways !== 0;

if (moving) {
const inputLength = Math.sqrt(
moveForward * moveForward + moveSideways * moveSideways
);

moveForward /= inputLength;
moveSideways /= inputLength;

forwardVector.set(
-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw)
);

rightVector.set(
Math.cos(cameraYaw), 0, -Math.sin(cameraYaw)
);

movementDirection.set(0, 0, 0);
movementDirection.addScaledVector(forwardVector, moveForward);
movementDirection.addScaledVector(rightVector, moveSideways);
movementDirection.normalize();

const isRunning = keys['ShiftLeft'] || keys['ShiftRight'];

const targetSpeed = isFlying
? (isRunning ? flySpeed * 1.5 : flySpeed)
: (isRunning ? runSpeed : walkSpeed);

currentSpeed = THREE.MathUtils.damp(
currentSpeed, targetSpeed, 8, delta
);

player.position.addScaledVector(
movementDirection, currentSpeed * delta
);

const targetRotation = Math.atan2(
-movementDirection.x, -movementDirection.z
);

const angleDifference = Math.atan2(
Math.sin(targetRotation - player.rotation.y),
Math.cos(targetRotation - player.rotation.y)
);

player.rotation.y += angleDifference * Math.min(1, delta * 12);
} else {
currentSpeed = THREE.MathUtils.damp(currentSpeed, 0, 8, delta);

if (!isFlying) {
const angleDifference = Math.atan2(
Math.sin(cameraYaw - player.rotation.y),
Math.cos(cameraYaw - player.rotation.y)
);
player.rotation.y += angleDifference * Math.min(1, delta * 5);
}
}

// VERTICAL MOVEMENT
if (isFlying) {
const verticalInput =
(keys['Space'] ? 1 : 0) -
((keys['ControlLeft'] || keys['ControlRight']) ? 1 : 0);

verticalVelocity = THREE.MathUtils.damp(
verticalVelocity, verticalInput * 5, 8, delta
);

player.position.y += verticalVelocity * delta;

// INVISIBLE ROOF
if (player.position.y > ROOF_HEIGHT - 2) {
player.position.y = ROOF_HEIGHT - 2;
verticalVelocity = 0;
}

if (player.position.y < 0) {
player.position.y = 0;
verticalVelocity = 0;
}
} else {
verticalVelocity += gravity * delta;
player.position.y += verticalVelocity * delta;

if (player.position.y <= 0) {
player.position.y = 0;
verticalVelocity = 0;
isGrounded = true;
}
}

// KEEP THE PLAYER INSIDE THE ARENA
player.position.x = THREE.MathUtils.clamp(
player.position.x, -ARENA_LIMIT, ARENA_LIMIT
);

player.position.z = THREE.MathUtils.clamp(
player.position.z, -ARENA_LIMIT, ARENA_LIMIT
);

// Update character and effects
updateCharacterAnimation(delta);
updateCape(animationTime, delta);
updateEnergyJets(animationTime);

updateHealthBar();
drawMinimap();
updateCamera();

renderer.render(scene, camera);
}

// ======================================================
// WINDOW RESIZE
// ======================================================

window.addEventListener('resize', function () {
camera.aspect = window.innerWidth / window.innerHeight;
camera.updateProjectionMatrix();
renderer.setSize(window.innerWidth, window.innerHeight);
});

// ======================================================
// START GAME
// ======================================================

player.position.set(0, 0, 85);

console.log('THE TRAGIC 3 - GIANT BATTLE ARENA LOADED');

update();
