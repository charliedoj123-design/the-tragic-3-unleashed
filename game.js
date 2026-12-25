import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';


// ==========================================
// THE TRAGIC 3 - CHUCKLE NUTS
// ==========================================


const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87a9b5);
scene.fog = new THREE.Fog(0x87a9b5, 40, 180);


const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);


const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);


const clock = new THREE.Clock();


// ==========================================
// LIGHTING
// ==========================================


const sunlight = new THREE.DirectionalLight(0xffffff, 2);
sunlight.position.set(30, 50, 20);
sunlight.castShadow = true;
scene.add(sunlight);


scene.add(
    new THREE.HemisphereLight(0xbad4e8, 0x34402b, 1.5)
);


// ==========================================
// GROUND
// ==========================================


const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshStandardMaterial({
        color: 0x526b39,
        roughness: 1
    })
);


ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);


// ==========================================
// ENVIRONMENT
// ==========================================


function createTree(x, z, size = 1) {
    const tree = new THREE.Group();


    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.18 * size,
            0.28 * size,
            2.5 * size,
            8
        ),
        new THREE.MeshStandardMaterial({ color: 0x60402a })
    );


    trunk.position.y = 1.25 * size;
    trunk.castShadow = true;
    tree.add(trunk);


    const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(1.5 * size, 4 * size, 8),
        new THREE.MeshStandardMaterial({ color: 0x244b2b })
    );


    leaves.position.y = 4 * size;
    leaves.castShadow = true;
    tree.add(leaves);


    tree.position.set(x, 0, z);
    scene.add(tree);
}


[
    [-12, -12, 1.5],
    [10, -18, 1.8],
    [-20, 5, 1.4],
    [18, 8, 1.6],
    [-8, 20, 1.8],
    [24, -5, 1.3],
    [-25, -20, 1.7],
    [5, 28, 1.5],
    [30, 20, 1.8],
    [-30, 15, 1.6],
    [14, -32, 1.7],
    [-18, -35, 1.4]
].forEach(([x, z, size]) => createTree(x, z, size));


function createRock(x, z, size = 1) {
    const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(size, 0),
        new THREE.MeshStandardMaterial({
            color: 0x77776c,
            roughness: 1
        })
    );


    rock.position.set(x, size * 0.5, z);
    rock.rotation.set(Math.random(), Math.random(), Math.random());
    rock.scale.y = 0.7;
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
}


[
    [-5, -8, 1.2],
    [7, -10, 0.8],
    [-15, 12, 1.4],
    [16, 15, 1],
    [3, 18, 0.7],
    [22, -15, 1.3],
    [-24, -8, 0.9],
    [12, 32, 1.1]
].forEach(([x, z, size]) => createRock(x, z, size));


// ==========================================
// CHUCKLE NUTS - CHARACTER MODEL
// ==========================================


const player = new THREE.Group();
scene.add(player);


const hoodieMaterial = new THREE.MeshStandardMaterial({
    color: 0x777d87,
    roughness: 0.95
});


const hoodieDarkMaterial = new THREE.MeshStandardMaterial({
    color: 0x515761,
    roughness: 0.95
});


const shirtMaterial = new THREE.MeshStandardMaterial({
    color: 0x111318,
    roughness: 0.8
});


const pantsMaterial = new THREE.MeshStandardMaterial({
    color: 0x20232b,
    roughness: 0.9
});


const gloveMaterial = new THREE.MeshStandardMaterial({
    color: 0x17191e,
    roughness: 0.8
});


const skinMaterial = new THREE.MeshStandardMaterial({
    color: 0xd29a75,
    roughness: 0.8
});


const hairMaterial = new THREE.MeshStandardMaterial({
    color: 0x171313,
    roughness: 0.95
});


const shoeMaterial = new THREE.MeshStandardMaterial({
    color: 0x101116,
    roughness: 0.85
});


const zipperMaterial = new THREE.MeshStandardMaterial({
    color: 0xb7bec6,
    metalness: 0.65,
    roughness: 0.35
});


const eyeMaterial = new THREE.MeshStandardMaterial({
    color: 0x171313
});


const whiteMaterial = new THREE.MeshStandardMaterial({
    color: 0xf2eee5
});


