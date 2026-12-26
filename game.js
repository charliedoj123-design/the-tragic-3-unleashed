
Charlie Ashton <cashton@wolcottschool.org>
9:25 PM (0 minutes ago)
to charliedoj123

import * as THREE from 'three';

// ==========================================
// THE TRAGIC 3 - CHUCKLE NUTS
// SUPERHERO EDITION
// ==========================================

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8299a3);
scene.fog = new THREE.Fog(0x8299a3, 35, 150);

// CAMERA
const camera = new THREE.PerspectiveCamera(
70, window.innerWidth / window.innerHeight, 0.1, 500
);

// RENDERER
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.appendChild(renderer.domElement);

// ==========================================
// COMIC BOOK SHADING
// ==========================================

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

function toonMaterial(color, extra = {}) {
return new THREE.MeshToonMaterial({
color,
gradientMap: toonGradient,
...extra
});
}

// ==========================================
// LIGHTING
// ==========================================

scene.add(new THREE.HemisphereLight(0xffffff, 0x46534a, 2.1));

const sunlight = new THREE.DirectionalLight(0xffffff, 3.2);
sunlight.position.set(-30, 50, 20);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
sunlight.shadow.camera.left = -60;
sunlight.shadow.camera.right = 60;
sunlight.shadow.camera.top = 60;
sunlight.shadow.camera.bottom = -60;
sunlight.shadow.bias = -0.0002;
scene.add(sunlight);

const fillLight = new THREE.DirectionalLight(0x9abaff, 1);
fillLight.position.set(15, 10, -20);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xffd6b0, 1.25);
rimLight.position.set(20, 18, 25);
scene.add(rimLight);

// ==========================================
// MATERIALS
// ==========================================

const materials = {
hoodie: toonMaterial(0xe6ad20),
hoodieDark: toonMaterial(0x96600d),
hoodieLight: toonMaterial(0xffd95a),

shirt: toonMaterial(0x111318),
pants: toonMaterial(0x252a35),
pantsLight: toonMaterial(0x414958),
shoes: toonMaterial(0x17191e),
shoeWhite: toonMaterial(0xe5e5e5),

skin: toonMaterial(0xb77d59),
skinLight: toonMaterial(0xd69a72),
skinDark: toonMaterial(0x805039),

hair: toonMaterial(0x211711),
hairLight: toonMaterial(0x493023),
hairHighlight: toonMaterial(0x765039),

white: toonMaterial(0xf1eee8),
eye: toonMaterial(0x17120f),
eyebrow: toonMaterial(0x241812),
mouth: toonMaterial(0x572e27),
spider: toonMaterial(0xb6bbc3),
zipper: toonMaterial(0xc6cbd1),
sole: toonMaterial(0xd9d9d9),
cape: toonMaterial(0xb51224),
capeLight: toonMaterial(0xe02b3d)
};

// ==========================================
// COMIC OUTLINES
// ==========================================

const outlineMaterial = new THREE.MeshBasicMaterial({
color: 0x08080b,
side: THREE.BackSide,
depthWrite: false
});

function makeMesh(geometry, material, parent, x, y, z, outlined = false) {
const mesh = new THREE.Mesh(geometry, material);

mesh.position.set(x, y, z);
mesh.castShadow = true;
mesh.receiveShadow = true;
parent.add(mesh);

if (outlined) {
const outline = new THREE.Mesh(geometry, outlineMaterial);
outline.scale.setScalar(1.024);
outline.renderOrder = 1;
mesh.renderOrder = 2;
mesh.add(outline);
}

return mesh;
}

function ellipsoid(parent, material, position, scale, segments = 32, outlined = false) {
const mesh = makeMesh(
new THREE.SphereGeometry(1, segments, 24),
material,
parent,
position[0], position[1], position[2],
outlined
);

mesh.scale.set(scale[0], scale[1], scale[2]);
return mesh;
}

function capsule(parent, material, radius, length, position, rotation = [0, 0, 0], outlined = false) {
const mesh = makeMesh(
new THREE.CapsuleGeometry(radius, length, 8, 20),
material,
parent,
position[0], position[1], position[2],
outlined
);

mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
return mesh;
}

function segment(parent, material, start, end, radius, outlined = false) {
const a = new THREE.Vector3(...start);
const b = new THREE.Vector3(...end);
const direction = new THREE.Vector3().subVectors(b, a);

const mesh = makeMesh(
new THREE.CylinderGeometry(radius, radius, direction.length(), 12),
material,
parent,
...a.clone().add(b).multiplyScalar(0.5).toArray(),
outlined
);

mesh.quaternion.setFromUnitVectors(
new THREE.Vector3(0, 1, 0),
direction.clone().normalize()
);

return mesh;
}

// ==========================================
// GROUND
// ==========================================

