console.log("NEW GAME.JS LOADED");
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';


// ==========================================
// THE TRAGIC 3 - CLEAN GAME ENGINE
// ==========================================


// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8299a3);
scene.fog = new THREE.Fog(0x8299a3, 35, 150);


// CAMERA
const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    500
);


// RENDERER
const renderer = new THREE.WebGLRenderer({
    antialias: true
});


renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;


document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.appendChild(renderer.domElement);


renderer.domElement.style.display = 'block';


// LIGHTING
const ambientLight = new THREE.HemisphereLight(
    0xffffff,
    0x46534a,
    2
);
scene.add(ambientLight);


const sunlight = new THREE.DirectionalLight(0xffffff, 3);
sunlight.position.set(-30, 50, 20);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
sunlight.shadow.camera.left = -60;
sunlight.shadow.camera.right = 60;
sunlight.shadow.camera.top = 60;
sunlight.shadow.camera.bottom = -60;
scene.add(sunlight);


// GROUND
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


// Random environment objects
function createTree(x, z, scale = 1) {
    const tree = new THREE.Group();


    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.3, 2.5, 8),
        new THREE.MeshStandardMaterial({ color: 0x59402c })
    );


    trunk.position.y = 1.25;
    trunk.castShadow = true;
    tree.add(trunk);


    const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(1.5, 4, 8),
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
        new THREE.DodecahedronGeometry(1, 0),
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


// Create trees and rocks around the island
for (let i = 0; i < 110; i++) {
    const x = (Math.random() - 0.5) * 180;
    const z = (Math.random() - 0.5) * 180;


    if (Math.abs(x) > 9 || Math.abs(z) > 9) {
        createTree(
            x,
            z,
            0.7 + Math.random() * 0.8
        );
    }
}


for (let i = 0; i < 55; i++) {
    const x = (Math.random() - 0.5) * 150;
    const z = (Math.random() - 0.5) * 150;


    createRock(
        x,
        z,
        0.4 + Math.random() * 1.3
    );
}


// ==========================================
// PLAYER
// ==========================================


// Outer player group is the actual movement pivot.
// The character model is centered inside it.
const player = new THREE.Group();
scene.add(player);


const visual = new THREE.Group();
player.add(visual);


// PLAYER SETTINGS
const PLAYER_HEIGHT = 1.8;
const MODEL_FORWARD_OFFSET = Math.PI;


let characterModel = null;
let mixer = null;
let activeAction = null;


// LOAD CHUCKLE NUTS
const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);


const modelPath =
    './Meshy_AI_A_full_body_concept_art_of_a_highly_20261225_texture_optimised.glb';


loader.load(
    modelPath,


    function (gltf) {
        characterModel = gltf.scene;
        console.log("CHUCKLE NUTS MODEL LOADED");


characterModel.traverse(function (object) {
    if (object.isSkinnedMesh) {
        console.log("SKELETON FOUND:", object.skeleton.bones.map(bone => bone.name));
    }
});


console.log("ANIMATION CLIPS:", gltf.animations.length);


        characterModel.traverse(function (object) {
            if (object.isMesh) {
                object.castShadow = true;
                object.receiveShadow = true;
            }
        });


        visual.add(characterModel);


        // Normalize the character's height.
        let bounds = new THREE.Box3().setFromObject(characterModel);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();


        bounds.getSize(size);
        bounds.getCenter(center);


        if (size.y > 0) {
            const scale = PLAYER_HEIGHT / size.y;
            characterModel.scale.setScalar(scale);
        }


        // Center the model around the player pivot.
        bounds.setFromObject(characterModel);
        bounds.getCenter(center);
        bounds.getSize(size);


        characterModel.position.x -= center.x;
        characterModel.position.z -= center.z;
        characterModel.position.y -= bounds.min.y;


        // Adjust the model's original forward direction.
        visual.rotation.y = MODEL_FORWARD_OFFSET;


        // Load animations if the model contains any.
        if (gltf.animations && gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(characterModel);


            activeAction = mixer.clipAction(gltf.animations[0]);
            activeAction.play();


            console.log(
                'CHARACTER ANIMATIONS:',
                gltf.animations.map(a => a.name)
            );
        }


        console.log('CHUCKLE NUTS LOADED');
    },


    function (progress) {
        if (progress.total > 0) {
            console.log(
                'MODEL LOADING:',
                Math.round(progress.loaded / progress.total * 100) + '%'
            );
        }
    },


    function (error) {
        console.error('CHARACTER MODEL FAILED TO LOAD:', error);
    }
);


