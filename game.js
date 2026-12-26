import * as THREE from 'three';


// ==========================================
// THE TRAGIC 3 - CHUCKLE NUTS
// SLIM REALISTIC COMIC BOOK EDITION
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


const fillLight = new THREE.DirectionalLight(0x9abaff, 1.0);
fillLight.position.set(15, 10, -20);
scene.add(fillLight);


// Soft warm rim light for comic-style highlights
const rimLight = new THREE.DirectionalLight(0xffd6b0, 1.25);
rimLight.position.set(20, 18, 25);
scene.add(rimLight);


// ==========================================
// MATERIALS
// ==========================================


function toonMaterial(color, extra = {}) {
    return new THREE.MeshToonMaterial({
        color,
        gradientMap: toonGradient,
        ...extra
    });
}


const materials = {
    hoodie: toonMaterial(0x858b95),
    hoodieDark: toonMaterial(0x424954),
    hoodieLight: toonMaterial(0xb9c0ca),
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
    sole: toonMaterial(0xd9d9d9)
};


// ==========================================
// THIN COMIC OUTLINES
// ==========================================


// Shared material keeps the outline effect lightweight.
const outlineMaterial = new THREE.MeshBasicMaterial({
    color: 0x17151b,
    side: THREE.BackSide
});


function makeMesh(
    geometry, material, parent, x, y, z, outlined = false
) {
    const mesh = new THREE.Mesh(geometry, material);


    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);


    if (outlined) {
        const outline = new THREE.Mesh(
            geometry,
            outlineMaterial
        );


        // The outline is a child, so it inherits all scaling
        // and rotation from the original body part.
        outline.scale.setScalar(1.018);
        outline.castShadow = false;
        outline.receiveShadow = false;
        outline.renderOrder = 1;


        mesh.renderOrder = 2;
        mesh.add(outline);
    }


    return mesh;
}