function makePart(parent, geometry, material, position, scale = null) {
    const mesh = new THREE.Mesh(geometry, material);


    mesh.position.set(...position);


    if (scale) {
        mesh.scale.set(...scale);
    }


    mesh.castShadow = true;
    mesh.receiveShadow = true;


    parent.add(mesh);
    return mesh;
}


// MAIN BODY GROUP
// The entire upper body moves together.


const torso = new THREE.Group();
torso.position.y = 1.55;
player.add(torso);


// HOODIE BODY


makePart(
    torso,
    new THREE.BoxGeometry(0.9, 1.05, 0.5),
    hoodieMaterial,
    [0, 0, 0]
);


// BLACK SHIRT VISIBLE THROUGH HOODIE


makePart(
    torso,
    new THREE.BoxGeometry(0.53, 0.78, 0.035),
    shirtMaterial,
    [0, 0, 0.267]
);


// HOODIE HOOD BEHIND HEAD


makePart(
    torso,
    new THREE.SphereGeometry(0.39, 20, 16),
    hoodieDarkMaterial,
    [0, 0.68, -0.12],
    [1, 1, 0.65]
);


// HOOD OPENING


makePart(
    torso,
    new THREE.TorusGeometry(0.28, 0.045, 10, 24),
    hoodieMaterial,
    [0, 0.72, 0.02],
    [1, 1.1, 0.7]
);


// HOODIE ZIPPER


makePart(
    torso,
    new THREE.BoxGeometry(0.018, 0.85, 0.025),
    zipperMaterial,
    [0, 0, 0.3]
);


// ZIPPER PULL


makePart(
    torso,
    new THREE.BoxGeometry(0.045, 0.09, 0.025),
    zipperMaterial,
    [0, -0.36, 0.32]
);


// HOODIE DRAWSTRINGS


for (const side of [-1, 1]) {
    makePart(
        torso,
        new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6),
        hoodieDarkMaterial,
        [side * 0.12, -0.08, 0.3]
    );


    makePart(
        torso,
        new THREE.SphereGeometry(0.025, 8, 8),
        hoodieDarkMaterial,
        [side * 0.12, -0.21, 0.3]
    );
}


// HOODIE FRONT POCKET


makePart(
    torso,
    new THREE.BoxGeometry(0.52, 0.17, 0.045),
    hoodieDarkMaterial,
    [0, -0.36, 0.27]
);


// POCKET TOP STITCHING


makePart(
    torso,
    new THREE.BoxGeometry(0.53, 0.025, 0.05),
    hoodieMaterial,
    [0, -0.27, 0.29]
);


// SMALL SHOULDER DETAILS


for (const side of [-1, 1]) {
    makePart(
        torso,
        new THREE.BoxGeometry(0.13, 0.12, 0.06),
        hoodieDarkMaterial,
        [side * 0.39, 0.38, 0.22]
    );
}


// ==========================================
// SPIDER GRAPHIC ON SHIRT
// ==========================================


const spiderGroup = new THREE.Group();
spiderGroup.position.set(0, 0.02, 0.303);
torso.add(spiderGroup);


// Spider body


makePart(
    spiderGroup,
    new THREE.SphereGeometry(0.065, 12, 12),
    hoodieMaterial,
    [0, 0, 0]
);


// Spider head


makePart(
    spiderGroup,
    new THREE.SphereGeometry(0.045, 12, 12),
    hoodieMaterial,
    [0, 0.09, 0]
);


// Spider legs


function createSpiderLeg(points) {
    const curve = new THREE.CatmullRomCurve3(
        points.map(point => new THREE.Vector3(...point))
    );


    const geometry = new THREE.TubeGeometry(
        curve,
        12,
        0.012,
        5,
        false
    );


    makePart(
        spiderGroup,
        geometry,
        hoodieMaterial,
        [0, 0, 0]
    );
}


for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
        const y = 0.065 - i * 0.045;
        const outward = 0.13 + (i % 2) * 0.035;


        createSpiderLeg([
            [side * 0.035, y, 0],
            [side * outward * 0.6, y + 0.035, 0],
            [side * outward, y - 0.025, 0]
        ]);
    }
}


// ==========================================
// HEAD AND FACE
// ==========================================


const head = new THREE.Group();
head.position.set(0, 0.91, 0);
torso.add(head);


// Head shape


makePart(
    head,
    new THREE.SphereGeometry(0.31, 24, 20),
    skinMaterial,
    [0, 0, 0],
    [0.88, 1.08, 0.9]
);


