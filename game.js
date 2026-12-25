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
const cameraDistance = 8;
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


// KEYBOARD CONTROL


const keys = {};


window.addEventListener('keydown', (event) => {
    keys[event.key.toLowerCase()] = true;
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