function ellipsoid(
    parent, material, position, scale,
    segments = 32, outlined = false
) {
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


function capsule(
    parent, material, radius, length, position,
    rotation = [0, 0, 0], outlined = false
) {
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


function segment(
    parent, material, start, end, radius, outlined = false
) {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const direction = new THREE.Vector3().subVectors(b, a);


    const mesh = makeMesh(
        new THREE.CylinderGeometry(
            radius, radius, direction.length(), 12
        ),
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
// CHUCKLE NUTS MODEL
// ==========================================


const player = new THREE.Group();
scene.add(player);


const visual = new THREE.Group();
player.add(visual);


// ==========================================
// TORSO AND HOODIE
// ==========================================


const torso = new THREE.Group();
visual.add(torso);


// Main slim torso
ellipsoid(
    torso, materials.hoodie,
    [0, 1.13, 0],
    [0.305, 0.46, 0.19],
    32, true
);


// Chest shape
ellipsoid(
    torso, materials.hoodie,
    [0, 1.36, 0],
    [0.315, 0.16, 0.185],
    32, true
);


// Shirt underneath
ellipsoid(
    torso, materials.shirt,
    [0, 1.15, -0.176],
    [0.19, 0.29, 0.035]
);


// Hood behind neck
ellipsoid(
    torso, materials.hoodieDark,
    [0, 1.49, 0.115],
    [0.25, 0.23, 0.115],
    32, true
);


// Hoodie front panels
ellipsoid(
    torso, materials.hoodieLight,
    [-0.155, 1.14, -0.145],
    [0.125, 0.345, 0.055]
);


ellipsoid(
    torso, materials.hoodie,
    [0.155, 1.14, -0.145],
    [0.125, 0.345, 0.055]
);


// Zipper
segment(
    torso, materials.zipper,
    [0, 1.43, -0.207],
    [0, 0.85, -0.18],
    0.008
);


ellipsoid(
    torso, materials.zipper,
    [0, 1.42, -0.215],
    [0.016, 0.03, 0.01],
    12
);


// Hoodie drawstrings
for (const side of [-1, 1]) {
    segment(
        torso, materials.hoodieDark,
        [side * 0.065, 1.42, -0.195],
        [side * 0.085, 1.20, -0.205],
        0.008
    );
}


// Front pocket
ellipsoid(
    torso, materials.hoodieDark,
    [0, 0.94, -0.178],
    [0.18, 0.075, 0.025]
);


segment(
    torso, materials.hoodieLight,
    [-0.14, 1.01, -0.20],
    [0.14, 1.01, -0.20],
    0.005
);


// Extra hoodie seam details
for (const side of [-1, 1]) {
    segment(
        torso, materials.hoodieDark,
        [side * 0.255, 1.32, -0.105],
        [side * 0.265, 0.98, -0.12],
        0.004
    );


    // Shoulder highlight
    segment(
        torso, materials.hoodieLight,
        [side * 0.08, 1.52, -0.10],
        [side * 0.23, 1.47, -0.08],
        0.009
    );
}


// ==========================================
// SPIDER GRAPHIC
// ==========================================


ellipsoid(
    torso, materials.spider,
    [0, 1.15, -0.215],
    [0.03, 0.05, 0.009],
    16
);


ellipsoid(
    torso, materials.spider,
    [0, 1.21, -0.213],
    [0.02, 0.022, 0.009],
    16
);


for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
        const y = 1.20 - i * 0.035;
        const spread = 0.07 + (i % 2) * 0.025;


        segment(
            torso, materials.spider,
            [side * 0.015, y, -0.218],
            [side * spread, y + 0.025, -0.218],
            0.005
        );


        segment(
            torso, materials.spider,
            [side * spread, y + 0.025, -0.218],
            [side * (spread + 0.025), y - 0.015, -0.218],
            0.005
        );
    }
}


// ==========================================
// HEAD AND FACE
// ==========================================


const head = new THREE.Group();
head.position.set(0, 1.61, 0);


// IMPORTANT: Head is now attached to the torso.
// It will follow the torso's flying lean.
torso.add(head);


// Neck
capsule(
    head, materials.skin,
    0.105, 0.15,
    [0, -0.22, 0],
    [0, 0, 0],
    true
);


// Head
ellipsoid(
    head, materials.skin,
    [0, 0, 0],
    [0.205, 0.255, 0.19],
    32, true
);


// Jaw
ellipsoid(
    head, materials.skin,
    [0, -0.115, -0.015],
    [0.17, 0.12, 0.17],
    24, true
);


// Cheeks
for (const side of [-1, 1]) {
    ellipsoid(
        head, materials.skinLight,
        [side * 0.12, -0.045, -0.13],
        [0.07, 0.065, 0.045],
        20
    );
}


// Ears
for (const side of [-1, 1]) {
    ellipsoid(
        head, materials.skin,
        [side * 0.203, 0.005, 0],
        [0.055, 0.085, 0.065],
        20
    );


    ellipsoid(
        head, materials.skinDark,
        [side * 0.224, 0.005, -0.008],
        [0.018, 0.045, 0.025],
        16
    );
}


// Eyes
for (const side of [-1, 1]) {
    ellipsoid(
        head, materials.white,
        [side * 0.078, 0.035, -0.171],
        [0.047, 0.032, 0.023],
        20
    );


    ellipsoid(
        head, materials.eye,
        [side * 0.078, 0.033, -0.193],
        [0.018, 0.025, 0.012],
        16
    );


    ellipsoid(
        head, materials.white,
        [side * 0.071, 0.045, -0.205],
        [0.007, 0.009, 0.005],
        10
    );


    segment(
        head, materials.eyebrow,
        [side * 0.13, 0.095, -0.17],
        [side * 0.045, 0.105, -0.18],
        0.012
    );
}


// Nose
ellipsoid(
    head, materials.skinLight,
    [0, -0.005, -0.18],
    [0.035, 0.065, 0.045],
    20
);


ellipsoid(
    head, materials.skin,
    [0, -0.052, -0.205],
    [0.04, 0.025, 0.035],
    20
);


// Mouth
segment(
    head, materials.mouth,
    [-0.047, -0.135, -0.173],
    [0.047, -0.135, -0.173],
    0.008
);


ellipsoid(
    head, materials.skinLight,
    [0, -0.151, -0.174],
    [0.032, 0.009, 0.008],
    16
);


// ==========================================
// CURLY HAIR
// ==========================================


ellipsoid(
    head, materials.hair,
    [0, 0.13, 0.025],
    [0.225, 0.15, 0.20],
    32, true
);


ellipsoid(
    head, materials.hair,
    [0, 0.10, -0.12],
    [0.205, 0.09, 0.10]
);


for (let i = 0; i < 48; i++) {
    const angle = i * 2.399;
    const radius = 0.055 + (i % 5) * 0.027;


    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius * 0.75;
    const y = 0.16 + (i % 4) * 0.025;


    const curlSize = 0.035 + (i % 3) * 0.008;


    const material =
        i % 7 === 0
            ? materials.hairHighlight
            : (i % 3 === 0
                ? materials.hairLight
                : materials.hair);


    ellipsoid(
        head, material,
        [x, y, z],
        [curlSize, curlSize * 0.9, curlSize],
        14
    );
}


for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
        ellipsoid(
            head,
            i % 2 === 0 ? materials.hair : materials.hairLight,
            [
                side * (0.18 + (i % 2) * 0.015),
                0.10 - i * 0.035,
                -0.015 + i * 0.035
            ],
            [0.045, 0.05, 0.05],
            14
        );
    }
}