// EARS


for (const side of [-1, 1]) {
    makePart(
        head,
        new THREE.SphereGeometry(0.075, 12, 12),
        skinMaterial,
        [side * 0.27, -0.02, 0]
    );
}


// EYES


for (const side of [-1, 1]) {
    makePart(
        head,
        new THREE.SphereGeometry(0.035, 12, 12),
        whiteMaterial,
        [side * 0.105, 0.045, 0.255]
    );


    makePart(
        head,
        new THREE.SphereGeometry(0.018, 10, 10),
        eyeMaterial,
        [side * 0.105, 0.045, 0.285]
    );
}


// EYEBROWS


for (const side of [-1, 1]) {
    const eyebrow = makePart(
        head,
        new THREE.BoxGeometry(0.11, 0.025, 0.035),
        hairMaterial,
        [side * 0.105, 0.105, 0.255]
    );


    eyebrow.rotation.z = side * -0.12;
}


// NOSE


makePart(
    head,
    new THREE.SphereGeometry(0.045, 12, 12),
    skinMaterial,
    [0, -0.025, 0.28],
    [0.75, 0.8, 0.7]
);


// MOUTH


makePart(
    head,
    new THREE.BoxGeometry(0.105, 0.018, 0.018),
    hairMaterial,
    [0, -0.13, 0.265]
);


// ==========================================
// CURLY DARK HAIR
// ==========================================


// Main hair cap


makePart(
    head,
    new THREE.SphereGeometry(0.33, 20, 16),
    hairMaterial,
    [0, 0.17, -0.015],
    [1.02, 0.76, 1]
);


// Individual curls


const curls = [
    [-0.24, 0.25, 0.10],
    [-0.15, 0.36, 0.14],
    [-0.02, 0.38, 0.12],
    [0.12, 0.37, 0.13],
    [0.24, 0.27, 0.11],
    [0.29, 0.12, 0.10],
    [-0.29, 0.10, 0.10],
    [-0.18, 0.18, 0.14],
    [-0.07, 0.22, 0.13],
    [0.08, 0.22, 0.13],
    [0.19, 0.17, 0.13],
    [-0.23, -0.02, 0.09],
    [0.23, -0.02, 0.09]
];


curls.forEach(([x, y, size]) => {
    makePart(
        head,
        new THREE.SphereGeometry(size, 12, 10),
        hairMaterial,
        [x, y, 0.015]
    );
});


// Side hair


for (const side of [-1, 1]) {
    makePart(
        head,
        new THREE.SphereGeometry(0.12, 12, 10),
        hairMaterial,
        [side * 0.27, 0.02, 0],
        [0.8, 1.2, 0.9]
    );
}


// ==========================================
// ARMS AND HOODIE SLEEVES
// ==========================================


const leftArm = new THREE.Group();
const rightArm = new THREE.Group();


function createArm(arm, x) {
    arm.position.set(x, 1.88, 0);
    player.add(arm);


    // Upper hoodie sleeve


    makePart(
        arm,
        new THREE.CylinderGeometry(0.17, 0.145, 0.57, 12),
        hoodieMaterial,
        [0, -0.27, 0]
    );


    // Elbow section


    makePart(
        arm,
        new THREE.SphereGeometry(0.145, 12, 10),
        hoodieMaterial,
        [0, -0.55, 0]
    );


    // Forearm


    makePart(
        arm,
        new THREE.CylinderGeometry(0.14, 0.12, 0.37, 12),
        hoodieMaterial,
        [0, -0.73, 0]
    );


    // Sleeve cuff


    makePart(
        arm,
        new THREE.CylinderGeometry(0.125, 0.125, 0.11, 12),
        hoodieDarkMaterial,
        [0, -0.91, 0]
    );


    // Gloves


    makePart(
        arm,
        new THREE.SphereGeometry(0.14, 14, 12),
        gloveMaterial,
        [0, -1.08, 0.015]
    );


    // Fingers


    for (let i = -1; i <= 1; i++) {
        makePart(
            arm,
            new THREE.SphereGeometry(0.045, 8, 8),
            gloveMaterial,
            [i * 0.065, -1.17, 0.035]
        );
    }
}


createArm(leftArm, -0.55);
createArm(rightArm, 0.55);


