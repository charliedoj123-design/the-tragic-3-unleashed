import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';


// THE TRAGIC 3 - GAME ENGINE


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


// ISLAND GROUND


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


// CAMERA


camera.position.set(0, 4, 10);
camera.lookAt(player.position);


// MOVEMENT


const keys = {};


window.addEventListener('keydown', (event) => {
    keys[event.key.toLowerCase()] = true;
});


window.addEventListener('keyup', (event) => {
    keys[event.key.toLowerCase()] = false;
});


function update() {
    const speed = 0.12;


    if (keys['w']) player.position.z -= speed;
    if (keys['s']) player.position.z += speed;
    if (keys['a']) player.position.x -= speed;
    if (keys['d']) player.position.x += speed;


    camera.position.x = player.position.x;
    camera.position.z = player.position.z + 10;
    camera.position.y = 4;
    camera.lookAt(player.position.x, player.position.y + 1, player.position.z);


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