// ==========================================
// ARMS AND HANDS
// ==========================================


const arms = {};


for (const side of [-1, 1]) {
    const arm = new THREE.Group();


    arm.position.set(side * 0.325, 1.37, 0);


    // Arms are now children of torso, so they follow
    // the body's forward lean while flying.
    torso.add(arm);


    ellipsoid(
        arm, materials.hoodie,
        [0, -0.045, 0],
        [0.125, 0.135, 0.13],
        24, true
    );


    capsule(
        arm, materials.hoodie,
        0.095, 0.28,
        [0, -0.20, 0],
        [0, 0, 0],
        true
    );


    const elbow = new THREE.Group();
    elbow.position.set(0, -0.39, 0);
    arm.add(elbow);


    ellipsoid(
        elbow, materials.hoodie,
        [0, 0, 0],
        [0.10, 0.105, 0.105]
    );


    capsule(
        elbow, materials.hoodie,
        0.085, 0.26,
        [0, -0.16, 0],
        [0, 0, 0],
        true
    );


    capsule(
        elbow, materials.hoodieDark,
        0.088, 0.035,
        [0, -0.33, 0]
    );


    capsule(
        elbow, materials.skin,
        0.064, 0.08,
        [0, -0.39, -0.005]
    );


    ellipsoid(
        elbow, materials.skin,
        [0, -0.46, -0.015],
        [0.075, 0.085, 0.045]
    );


    for (let finger = 0; finger < 4; finger++) {
        const fx = (finger - 1.5) * 0.033;


        capsule(
            elbow, materials.skin,
            0.014, 0.055,
            [fx, -0.525, -0.025]
        );
    }


    capsule(
        elbow, materials.skin,
        0.018, 0.045,
        [side * 0.075, -0.46, -0.015],
        [0, 0, side * -0.8]
    );


    arms[side] = { shoulder: arm, elbow };
}


// ==========================================
// LEGS AND SHOES
// ==========================================


const legs = {};