// ==========================================
// LEGS AND SHOES
// ==========================================


const leftLeg = new THREE.Group();
const rightLeg = new THREE.Group();


function createLeg(leg, x) {
    leg.position.set(x, 1.30, 0);
    player.add(leg);


    // Upper pants


    makePart(
        leg,
        new THREE.CylinderGeometry(0.17, 0.15, 0.48, 12),
        pantsMaterial,
        [0, -0.24, 0]
    );


    // Knee


    makePart(
        leg,
        new THREE.SphereGeometry(0.145, 12, 10),
        pantsMaterial,
        [0, -0.48, 0]
    );


    // Lower pants


    makePart(
        leg,
        new THREE.CylinderGeometry(0.135, 0.12, 0.36, 12),
        pantsMaterial,
        [0, -0.68, 0]
    );


    // Ankle


    makePart(
        leg,
        new THREE.CylinderGeometry(0.13, 0.13, 0.12, 12),
        hoodieDarkMaterial,
        [0, -0.88, 0]
    );


    // Shoes


    makePart(
        leg,
        new THREE.BoxGeometry(0.34, 0.22, 0.48),
        shoeMaterial,
        [0, -0.99, 0.08]
    );


    // Shoe sole


    makePart(
        leg,
        new THREE.BoxGeometry(0.35, 0.055, 0.49),
        gloveMaterial,
        [0, -1.105, 0.08]
    );


    // Shoe detail


    makePart(
        leg,
        new THREE.BoxGeometry(0.16, 0.025, 0.025),
        zipperMaterial,
        [0, -0.99, 0.325]
    );
}


createLeg(leftLeg, -0.22);
createLeg(rightLeg, 0.22);


// STARTING POSITION


player.position.set(0, 0, 5);


// ==========================================
// CAMERA
// ==========================================


let cameraAngle = 0;
let cameraHeight = 0.3;


const cameraDistance = 4;
const mouseSensitivity = 0.003;


let isLocked = false;


// ==========================================
// MOVEMENT PHYSICS
// ==========================================


const velocity = new THREE.Vector3();


const walkingSpeed = 7.2;
const runningSpeed = 14.4;


const acceleration = 32;
const deceleration = 38;


let verticalVelocity = 0;
let isOnGround = true;


const jumpStrength = 13.2;
const gravity = 32.4;


function jump() {
    if (isOnGround) {
        verticalVelocity = jumpStrength;
        isOnGround = false;
    }
}


// ==========================================
// MOUSE CONTROL
// ==========================================


renderer.domElement.addEventListener('click', () => {
    if (!isLocked) {
        renderer.domElement.requestPointerLock();
    }
});


document.addEventListener('pointerlockchange', () => {
    isLocked = document.pointerLockElement === renderer.domElement;
});


document.addEventListener('mousemove', event => {
    if (!isLocked) return;


    cameraAngle -= event.movementX * mouseSensitivity;
    cameraHeight -= event.movementY * mouseSensitivity;


    cameraHeight = THREE.MathUtils.clamp(
        cameraHeight,
        -0.5,
        1.2
    );
});


// ==========================================
// KEYBOARD
// ==========================================


const keys = {};


window.addEventListener('keydown', event => {
    keys[event.key.toLowerCase()] = true;


    if (event.code === 'Space') {
        event.preventDefault();


        if (!event.repeat) jump();
    }
});


window.addEventListener('keyup', event => {
    keys[event.key.toLowerCase()] = false;
});


window.addEventListener('blur', () => {
    for (const key in keys) {
        keys[key] = false;
    }
});


// ==========================================
// ANIMATION
// ==========================================


let animationTime = 0;
let currentBodyBob = 0;


const up = new THREE.Vector3(0, 1, 0);
const desiredMovement = new THREE.Vector3();


function smoothRotation(current, target, amount) {
    const difference = Math.atan2(
        Math.sin(target - current),
        Math.cos(target - current)
    );


    return current + difference * amount;
}


// ==========================================
// MAIN GAME LOOP
// ==========================================