const ground = new THREE.Mesh(
new THREE.PlaneGeometry(500, 500),
new THREE.MeshStandardMaterial({
color: 0x435b3c,
roughness: 1
})
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ==========================================
// ENVIRONMENT
// ==========================================

const minimapObjects = [];

function createTree(x, z, scale = 1) {
const tree = new THREE.Group();

const trunk = new THREE.Mesh(
new THREE.CylinderGeometry(0.18, 0.3, 2.5, 10),
new THREE.MeshStandardMaterial({ color: 0x59402c })
);

trunk.position.y = 1.25;
trunk.castShadow = true;
tree.add(trunk);

const leaves = new THREE.Mesh(
new THREE.ConeGeometry(1.5, 4, 10),
new THREE.MeshStandardMaterial({ color: 0x263f2b })
);

leaves.position.y = 3.5;
leaves.castShadow = true;
tree.add(leaves);

tree.position.set(x, 0, z);
tree.scale.setScalar(scale);
scene.add(tree);

minimapObjects.push({
x,
z,
type: 'tree'
});
}

function createRock(x, z, scale = 1) {
const rock = new THREE.Mesh(
new THREE.DodecahedronGeometry(1, 1),
new THREE.MeshStandardMaterial({
color: 0x62645e,
roughness: 1
})
);

rock.position.set(x, scale * 0.35, z);
rock.scale.set(scale, scale * 0.65, scale);
rock.castShadow = true;
rock.receiveShadow = true;
scene.add(rock);

minimapObjects.push({
x,
z,
type: 'rock'
});
}

for (let i = 0; i < 110; i++) {
const x = (Math.random() - 0.5) * 180;
const z = (Math.random() - 0.5) * 180;

if (Math.abs(x) > 9 || Math.abs(z) > 9) {
createTree(x, z, 0.7 + Math.random() * 0.8);
}
}

for (let i = 0; i < 55; i++) {
const x = (Math.random() - 0.5) * 150;
const z = (Math.random() - 0.5) * 150;
createRock(x, z, 0.4 + Math.random() * 1.3);
}

// ==========================================
// PLAYER
// ==========================================

const player = new THREE.Group();
scene.add(player);

const visual = new THREE.Group();
player.add(visual);

const torso = new THREE.Group();
visual.add(torso);

// ==========================================
// MUSCULAR YELLOW ZIP-UP HOODIE
// ==========================================

ellipsoid(torso, materials.hoodie,
[0, 1.13, 0], [0.35, 0.45, 0.205], 32, true);

ellipsoid(torso, materials.hoodie,
[0, 1.38, 0], [0.38, 0.17, 0.205], 32, true);

ellipsoid(torso, materials.hoodieLight,
[-0.12, 1.29, -0.135], [0.16, 0.14, 0.075]);

ellipsoid(torso, materials.hoodieLight,
[0.12, 1.29, -0.135], [0.16, 0.14, 0.075]);

ellipsoid(torso, materials.hoodieDark,
[0, 1.04, -0.16], [0.23, 0.12, 0.055]);

// Black shirt
ellipsoid(torso, materials.shirt,
[0, 1.15, -0.19], [0.19, 0.29, 0.035]);

// Hood
ellipsoid(torso, materials.hoodieDark,
[0, 1.49, 0.115], [0.27, 0.23, 0.12], 32, true);

ellipsoid(torso, materials.hoodieLight,
[0, 1.48, 0.015], [0.20, 0.13, 0.045]);

// Hoodie front panels
ellipsoid(torso, materials.hoodieLight,
[-0.16, 1.14, -0.145], [0.14, 0.34, 0.055]);

ellipsoid(torso, materials.hoodie,
[0.16, 1.14, -0.145], [0.14, 0.34, 0.055]);

// Silver zipper
segment(torso, materials.zipper,
[0, 1.43, -0.215], [0, 0.85, -0.18], 0.009, true);

ellipsoid(torso, materials.zipper,
[0, 1.42, -0.22], [0.018, 0.03, 0.01], 12);

segment(torso, materials.zipper,
[0, 1.42, -0.235], [0, 1.37, -0.235], 0.006);

// Hoodie seams and folds
for (const side of [-1, 1]) {
segment(torso, materials.hoodieDark,
[side * 0.065, 1.42, -0.195],
[side * 0.085, 1.20, -0.205], 0.008);

segment(torso, materials.hoodieDark,
[side * 0.28, 1.32, -0.10],
[side * 0.28, 0.98, -0.12], 0.006);

segment(torso, materials.hoodieLight,
[side * 0.10, 1.52, -0.10],
[side * 0.25, 1.47, -0.08], 0.009);

segment(torso, materials.hoodieDark,
[side * 0.19, 0.99, -0.18],
[side * 0.12, 0.96, -0.19], 0.006);

segment(torso, materials.hoodieLight,
[side * 0.22, 1.08, -0.19],
[side * 0.17, 1.04, -0.20], 0.006);
}

ellipsoid(torso, materials.hoodieDark,
[0, 0.94, -0.18], [0.18, 0.075, 0.025]);

// ==========================================
// SPIDER GRAPHIC
// ==========================================

ellipsoid(torso, materials.spider,
[0, 1.15, -0.225], [0.03, 0.05, 0.009], 16);

ellipsoid(torso, materials.spider,
[0, 1.21, -0.223], [0.02, 0.022, 0.009], 16);

for (const side of [-1, 1]) {
for (let i = 0; i < 4; i++) {
const y = 1.20 - i * 0.035;
const spread = 0.07 + (i % 2) * 0.025;

segment(torso, materials.spider,
[side * 0.015, y, -0.228],
[side * spread, y + 0.025, -0.228], 0.005);

segment(torso, materials.spider,
[side * spread, y + 0.025, -0.228],
[side * (spread + 0.025), y - 0.015, -0.228], 0.005);
}
}

// ==========================================
// HEAD AND LONGER NECK
// ==========================================

const head = new THREE.Group();
head.position.set(0, 1.78, 0);
torso.add(head);

capsule(head, materials.skin, 0.105, 0.46,
[0, -0.30, 0], [0, 0, 0], true);

ellipsoid(head, materials.skinLight,
[0, -0.27, -0.085], [0.075, 0.19, 0.045]);

ellipsoid(head, materials.skinDark,
[0, -0.31, 0.055], [0.085, 0.17, 0.045]);

// Head shape
ellipsoid(head, materials.skin,
[0, 0, 0], [0.205, 0.255, 0.19], 32, true);

ellipsoid(head, materials.skin,
[0, -0.115, -0.015], [0.17, 0.12, 0.17]);

for (const side of [-1, 1]) {
ellipsoid(head, materials.skinLight,
[side * 0.12, -0.045, -0.13],
[0.07, 0.065, 0.045]);

ellipsoid(head, materials.skin,
[side * 0.203, 0.005, 0],
[0.055, 0.085, 0.065]);

ellipsoid(head, materials.skinDark,
[side * 0.224, 0.005, -0.008],
[0.018, 0.045, 0.025]);

ellipsoid(head, materials.white,
[side * 0.078, 0.035, -0.171],
[0.047, 0.032, 0.023]);

ellipsoid(head, materials.eye,
[side * 0.078, 0.033, -0.193],
[0.018, 0.025, 0.012]);

ellipsoid(head, materials.white,
[side * 0.071, 0.045, -0.205],
[0.007, 0.009, 0.005], 10);

segment(head, materials.eyebrow,
[side * 0.13, 0.095, -0.17],
[side * 0.045, 0.105, -0.18], 0.012);
}

ellipsoid(head, materials.skinLight,
[0, -0.005, -0.18], [0.035, 0.065, 0.045]);

ellipsoid(head, materials.skin,
[0, -0.052, -0.205], [0.04, 0.025, 0.035]);

segment(head, materials.mouth,
[-0.047, -0.135, -0.173],
[0.047, -0.135, -0.173], 0.008);

// ==========================================
// DETAILED CURLY HAIR
// ==========================================

ellipsoid(head, materials.hair,
[0, 0.13, 0.025], [0.225, 0.15, 0.20], 40, true);

ellipsoid(head, materials.hair,
[0, 0.10, -0.12], [0.205, 0.09, 0.10]);

for (let i = 0; i < 125; i++) {
const angle = i * 2.399;
const radius = 0.025 + (i % 9) * 0.020;

const x = Math.cos(angle) * radius;
const z = Math.sin(angle) * radius * 0.78;
const y = 0.15 + (i % 6) * 0.016;

const curlSize = 0.024 + (i % 4) * 0.009;

let material = materials.hair;

if (i % 11 === 0) {
material = materials.hairHighlight;
} else if (i % 3 === 0) {
material = materials.hairLight;
}

ellipsoid(head, material,
[x, y, z],
[curlSize, curlSize * 0.88, curlSize * 0.95],
16);
}

for (let i = 0; i < 55; i++) {
const angle = i * 2.399 + 0.5;
const radius = 0.04 + (i % 6) * 0.022;

const x = Math.cos(angle) * radius;
const z = Math.sin(angle) * radius * 0.72;
const y = 0.18 + (i % 4) * 0.014;

ellipsoid(head,
i % 5 === 0 ? materials.hairHighlight : materials.hairLight,
[x, y, z],
[0.013, 0.021, 0.013],
10);
}

for (const side of [-1, 1]) {
for (let i = 0; i < 11; i++) {
const y = 0.12 - i * 0.025;
const z = -0.025 + (i % 3) * 0.045;

ellipsoid(head,
i % 3 === 0 ? materials.hairLight : materials.hair,
[side * (0.17 + (i % 2) * 0.025), y, z],
[0.045, 0.042, 0.045],
16);
}
}

for (let i = 0; i < 9; i++) {
const x = (i - 4) * 0.039;

ellipsoid(head,
i % 2 === 0 ? materials.hairLight : materials.hair,
[x, 0.075, -0.155],
[0.034, 0.045, 0.035],
16);
}

for (let i = 0; i < 14; i++) {
const x = (i - 6.5) * 0.027;

const curve = new THREE.CatmullRomCurve3([
new THREE.Vector3(x, 0.18, -0.115),
new THREE.Vector3(x + 0.012, 0.205, -0.12),
new THREE.Vector3(x + 0.018, 0.19, -0.14)
]);

const strand = new THREE.Mesh(
new THREE.TubeGeometry(curve, 8, 0.004, 5, false),
i % 3 === 0 ? materials.hairHighlight : materials.hairLight
);

head.add(strand);
}

// ==========================================
// FULL BACK-OF-HEAD HAIR
// ==========================================

ellipsoid(head, materials.hair,
[0, 0.025, 0.115],
[0.195, 0.205, 0.13], 32, true);

for (let row = 0; row < 7; row++) {
const y = 0.17 - row * 0.052;

for (let col = -3; col <= 3; col++) {
const x = col * 0.047 + (row % 2) * 0.018;

const normalizedX = x / 0.20;
const sideDepth = Math.sqrt(
Math.max(0.12, 1 - normalizedX * normalizedX)
);

const z = 0.115 + sideDepth * 0.105;

const size = 0.035 + ((row + col + 8) % 3) * 0.006;

let hairMaterial = materials.hair;

if ((row + col) % 5 === 0) {
hairMaterial = materials.hairHighlight;
} else if ((row + col) % 3 === 0) {
hairMaterial = materials.hairLight;
}

ellipsoid(head, hairMaterial,
[x, y, z],
[size, size * 0.95, size * 0.8],
16);
}
}

for (let i = 0; i < 19; i++) {
const x = (i - 9) * 0.019;
const y = -0.075 + (i % 3) * 0.018;

ellipsoid(head,
i % 4 === 0 ? materials.hairHighlight : materials.hair,
[x, y, 0.19],
[0.035, 0.04, 0.04],
14);
}

for (const side of [-1, 1]) {
for (let i = 0; i < 8; i++) {
const y = 0.12 - i * 0.033;

ellipsoid(head,
i % 3 === 0 ? materials.hairLight : materials.hair,
[side * (0.16 + (i % 2) * 0.012), y, 0.105],
[0.045, 0.043, 0.05],
14);
}
}

// ==========================================
// SOLID HAIR COLOR DURING FLIGHT
// ==========================================

const hairMaterials = new Set([
materials.hair,
materials.hairLight,
materials.hairHighlight
]);

const hairMeshes = [];

head.traverse((object) => {
if (
object.isMesh &&
hairMaterials.has(object.material)
) {
hairMeshes.push({
mesh: object,
original: object.material
});
}
});

let hairFlightMode = false;

function updateHairFlightColor() {
if (hairFlightMode === isFlying) return;

hairFlightMode = isFlying;

for (const item of hairMeshes) {
item.mesh.material = isFlying
? materials.hair
: item.original;
}
}

// ==========================================
// MUSCULAR ARMS
// ==========================================

const arms = {};

for (const side of [-1, 1]) {
const arm = new THREE.Group();

// Arms brought closer to their natural position
arm.position.set(side * 0.36, 1.37, -0.08);
torso.add(arm);

ellipsoid(arm, materials.hoodie,
[0, -0.035, 0],
[0.145, 0.15, 0.14], 24, true);

ellipsoid(arm, materials.hoodieLight,
[side * 0.025, -0.08, -0.045],
[0.105, 0.12, 0.105]);

capsule(arm, materials.hoodie,
0.112, 0.29, [0, -0.21, 0],
[0, 0, 0], true);

const elbow = new THREE.Group();
elbow.position.set(0, -0.39, 0);
arm.add(elbow);

ellipsoid(elbow, materials.hoodie,
[0, 0, 0], [0.115, 0.12, 0.11]);

capsule(elbow, materials.hoodie,
0.098, 0.28, [0, -0.16, 0],
[0, 0, 0], true);

ellipsoid(elbow, materials.hoodieLight,
[side * 0.025, -0.18, -0.055],
[0.07, 0.15, 0.07]);

capsule(elbow, materials.hoodieDark,
0.09, 0.035, [0, -0.33, 0]);

capsule(elbow, materials.skin,
0.064, 0.08, [0, -0.39, -0.005]);

ellipsoid(elbow, materials.skin,
[0, -0.46, -0.015], [0.075, 0.085, 0.045]);

for (let finger = 0; finger < 4; finger++) {
const fx = (finger - 1.5) * 0.033;

capsule(elbow, materials.skin,
0.014, 0.055, [fx, -0.525, -0.025]);
}

arms[side] = { shoulder: arm, elbow };
}

// ==========================================
// MUSCULAR LEGS
// ==========================================

const legs = {};

for (const side of [-1, 1]) {
const leg = new THREE.Group();
leg.position.set(side * 0.17, 0.83, 0);
torso.add(leg);

ellipsoid(leg, materials.pants,
[0, -0.045, 0], [0.155, 0.18, 0.15], 24, true);

capsule(leg, materials.pants,
0.125, 0.32, [0, -0.20, 0],
[0, 0, 0], true);

ellipsoid(leg, materials.pantsLight,
[0, -0.20, -0.065],
[0.105, 0.16, 0.085]);

const knee = new THREE.Group();
knee.position.set(0, -0.39, 0);
leg.add(knee);

ellipsoid(knee, materials.pantsLight,
[0, 0, -0.015], [0.12, 0.12, 0.12]);

capsule(knee, materials.pants,
0.105, 0.30, [0, -0.18, 0],
[0, 0, 0], true);

ellipsoid(knee, materials.pantsLight,
[0, -0.19, -0.055],
[0.09, 0.15, 0.07]);

ellipsoid(knee, materials.shoes,
[0, -0.425, -0.075],
[0.12, 0.075, 0.19], 24, true);

ellipsoid(knee, materials.shoes,
[0, -0.44, -0.19],
[0.115, 0.065, 0.105]);

ellipsoid(knee, materials.sole,
[0, -0.482, -0.09],
[0.125, 0.022, 0.20]);

for (let lace = 0; lace < 3; lace++) {
const laceZ = -0.10 - lace * 0.035;

segment(knee, materials.shoeWhite,
[-0.035, -0.385, laceZ],
[0.035, -0.385, laceZ], 0.005);
}

legs[side] = { hip: leg, knee };
}

// ==========================================
// BLUE IRON MAN-STYLE FLIGHT ENERGY
// ==========================================

const energyJets = [];

function createEnergyJet(parent, position) {
const jet = new THREE.Group();
jet.position.set(...position);
parent.add(jet);

const outerMaterial = new THREE.MeshBasicMaterial({
color: 0x087cff,
transparent: true,
opacity: 0.75,
blending: THREE.AdditiveBlending,
depthWrite: false
});

const innerMaterial = new THREE.MeshBasicMaterial({
color: 0x8eeaff,
transparent: true,
opacity: 0.9,
blending: THREE.AdditiveBlending,
depthWrite: false
});

const outer = new THREE.Mesh(
new THREE.ConeGeometry(0.075, 0.48, 12),
outerMaterial
);

outer.rotation.x = Math.PI / 2;
outer.position.z = 0.25;
jet.add(outer);

const inner = new THREE.Mesh(
new THREE.ConeGeometry(0.035, 0.32, 12),
innerMaterial
);

inner.rotation.x = Math.PI / 2;
inner.position.z = 0.20;
jet.add(inner);

const glow = new THREE.Mesh(
new THREE.SphereGeometry(0.07, 12, 12),
innerMaterial
);

jet.add(glow);

jet.visible = false;

energyJets.push({
group: jet,
outer,
inner,
offset: Math.random() * 10
});
}

// Hand jets
for (const side of [-1, 1]) {
createEnergyJet(
arms[side].elbow,
[0, -0.46, 0.045]
);
}

// Foot jets
for (const side of [-1, 1]) {
createEnergyJet(
legs[side].knee,
[0, -0.43, 0.10]
);
}

function updateEnergyJets(time) {
for (const jet of energyJets) {
jet.group.visible = isFlying;

if (!isFlying) continue;

const pulse = 1 + Math.sin(
time * 18 + jet.offset
) * 0.13;

jet.group.scale.set(
pulse,
pulse,
0.85 + pulse * 0.2
);

jet.outer.material.opacity =
0.58 + Math.sin(time * 15 + jet.offset) * 0.15;

jet.inner.material.opacity =
0.75 + Math.sin(time * 20 + jet.offset) * 0.2;
}
}

// ==========================================
// LONGER CAPE WITH CURVED EDGES
// ==========================================

const capeGroup = new THREE.Group();
torso.add(capeGroup);

capeGroup.position.set(0, 1.48, 0.12);

const capeWidthSegments = 36;
const capeLengthSegments = 40;

const capeGeometry = new THREE.BufferGeometry();
const capeVertices = [];
const capeIndices = [];

for (let y = 0; y <= capeLengthSegments; y++) {
const t = y / capeLengthSegments;

for (let x = 0; x <= capeWidthSegments; x++) {
const u = (x / capeWidthSegments) * 2 - 1;

const width =
0.34 +
t * 0.62 +
Math.sin(t * Math.PI) * 0.14;

const shoulderWrap =
Math.pow(Math.abs(u), 2) * 0.13;

const lowerCurve =
Math.pow(Math.abs(u), 2) * 0.10 * t;

const curvedEdge =
Math.pow(Math.abs(u), 2.5) * t * 0.19;

const capeDrop = 1.95;

capeVertices.push(
u * width,
-t * capeDrop + curvedEdge + lowerCurve,
0.16 - shoulderWrap + t * 0.11
);
}
}

for (let y = 0; y < capeLengthSegments; y++) {
for (let x = 0; x < capeWidthSegments; x++) {
const a = y * (capeWidthSegments + 1) + x;
const b = a + capeWidthSegments + 1;

capeIndices.push(a, b, a + 1);
capeIndices.push(b, b + 1, a + 1);
}
}

capeGeometry.setAttribute(
'position',
new THREE.Float32BufferAttribute(capeVertices, 3)
);

capeGeometry.setIndex(capeIndices);
capeGeometry.computeVertexNormals();

const cape = new THREE.Mesh(capeGeometry, materials.cape);
cape.castShadow = true;
cape.receiveShadow = true;
capeGroup.add(cape);

const collarCurve = new THREE.CatmullRomCurve3([
new THREE.Vector3(-0.39, 0, 0.10),
new THREE.Vector3(-0.22, 0.015, 0.12),
new THREE.Vector3(0, 0.025, 0.16),
new THREE.Vector3(0.22, 0.015, 0.12),
new THREE.Vector3(0.39, 0, 0.10)
]);

const capeCollar = new THREE.Mesh(
new THREE.TubeGeometry(collarCurve, 24, 0.025, 8, false),
materials.capeLight
);

capeGroup.add(capeCollar);

const capeBasePositions = new Float32Array(capeVertices);

function updateCape(time, delta) {
const positions = capeGeometry.attributes.position;
const intensity = isFlying ? 1 : 0.18;

for (let y = 0; y <= capeLengthSegments; y++) {
const t = y / capeLengthSegments;

for (let x = 0; x <= capeWidthSegments; x++) {
const index = y * (capeWidthSegments + 1) + x;
const u = (x / capeWidthSegments) * 2 - 1;
const baseIndex = index * 3;

const wave =
Math.sin(time * 5 - t * 7 + u * 2) *
0.14 * t * intensity;

const flutter =
Math.sin(time * 8 + u * 5 + t * 4) *
0.045 * t * intensity;

const outwardCurve =
Math.pow(Math.abs(u), 2.2) * 0.13 +
t * 0.11;

const sideMovement =
Math.pow(Math.abs(u), 2) *
Math.sin(time * 3 + t * 4) *
0.055 * intensity;

positions.setX(
index,
capeBasePositions[baseIndex] +
u * t * 0.035 * Math.sin(time * 3)
);

positions.setY(
index,
capeBasePositions[baseIndex + 1]
);

positions.setZ(
index,
capeBasePositions[baseIndex + 2] +
outwardCurve + wave + flutter + sideMovement
);
}
}

positions.needsUpdate = true;
capeGeometry.computeVertexNormals();

const capeScale = isFlying ? 1 : 0.72;

capeGroup.scale.y = THREE.MathUtils.damp(
capeGroup.scale.y,
capeScale,
5,
delta
);
}

// ==========================================
// MOVEMENT SETTINGS
// ==========================================

const keys = {};

let verticalVelocity = 0;
let isGrounded = true;
let isFlying = false;

let flightLean = 0;

const gravity = -22;
const jumpStrength = 8;

const walkSpeed = 4;
const runSpeed = 8;
const flySpeed = 10;

let currentSpeed = 0;

// ==========================================
// CAMERA
// ==========================================

let cameraYaw = 0;
let cameraPitch = 0.12;

const cameraDistance = 5;
const cameraHeight = 2.1;

let pointerLocked = false;

renderer.domElement.addEventListener('click', function () {
if (!menuOpen) {
renderer.domElement.requestPointerLock();
}
});

document.addEventListener('pointerlockchange', function () {
pointerLocked =
document.pointerLockElement === renderer.domElement;
});

document.addEventListener('mousemove', function (event) {
if (!pointerLocked || menuOpen) return;

cameraYaw -= event.movementX * 0.0025;
cameraPitch -= event.movementY * 0.002;

cameraPitch = THREE.MathUtils.clamp(
cameraPitch, -0.35, 0.65
);
});

// ==========================================
// KEYBOARD
// ==========================================

document.addEventListener('keydown', function (event) {
if (menuOpen) return;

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
if (
['Space', 'ArrowUp', 'ArrowDown',
'ArrowLeft', 'ArrowRight'].includes(event.code)
) {
event.preventDefault();
}
});

// ==========================================
// CAMERA FOLLOW
// ==========================================

const cameraTarget = new THREE.Vector3();
const desiredCameraPosition = new THREE.Vector3();

function updateCamera() {
const forward = new THREE.Vector3(
-Math.sin(cameraYaw),
0,
-Math.cos(cameraYaw)
);

cameraTarget.set(
player.position.x,
player.position.y + cameraHeight,
player.position.z
);

desiredCameraPosition.copy(cameraTarget);
desiredCameraPosition.addScaledVector(
forward, -cameraDistance
);

desiredCameraPosition.y +=
Math.sin(cameraPitch) * cameraDistance;

camera.position.lerp(desiredCameraPosition, 0.14);
camera.lookAt(cameraTarget);
}

// ==========================================
// CHARACTER ANIMATION
// ==========================================

let animationTime = 0;

function updateCharacterAnimation(delta) {
animationTime += delta;

const speedRatio = THREE.MathUtils.clamp(
currentSpeed / runSpeed, 0, 1
);

const isMoving = currentSpeed > 0.2;
const isIdle = !isMoving && isGrounded && !isFlying;

let armSwing = 0;
let legSwing = 0;
let bounce = 0;
let lean = 0;

// IDLE BREATHING
if (isIdle) {
const breathing = Math.sin(animationTime * 1.8);
const breathingScale = 1 + breathing * 0.007;

torso.scale.y = THREE.MathUtils.damp(
torso.scale.y, breathingScale, 5, delta
);

bounce = breathing * 0.008;
armSwing = 0.025;
} else {
torso.scale.y = THREE.MathUtils.damp(
torso.scale.y, 1, 8, delta
);
}

// WALKING
if (isMoving && currentSpeed <= walkSpeed + 0.5) {
armSwing = 0.45;
legSwing = 0.50;
bounce = Math.abs(Math.sin(animationTime * 8)) * 0.025;
lean = 0.04;
}

// RUNNING
if (isMoving && currentSpeed > walkSpeed + 0.5) {
armSwing = 0.85;
legSwing = 0.95;
bounce = Math.abs(Math.sin(animationTime * 11)) * 0.055;
lean = 0.12;
}

// JUMPING
if (!isGrounded && !isFlying) {
armSwing = -0.8;
legSwing = 0.25;
lean = -0.08;
}

// FLYING POSTURE
if (isFlying) {
const targetFlightLean = keys['KeyW'] ? 1 : 0;

flightLean = THREE.MathUtils.damp(
flightLean,
targetFlightLean,
2.8,
delta
);

lean = -flightLean * 1.48;

armSwing = THREE.MathUtils.lerp(
0.05,
Math.PI,
flightLean
);

legSwing = 0.15 * flightLean;
} else {
flightLean = 0;
}

const wave = Math.sin(
animationTime *
(currentSpeed > walkSpeed + 0.5 ? 11 : 8)
);

// ARMS AND LEGS
for (const side of [-1, 1]) {
const arm = arms[side];
const leg = legs[side];

let armTarget = isFlying
? armSwing
: armSwing * wave * side;

if (!isFlying) {
armTarget = Math.max(armTarget, 0.02);
}

arm.shoulder.rotation.x = THREE.MathUtils.damp(
arm.shoulder.rotation.x,
armTarget,
7,
delta
);

arm.shoulder.rotation.z = THREE.MathUtils.damp(
arm.shoulder.rotation.z,
side * THREE.MathUtils.lerp(0.04, 0.12, flightLean),
7,
delta
);

const elbowTarget = isFlying
? -0.12
: (isMoving ? -0.25 : -0.05);

arm.elbow.rotation.x = THREE.MathUtils.damp(
arm.elbow.rotation.x,
Math.max(elbowTarget, 0.02),
7,
delta
);

leg.hip.rotation.x = THREE.MathUtils.damp(
leg.hip.rotation.x,
isFlying ? -0.12 * flightLean : legSwing * wave * side,
7,
delta
);

leg.knee.rotation.x = THREE.MathUtils.damp(
leg.knee.rotation.x,
isFlying
? 0.12 * flightLean
: Math.max(0, -wave * side) * speedRatio * 0.65,
7,
delta
);
}

// BODY
torso.position.y = THREE.MathUtils.damp(
torso.position.y, bounce, 8, delta
);

torso.rotation.x = THREE.MathUtils.damp(
torso.rotation.x, lean, 7, delta
);

// HEAD
const headTiltTarget = isFlying
? flightLean * 1.48
: (!isGrounded ? 0.05 : 0);

head.rotation.x = THREE.MathUtils.damp(
head.rotation.x,
headTiltTarget,
7,
delta
);

if (isIdle) {
head.rotation.y =
Math.sin(animationTime * 0.8) * 0.025;

head.rotation.z = THREE.MathUtils.damp(
head.rotation.z,
Math.sin(animationTime * 0.65) * 0.012,
4,
delta
);
} else {
head.rotation.y = THREE.MathUtils.damp(
head.rotation.y, 0, 8, delta
);

head.rotation.z = THREE.MathUtils.damp(
head.rotation.z, 0, 8, delta
);
}
}

// ==========================================
// HEALTH BAR, MINIMAP AND MAIN MENU
// ==========================================

let health = 100;
let menuOpen = false;

const hud = document.createElement('div');

hud.style.cssText = `
position:fixed;
inset:0;
pointer-events:none;
z-index:10;
font-family:Arial,sans-serif;
`;

document.body.appendChild(hud);

// HEALTH BAR
const healthContainer = document.createElement('div');

healthContainer.style.cssText = `
position:absolute;
bottom:28px;
left:25px;
width:210px;
color:white;
font-weight:bold;
text-shadow:2px 2px 3px black;
`;

healthContainer.innerHTML = `
<div style="margin-bottom:7px;font-size:14px;">
HEALTH <span id="healthNumber">100</span>
</div>

<div style="
width:100%;
height:15px;
background:#252525;
border:2px solid white;
border-radius:8px;
overflow:hidden;
">
<div id="healthFill" style="
width:100%;
height:100%;
background:#36dc65;
transition:width 0.2s;
"></div>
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

// Future damage system
function damagePlayer(amount) {
health -= amount;
updateHealthBar();
}

// Future healing system
function healPlayer(amount) {
health += amount;
updateHealthBar();
}

// MINIMAP
const minimap = document.createElement('canvas');

minimap.width = 180;
minimap.height = 180;

minimap.style.cssText = `
position:absolute;
bottom:22px;
right:22px;
width:150px;
height:150px;
border:3px solid white;
border-radius:50%;
background:rgba(12,25,30,0.75);
box-shadow:0 0 12px black;
`;

hud.appendChild(minimap);

const mapContext = minimap.getContext('2d');

function drawMinimap() {
const ctx = mapContext;
const center = 90;
const range = 55;

ctx.clearRect(0, 0, 180, 180);

ctx.save();

ctx.beginPath();
ctx.arc(center, center, 86, 0, Math.PI * 2);
ctx.clip();

ctx.fillStyle = '#233c32';
ctx.fillRect(0, 0, 180, 180);

// Grid
ctx.strokeStyle = 'rgba(255,255,255,0.12)';
ctx.lineWidth = 1;

for (let i = 0; i <= 180; i += 30) {
ctx.beginPath();
ctx.moveTo(i, 0);
ctx.lineTo(i, 180);
ctx.stroke();

ctx.beginPath();
ctx.moveTo(0, i);
ctx.lineTo(180, i);
ctx.stroke();
}

// Nearby environment markers
for (const object of minimapObjects) {
const dx = object.x - player.position.x;
const dz = object.z - player.position.z;

const mapX = center + dx * (center / range);
const mapY = center + dz * (center / range);

if (
mapX < 0 || mapX > 180 ||
mapY < 0 || mapY > 180
) continue;

ctx.fillStyle =
object.type === 'tree' ? '#70a66c' : '#999999';

ctx.beginPath();
ctx.arc(mapX, mapY, 2.5, 0, Math.PI * 2);
ctx.fill();
}

// Player arrow
ctx.save();
ctx.translate(center, center);
ctx.rotate(-player.rotation.y);

ctx.fillStyle = '#ffffff';
ctx.strokeStyle = '#111111';
ctx.lineWidth = 2;

ctx.beginPath();
ctx.moveTo(0, -15);
ctx.lineTo(10, 11);
ctx.lineTo(0, 6);
ctx.lineTo(-10, 11);
ctx.closePath();

ctx.fill();
ctx.stroke();

ctx.restore();
ctx.restore();
}

// MENU BUTTON
const menuButton = document.createElement('button');

menuButton.textContent = 'MENU';

menuButton.style.cssText = `
position:fixed;
top:20px;
right:20px;
padding:11px 20px;
background:#151515;
color:white;
border:2px solid white;
border-radius:6px;
font-size:14px;
font-weight:bold;
cursor:pointer;
pointer-events:auto;
z-index:20;
`;

document.body.appendChild(menuButton);

// MAIN MENU OVERLAY
const menuOverlay = document.createElement('div');

menuOverlay.style.cssText = `
position:fixed;
inset:0;
display:none;
align-items:center;
justify-content:center;
flex-direction:column;
background:rgba(5,10,18,0.92);
color:white;
z-index:30;
font-family:Arial,sans-serif;
`;

menuOverlay.innerHTML = `
<h1 style="
font-size:48px;
letter-spacing:5px;
text-shadow:4px 4px #b51224;
margin-bottom:8px;
">THE TRAGIC 3</h1>

<h2 style="
color:#e6ad20;
margin-bottom:35px;
">CHUCKLE NUTS</h2>

<button id="resumeButton" style="
padding:15px 55px;
font-size:19px;
font-weight:bold;
color:white;
background:#b51224;
border:2px solid white;
border-radius:5px;
cursor:pointer;
">PLAY / RESUME</button>
`;

document.body.appendChild(menuOverlay);

function openMenu() {
menuOpen = true;

for (const key in keys) {
keys[key] = false;
}

if (document.pointerLockElement) {
document.exitPointerLock();
}

menuOverlay.style.display = 'flex';
}

function closeMenu() {
menuOpen = false;
menuOverlay.style.display = 'none';
}

menuButton.addEventListener('click', openMenu);

document.getElementById('resumeButton').addEventListener(
'click',
closeMenu
);

// ==========================================
// GAME LOOP
// ==========================================

const clock = new THREE.Clock();

const forwardVector = new THREE.Vector3();
const rightVector = new THREE.Vector3();
const movementDirection = new THREE.Vector3();

function update() {
requestAnimationFrame(update);

const delta = Math.min(clock.getDelta(), 0.05);

// Pause game while menu is open
if (menuOpen) {
renderer.render(scene, camera);
return;
}

let moveForward = 0;
let moveSideways = 0;

if (keys['KeyW']) moveForward += 1;
if (keys['KeyS']) moveForward -= 1;
if (keys['KeyA']) moveSideways -= 1;
if (keys['KeyD']) moveSideways += 1;

const moving =
moveForward !== 0 || moveSideways !== 0;

if (moving) {
const inputLength = Math.sqrt(
moveForward * moveForward +
moveSideways * moveSideways
);

moveForward /= inputLength;
moveSideways /= inputLength;

forwardVector.set(
-Math.sin(cameraYaw),
0,
-Math.cos(cameraYaw)
);

rightVector.set(
Math.cos(cameraYaw),
0,
-Math.sin(cameraYaw)
);

movementDirection.set(0, 0, 0);

movementDirection.addScaledVector(
forwardVector, moveForward
);

movementDirection.addScaledVector(
rightVector, moveSideways
);

movementDirection.normalize();

const isRunning =
keys['ShiftLeft'] || keys['ShiftRight'];

const targetSpeed = isFlying
? (isRunning ? flySpeed * 1.5 : flySpeed)
: (isRunning ? runSpeed : walkSpeed);

currentSpeed = THREE.MathUtils.damp(
currentSpeed,
targetSpeed,
8,
delta
);

player.position.addScaledVector(
movementDirection,
currentSpeed * delta
);

const targetRotation = Math.atan2(
-movementDirection.x,
-movementDirection.z
);

const angleDifference = Math.atan2(
Math.sin(targetRotation - player.rotation.y),
Math.cos(targetRotation - player.rotation.y)
);

player.rotation.y +=
angleDifference * Math.min(1, delta * 12);

} else {
currentSpeed = THREE.MathUtils.damp(
currentSpeed, 0, 8, delta
);

if (!isFlying) {
const angleDifference = Math.atan2(
Math.sin(cameraYaw - player.rotation.y),
Math.cos(cameraYaw - player.rotation.y)
);

player.rotation.y +=
angleDifference * Math.min(1, delta * 5);
}
}

// VERTICAL MOVEMENT
if (isFlying) {
const verticalInput =
(keys['Space'] ? 1 : 0) -
(
keys['ControlLeft'] ||
keys['ControlRight'] ? 1 : 0
);

verticalVelocity = THREE.MathUtils.damp(
verticalVelocity,
verticalInput * 5,
8,
delta
);

player.position.y += verticalVelocity * delta;

if (player.position.y < 0) {
player.position.y = 0;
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

// UPDATE CHARACTER AND EFFECTS
updateCharacterAnimation(delta);
updateCape(animationTime, delta);

updateHairFlightColor();
updateEnergyJets(animationTime);

updateHealthBar();
drawMinimap();

updateCamera();

renderer.render(scene, camera);
}

// ==========================================
// WINDOW RESIZE
// ==========================================

window.addEventListener('resize', function () {
camera.aspect = window.innerWidth / window.innerHeight;
camera.updateProjectionMatrix();

renderer.setSize(
window.innerWidth, window.innerHeight
);
});

// ==========================================
// START GAME
// ==========================================

console.log('THE TRAGIC 3 - CHUCKLE NUTS LOADED');

update();