for (const side of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.17, 0.83, 0);
    visual.add(leg);


    ellipsoid(
        leg, materials.pants,
        [0, -0.045, 0],
        [0.14, 0.17, 0.15],
        24, true
    );


    capsule(
        leg, materials.pants,
        0.115, 0.32,
        [0, -0.20, 0],
        [0, 0, 0],
        true
    );


    const knee = new THREE.Group();
    knee.position.set(0, -0.39, 0);
    leg.add(knee);


    ellipsoid(
        knee, materials.pantsLight,
        [0, 0, -0.015],
        [0.112, 0.12, 0.12]
    );


    capsule(
        knee, materials.pants,
        0.10, 0.30,
        [0, -0.18, 0],
        [0, 0, 0],
        true
    );


    capsule(
        knee, materials.pants,
        0.085, 0.09,
        [0, -0.35, -0.015]
    );


    ellipsoid(
        knee, materials.shoes,
        [0, -0.425, -0.075],
        [0.12, 0.075, 0.19],
        24, true
    );


    ellipsoid(
        knee, materials.shoes,
        [0, -0.44, -0.19],
        [0.115, 0.065, 0.105]
    );


    ellipsoid(
        knee, materials.sole,
        [0, -0.482, -0.09],
        [0.125, 0.022, 0.20]
    );


    // Shoe lace details
    for (let lace = 0; lace < 3; lace++) {
        const laceZ = -0.10 - lace * 0.035;


        segment(
            knee, materials.shoeWhite,
            [-0.035, -0.385, laceZ],
            [0.035, -0.385, laceZ],
            0.005
        );
    }


    segment(
        knee, materials.white,
        [-0.055, -0.40, -0.13],
        [0.055, -0.40, -0.13],
        0.008
    );


    legs[side] = { hip: leg, knee };
}


// ==========================================
// PLAYER MOVEMENT SETTINGS
// ==========================================


const keys = {};


let verticalVelocity = 0;
let isGrounded = true;
let isFlying = false;


const gravity = -22;
const jumpStrength = 8;


const walkSpeed = 4;
const runSpeed = 8;
const flySpeed = 10;


let currentSpeed = 0;


// ==========================================
// CAMERA SETTINGS
// ==========================================


let cameraYaw = 0;
let cameraPitch = 0.12;


const cameraDistance = 5;
const cameraHeight = 2.1;


let pointerLocked = false;


renderer.domElement.addEventListener('click', function () {
    renderer.domElement.requestPointerLock();
});


document.addEventListener('pointerlockchange', function () {
    pointerLocked =
        document.pointerLockElement === renderer.domElement;
});