function update() {
    const delta = Math.min(clock.getDelta(), 0.05);


    // MOVEMENT INPUT


    let moveX = 0;
    let moveZ = 0;


    if (keys['w']) moveZ -= 1;
    if (keys['s']) moveZ += 1;
    if (keys['a']) moveX -= 1;
    if (keys['d']) moveX += 1;


    desiredMovement.set(moveX, 0, moveZ);


    if (desiredMovement.length() > 0) {
        desiredMovement.normalize();
        desiredMovement.applyAxisAngle(up, cameraAngle);
    }


    // WALKING AND RUNNING SPEED


    const isRunning = keys['shift'];
    const maxSpeed = isRunning ? runningSpeed : walkingSpeed;


    const targetVelocity = desiredMovement.clone().multiplyScalar(maxSpeed);


    // ACCELERATION AND DECELERATION


    const movementRate =
        desiredMovement.length() > 0 ? acceleration : deceleration;


    const blend = 1 - Math.exp(-movementRate * delta);


    velocity.lerp(targetVelocity, blend);


    // MOVE PLAYER


    player.position.x += velocity.x * delta;
    player.position.z += velocity.z * delta;


    // ROTATE PLAYER TOWARD MOVEMENT


    const horizontalSpeed = Math.sqrt(
        velocity.x * velocity.x + velocity.z * velocity.z
    );


    if (horizontalSpeed > 0.15) {
        const targetRotation = Math.atan2(
            velocity.x,
            velocity.z
        );


        player.rotation.y = smoothRotation(
            player.rotation.y,
            targetRotation,
            1 - Math.exp(-12 * delta)
        );
    }


    // JUMPING AND GRAVITY


    if (!isOnGround) {
        verticalVelocity -= gravity * delta;
        player.position.y += verticalVelocity * delta;


        if (player.position.y <= 0) {
            player.position.y = 0;
            verticalVelocity = 0;
            isOnGround = true;
        }
    }


    // WALKING AND RUNNING ANIMATIONS


    const movementAmount = Math.min(
        horizontalSpeed / runningSpeed,
        1
    );


    if (horizontalSpeed > 0.15 && isOnGround) {
        const animationSpeed = isRunning ? 15 : 9;


        animationTime += delta * animationSpeed;


        const legSwing = isRunning ? 0.85 : 0.48;
        const armSwing = isRunning ? 0.75 : 0.4;


        leftLeg.rotation.x =
            Math.sin(animationTime) * legSwing * movementAmount;


        rightLeg.rotation.x =
            -Math.sin(animationTime) * legSwing * movementAmount;


        leftArm.rotation.x =
            -Math.sin(animationTime) * armSwing * movementAmount;


        rightArm.rotation.x =
            Math.sin(animationTime) * armSwing * movementAmount;


        currentBodyBob =
            Math.abs(Math.sin(animationTime * 2)) *
            (isRunning ? 0.07 : 0.035) *
            movementAmount;


    } else {
        const restBlend = 1 - Math.exp(-10 * delta);


        leftLeg.rotation.x = THREE.MathUtils.lerp(
            leftLeg.rotation.x, 0, restBlend
        );


        rightLeg.rotation.x = THREE.MathUtils.lerp(
            rightLeg.rotation.x, 0, restBlend
        );


        leftArm.rotation.x = THREE.MathUtils.lerp(
            leftArm.rotation.x, 0, restBlend
        );


        rightArm.rotation.x = THREE.MathUtils.lerp(
            rightArm.rotation.x, 0, restBlend
        );


        currentBodyBob = THREE.MathUtils.lerp(
            currentBodyBob, 0, restBlend
        );
    }


    // BODY LEAN


    const targetLean =
        isRunning && horizontalSpeed > 1 ? -0.12 : 0;


    torso.rotation.x = THREE.MathUtils.lerp(
        torso.rotation.x,
        targetLean,
        1 - Math.exp(-8 * delta)
    );


    // BODY BOB


    torso.position.y = 1.55 + currentBodyBob;


    // CAMERA FOLLOWS PLAYER


    const target = new THREE.Vector3(
        player.position.x,
        player.position.y + 1.5,
        player.position.z
    );


    const cameraOffset = new THREE.Vector3(
        Math.sin(cameraAngle) * cameraDistance,
        2.2 + cameraHeight * 1.5,
        Math.cos(cameraAngle) * cameraDistance
    );


    camera.position.copy(target).add(cameraOffset);
    camera.lookAt(target);


    renderer.render(scene, camera);


    requestAnimationFrame(update);
}


// ==========================================
// RESIZE
// ==========================================


window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();


    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});


// START GAME


update();