// ==========================================
// MOVEMENT
// ==========================================


const keys = {};


let velocityY = 0;
let verticalVelocity = 0;
let isGrounded = true;


const gravity = -22;
const jumpStrength = 8;


const walkSpeed = 4;
const runSpeed = 8;


let currentSpeed = 0;


// ==========================================
// MOUSE AND CAMERA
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
        cameraPitch,
        -0.35,
        0.65
    );
});


// KEYBOARD
document.addEventListener('keydown', function (event) {
    keys[event.code] = true;


    if (
        event.code === 'Space' &&
        isGrounded
    ) {
        verticalVelocity = jumpStrength;
        isGrounded = false;
    }
});


document.addEventListener('keyup', function (event) {
    keys[event.code] = false;
});


// Prevent browser scrolling with movement keys.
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
        forward,
        -cameraDistance
    );


    desiredCameraPosition.y +=
        Math.sin(cameraPitch) * cameraDistance;


    camera.position.lerp(
        desiredCameraPosition,
        0.14
    );


    camera.lookAt(cameraTarget);
}


// ==========================================
// GAME LOOP
// ==========================================


const clock = new THREE.Clock();


function update() {
    requestAnimationFrame(update);


    const delta = Math.min(clock.getDelta(), 0.05);


    // CAMERA-RELATIVE MOVEMENT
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


        const forward = new THREE.Vector3(
            -Math.sin(cameraYaw),
            0,
            -Math.cos(cameraYaw)
        );


        const right = new THREE.Vector3(
            Math.cos(cameraYaw),
            0,
            -Math.sin(cameraYaw)
        );


        const direction = new THREE.Vector3();


        direction.addScaledVector(forward, moveForward);
        direction.addScaledVector(right, moveSideways);
        direction.normalize();


        const isRunning =
            keys['ShiftLeft'] || keys['ShiftRight'];


        const targetSpeed = isRunning ? runSpeed : walkSpeed;


        currentSpeed = THREE.MathUtils.damp(
            currentSpeed,
            targetSpeed,
            8,
            delta
        );


        player.position.addScaledVector(
            direction,
            currentSpeed * delta
        );


        // Turn the player around the centered pivot.
        const targetRotation = Math.atan2(
            -direction.x,
            -direction.z
        );


        const angleDifference = Math.atan2(
            Math.sin(targetRotation - player.rotation.y),
            Math.cos(targetRotation - player.rotation.y)
        );


        player.rotation.y += angleDifference *
            Math.min(1, delta * 12);


    } else {
        currentSpeed = THREE.MathUtils.damp(
            currentSpeed,
            0,
            8,
            delta
        );


        // Face the same direction as the camera when idle.
        const angleDifference = Math.atan2(
            Math.sin(cameraYaw - player.rotation.y),
            Math.cos(cameraYaw - player.rotation.y)
        );


        player.rotation.y += angleDifference *
            Math.min(1, delta * 5);
    }


    // JUMP AND GRAVITY
    verticalVelocity += gravity * delta;
    player.position.y += verticalVelocity * delta;


    if (player.position.y <= 0) {
        player.position.y = 0;
        verticalVelocity = 0;
        isGrounded = true;
    }


    // ANIMATION MIXER
    if (mixer) {
        mixer.update(delta);
    }


    // CAMERA
    updateCamera();


    // RENDER
    renderer.render(scene, camera);
}


// ==========================================
// WINDOW RESIZE
// ==========================================


window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();


    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});


// ==========================================
// START GAME
// ==========================================


update();
