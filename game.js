import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';


// THE TRAGIC 3 - THIRD PERSON CAMERA


const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87a9b5);
scene.fog = new THREE.Fog(0x87a9b5, 30, 180);


const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);


const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);


// LIGHTING


const sunlight = new THREE.DirectionalLight(0xffffff, 2);
sunlight.position.set(30, 50, 20);
sunlight.castShadow = true;
scene.add(sunlight);


scene.add(new THREE.HemisphereLight(0xbad4e8, 0x34402b, 1.5));


// GROUND


const groundGeometry = new THREE.PlaneGeometry(200, 200, 40, 40);
const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x526b39,
    roughness: 1
});


const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// ISLAND SCENERY - TREES AND ROCKS


function createTree(x, z, size = 1) {
    const tree = new THREE.Group();


    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18 * size, 0.28 * size, 2.5 * size, 8),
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


// TREES AROUND THE ISLAND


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


// ROCKS AROUND THE ISLAND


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

// PLAYER


const player = new THREE.Group();


const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.5, 1, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x252b36 })
);


body.position.y = 1;
body.castShadow = true;
player.add(body);


player.position.set(0, 0, 5);
scene.add(player);


// CAMERA SETTINGS


let cameraAngle = 0;
let cameraHeight = 0.3;
const cameraDistance = 18;
const mouseSensitivity = 0.003;


let isLocked = false;


// MOUSE CONTROL


renderer.domElement.addEventListener('click', () => {
    if (!isLocked) {
        renderer.domElement.requestPointerLock();
    }
});


document.addEventListener('pointerlockchange', () => {
    isLocked = document.pointerLockElement === renderer.domElement;
});


document.addEventListener('mousemove', (event) => {
    if (!isLocked) return;


    cameraAngle -= event.movementX * mouseSensitivity;
    cameraHeight -= event.movementY * mouseSensitivity;


    cameraHeight = THREE.MathUtils.clamp(cameraHeight, -0.5, 1.2);
});

// JUMPING AND GRAVITY


let verticalVelocity = 0;
let isOnGround = true;


const jumpStrength = 0.22;
const gravity = 0.009;


function jump() {
    if (isOnGround) {
        verticalVelocity = jumpStrength;
        isOnGround = false;
    }
}

// KEYBOARD CONTROL


const keys = {};


window.addEventListener('keydown', (event) => {
    keys[event.key.toLowerCase()] = true;


    if (event.code === 'Space') {
        event.preventDefault();
        jump();
    }
});


window.addEventListener('keyup', (event) => {
    keys[event.key.toLowerCase()] = false;
});

window.addEventListener('keyup', (event) => {
    keys[event.key.toLowerCase()] = false;
});


// GAME LOOP


function update() {
    const speed = 0.12;


    let moveX = 0;
    let moveZ = 0;


    if (keys['w']) moveZ -= 1;
    if (keys['s']) moveZ += 1;
    if (keys['a']) moveX -= 1;
    if (keys['d']) moveX += 1;


    const movement = new THREE.Vector3(moveX, 0, moveZ);


    if (movement.length() > 0) {
        movement.normalize();


        const rotatedMovement = movement.clone();
        rotatedMovement.applyAxisAngle(
            new THREE.Vector3(0, 1, 0),
            cameraAngle
        );


        player.position.x += rotatedMovement.x * speed;
        player.position.z += rotatedMovement.z * speed;
    }

// APPLY GRAVITY AND JUMPING


    verticalVelocity -= gravity;
    player.position.y += verticalVelocity;


    if (player.position.y <= 0) {
        player.position.y = 0;
        verticalVelocity = 0;
        isOnGround = true;
    }
    // CAMERA FOLLOWS PLAYER


    const target = new THREE.Vector3(
        player.position.x,
        player.position.y + 1.5,
        player.position.z
    );


    const cameraOffset = new THREE.Vector3(
        Math.sin(cameraAngle) * cameraDistance,
        3 + cameraHeight * 5,
        Math.cos(cameraAngle) * cameraDistance
    );


    camera.position.copy(target).add(cameraOffset);
    camera.lookAt(target);


    renderer.render(scene, camera);
    requestAnimationFrame(update);
}


// RESIZE


window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});


update();
