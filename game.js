import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';


// ==========================================
// THE TRAGIC 3 - GAME ENGINE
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
document.body.appendChild(renderer.domElement);


// TIME


const clock = new THREE.Clock();


// LIGHTING


const sunlight = new THREE.DirectionalLight(0xffffff, 2);
sunlight.position.set(30, 50, 20);
sunlight.castShadow = true;
scene.add(sunlight);


scene.add(
    new THREE.HemisphereLight(0xbad4e8, 0x34402b, 1.5)
);


// GROUND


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
// SUPERHERO CHARACTER
// ==========================================


const player = new THREE.Group();
scene.add(player);


const suitMaterial = new THREE.MeshStandardMaterial({
    color: 0x202a3a,
    roughness: 0.7
});


const blueMaterial = new THREE.MeshStandardMaterial({
    color: 0x009dff,
    metalness: 0.25,
    roughness: 0.4
});


const gloveMaterial = new THREE.MeshStandardMaterial({
    color: 0x111827
});


const skinMaterial = new THREE.MeshStandardMaterial({
    color: 0xd29a75
});


const hairMaterial = new THREE.MeshStandardMaterial({
    color: 0x171313
});


const bootMaterial = new THREE.MeshStandardMaterial({
    color: 0x090d15
});


const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd447,
    emissive: 0x664400
});


// TORSO


const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.95, 0.42),
    suitMaterial
);


torso.position.y = 1.55;
torso.castShadow = true;
player.add(torso);


// CHEST PLATE


const chest = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.65, 0.12),
    blueMaterial
);


chest.position.set(0, 1.65, 0.265);
player.add(chest);


// CHEST EMBLEM


const emblem = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 16, 16),
    goldMaterial
);


emblem.position.set(0, 1.67, 0.34);
player.add(emblem);


// NECK


const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.15, 0.2, 12),
    skinMaterial
);


neck.position.y = 2.1;
player.add(neck);


// HEAD


const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 16),
    skinMaterial
);


head.position.y = 2.4;
player.add(head);


// HAIR


const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.33, 16, 12),
    hairMaterial
);


hair.scale.set(1, 0.55, 1);
hair.position.set(0, 2.61, 0);
player.add(hair);


// ARMS


const leftArm = new THREE.Group();
const rightArm = new THREE.Group();


function createArm(arm, x) {
    const upperArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.17, 0.65, 12),
        suitMaterial
    );


    upperArm.position.y = -0.25;
    arm.add(upperArm);


    const glove = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 16, 12),
        gloveMaterial
    );


    glove.position.y = -0.67;
    arm.add(glove);


    arm.position.set(x, 1.9, 0);
    arm.traverse(object => {
        if (object.isMesh) object.castShadow = true;
    });


    player.add(arm);
}


createArm(leftArm, -0.55);
createArm(rightArm, 0.55);


// LEGS


const leftLeg = new THREE.Group();
const rightLeg = new THREE.Group();


function createLeg(leg, x) {
    const thigh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.15, 0.75, 12),
        suitMaterial
    );


    thigh.position.y = -0.35;
    leg.add(thigh);


    const boot = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.25, 0.48),
        bootMaterial
    );


    boot.position.set(0, -0.78, 0.08);
    leg.add(boot);


    leg.position.set(x, 0.85, 0);


    leg.traverse(object => {
        if (object.isMesh) object.castShadow = true;
    });


    player.add(leg);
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


    // ======================================
    // WALKING AND RUNNING ANIMATIONS
    // ======================================


    const movementAmount = Math.min(
        horizontalSpeed / runningSpeed,
        1
    );


    if (horizontalSpeed > 0.15 && isOnGround) {
        const animationSpeed = isRunning ? 15 : 9;


        animationTime += delta * animationSpeed;


        const legSwing = isRunning ? 0.85 : 0.48;
        const armSwing = isRunning ? 0.75 : 0.4;


        // LEGS


        leftLeg.rotation.x =
            Math.sin(animationTime) * legSwing * movementAmount;


        rightLeg.rotation.x =
            -Math.sin(animationTime) * legSwing * movementAmount;


        // ARMS


        leftArm.rotation.x =
            -Math.sin(animationTime) * armSwing * movementAmount;


        rightArm.rotation.x =
            Math.sin(animationTime) * armSwing * movementAmount;


        // BODY BOB


        currentBodyBob =
            Math.abs(Math.sin(animationTime * 2)) *
            (isRunning ? 0.07 : 0.035) *
            movementAmount;


    } else {
        // RETURN LIMBS TO REST POSITION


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


    // BODY LEAN WHILE RUNNING


    const targetLean =
        isRunning && horizontalSpeed > 1 ? -0.12 : 0;


    torso.rotation.x = THREE.MathUtils.lerp(
        torso.rotation.x,
        targetLean,
        1 - Math.exp(-8 * delta)
    );


    // BODY BOB


    torso.position.y = 1.55 + currentBodyBob;


    // ======================================
    // CAMERA FOLLOWS PLAYER
    // ======================================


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


    // RENDER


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