document.addEventListener('mousemove', function (event) {
    if (!pointerLocked) return;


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
        } else {
            verticalVelocity = 0;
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
// ANIMATION SYSTEM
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


    let breathing = 0;


    // ======================================
    // IDLE: BREATHING AND NATURAL MOVEMENT
    // ======================================


    if (isIdle) {
        breathing = Math.sin(animationTime * 1.8);


        // Gentle breathing in the chest
        const breathingScale = 1 + breathing * 0.007;


        torso.scale.y = THREE.MathUtils.damp(
            torso.scale.y, breathingScale, 5, delta
        );


        // Tiny natural body movement
        torso.rotation.z = THREE.MathUtils.damp(
            torso.rotation.z,
            Math.sin(animationTime * 0.8) * 0.009,
            4, delta
        );


        bounce = breathing * 0.008;
        armSwing = 0.025;


    } else {
        // Smoothly return to normal proportions
        torso.scale.y = THREE.MathUtils.damp(
            torso.scale.y, 1, 8, delta
        );


        torso.rotation.z = THREE.MathUtils.damp(
            torso.rotation.z, 0, 8, delta
        );
    }


    // WALK
    if (isMoving && currentSpeed <= walkSpeed + 0.5) {
        armSwing = 0.45;
        legSwing = 0.50;
        bounce = Math.abs(Math.sin(animationTime * 8)) * 0.025;
        lean = 0.04;
    }


    // RUN
    if (isMoving && currentSpeed > walkSpeed + 0.5) {
        armSwing = 0.85;
        legSwing = 0.95;
        bounce = Math.abs(Math.sin(animationTime * 11)) * 0.055;
        lean = 0.12;
    }


    // JUMP
    if (!isGrounded && !isFlying) {
        armSwing = -0.8;
        legSwing = 0.25;
        lean = -0.08;
    }


    // FLY
    if (isFlying) {
        armSwing = -0.65;
        legSwing = 0.20;
        lean = -0.15;
    }


    const wave = Math.sin(
        animationTime * (
            currentSpeed > walkSpeed + 0.5 ? 11 : 8
        )
    );


    // ======================================
    // ARM AND LEG ANIMATION
    // ======================================


    for (const side of [-1, 1]) {
        const arm = arms[side];
        const leg = legs[side];


        const armTarget = isFlying
            ? -0.65
            : armSwing * wave * side;


        arm.shoulder.rotation.x = THREE.MathUtils.damp(
            arm.shoulder.rotation.x, armTarget, 10, delta
        );


        arm.shoulder.rotation.z = THREE.MathUtils.damp(
            arm.shoulder.rotation.z,
            side * (isFlying ? 0.85 : 0.04),
            8, delta
        );


        const elbowTarget = isFlying
            ? -0.1
            : (isMoving ? -0.25 : -0.05);


        arm.elbow.rotation.x = THREE.MathUtils.damp(
            arm.elbow.rotation.x, elbowTarget, 8, delta
        );


        const legTarget = isFlying
            ? -0.25
            : legSwing * wave * side;


        leg.hip.rotation.x = THREE.MathUtils.damp(
            leg.hip.rotation.x, legTarget, 10, delta
        );


        const kneeTarget = isFlying
            ? 0.35
            : Math.max(0, -wave * side) * speedRatio * 0.65;


        leg.knee.rotation.x = THREE.MathUtils.damp(
            leg.knee.rotation.x, kneeTarget, 10, delta
        );
    }


    // ======================================
    // BODY MOVEMENT
    // ======================================


    torso.position.y = THREE.MathUtils.damp(
        torso.position.y, bounce, 8, delta
    );


    torso.rotation.x = THREE.MathUtils.damp(
        torso.rotation.x, lean, 8, delta
    );


    // ======================================
    // HEAD MOVEMENT
    // ======================================


    // The head is now attached to the torso.
    // This counter-tilt keeps his face looking forward
    // while the body leans into the flying position.
    const headTiltTarget = isFlying
        ? 0.12
        : (!isGrounded ? 0.05 : 0);


    head.rotation.x = THREE.MathUtils.damp(
        head.rotation.x,
        headTiltTarget,
        6, delta
    );


    if (isIdle) {
        head.rotation.y = Math.sin(animationTime * 0.8) * 0.025;


        head.rotation.z = THREE.MathUtils.damp(
            head.rotation.z,
            Math.sin(animationTime * 0.65) * 0.012,
            4, delta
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
// GAME LOOP
// ==========================================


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
            -Math.sin(cameraYaw), 0, -Math.cos(cameraYaw)
        );


        rightVector.set(
            Math.cos(cameraYaw), 0, -Math.sin(cameraYaw)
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
            ? flySpeed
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


    // ======================================
    // JUMPING AND FLYING
    // ======================================


    if (isFlying) {
        const verticalInput =
            (keys['Space'] ? 1 : 0) -
            (keys['ControlLeft'] || keys['ControlRight'] ? 1 : 0);


        verticalVelocity = THREE.MathUtils.damp(
            verticalVelocity, verticalInput * 5, 8, delta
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


    updateCharacterAnimation(delta);
    updateCamera();
    renderer.render(scene, camera);
}


// ==========================================
// WINDOW RESIZE
// ==========================================


window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();


    renderer.setSize(window.innerWidth, window.innerHeight);
});


// ==========================================
// START GAME
// ==========================================


console.log(
    'THE TRAGIC 3 - CHUCKLE NUTS COMIC EDITION LOADED'
);


update();
