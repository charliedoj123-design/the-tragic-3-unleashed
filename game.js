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
renderer.outputColorSpace = THREE.SRGBColorSpace;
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
// PLAYER
// ==========================================


// This group controls movement and rotation.
// The imported character sits inside it.


const player = new THREE.Group();
scene.add(player);


const characterModel = new THREE.Group();
player.add(characterModel);


player.position.set(0, 0, 5);


// ==========================================
// IMPORT CHUCKLE NUTS
// ==========================================


const loader = new GLTFLoader();


let mixer = null;
let idleAction = null;
let walkAction = null;
let runAction = null;
let jumpAction = null;
let currentAction = null;


let modelLoaded = false;


loader.load(
    './Meshy_AI_A_full_body_concept_art_of_a_highly_20261225_texture_optimised.glb',


    function (gltf) {


        const model = gltf.scene;


        // Calculate the original model dimensions.


        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();


        box.getSize(size);
        box.getCenter(center);


        // Automatically scale the character.


        const desiredHeight = 1.8;
        const scale = desiredHeight / size.y;


        model.scale.setScalar(scale);


        // Center the character and put its feet on the ground.


        model.position.set(
            -center.x * scale,
            -box.min.y * scale,
            -center.z * scale
        );


        // Enable shadows on the imported model.


        model.traverse(function (object) {
            if (object.isMesh) {
                object.castShadow = true;
                object.receiveShadow = true;
            }
        });


        characterModel.add(model);


        // Set up imported animations if available.


        if (gltf.animations && gltf.animations.length > 0) {


            mixer = new THREE.AnimationMixer(model);


            const findAnimation = function (names) {
                return gltf.animations.find(clip =>
                    names.some(name =>
                        clip.name.toLowerCase().includes(name)
                    )
                );
            };


            const idleClip = findAnimation(['idle', 'standing']);
            const walkClip = findAnimation(['walk']);
            const runClip = findAnimation(['run', 'sprint']);
            const jumpClip = findAnimation(['jump']);


            if (idleClip) idleAction = mixer.clipAction(idleClip);
            if (walkClip) walkAction = mixer.clipAction(walkClip);
            if (runClip) runAction = mixer.clipAction(runClip);
            if (jumpClip) jumpAction = mixer.clipAction(jumpClip);


            if (idleAction) {
                idleAction.play();
                currentAction = idleAction;
            }


            console.log(
                'Character animations:',
                gltf.animations.map(clip => clip.name)
            );


        } else {
            console.log('The model does not contain built-in animations.');
        }


        modelLoaded = true;


        console.log('CHUCKLE NUTS LOADED SUCCESSFULLY!');


    },


    function (progress) {
        if (progress.total > 0) {
            console.log(
                'Loading Chuckle Nuts:',
                Math.round(progress.loaded / progress.total * 100) + '%'
            );
        }
    },


    function (error) {
        console.error('CHUCKLE NUTS MODEL FAILED TO LOAD:', error);
    }
);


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
// ANIMATION HELPERS
// ==========================================


function playAction(nextAction) {


    if (!nextAction || currentAction === nextAction) return;


    if (currentAction) {
        currentAction.fadeOut(0.2);
    }


    nextAction.reset();
    nextAction.fadeIn(0.2);
    nextAction.play();


    currentAction = nextAction;
}


function updateCharacterAnimation(isMoving, isRunning) {


    if (!modelLoaded || !mixer) return;


    if (!isOnGround && jumpAction) {
        playAction(jumpAction);
        return;
    }


    if (isMoving && isRunning && runAction) {
        playAction(runAction);
    } else if (isMoving && walkAction) {
        playAction(walkAction);
    } else if (idleAction) {
        playAction(idleAction);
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
// ANIMATION VARIABLES
// ==========================================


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


    requestAnimationFrame(update);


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


    // ROTATE PLAYER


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


    // CHARACTER ANIMATIONS


    const isMoving = horizontalSpeed > 0.15;


    updateCharacterAnimation(isMoving, isRunning);


    if (mixer) {
        mixer.update(delta);
    }


    // SIMPLE MOVEMENT BOB IF NO ANIMATIONS EXIST


    if (modelLoaded && !mixer) {


        if (isMoving && isOnGround) {
            characterModel.position.y =
                Math.abs(Math.sin(clock.elapsedTime * (isRunning ? 15 : 9))) *
                (isRunning ? 0.045 : 0.025);
        } else {
            characterModel.position.y = THREE.MathUtils.lerp(
                characterModel.position.y,
                0,
                1 - Math.exp(-10 * delta)
            );
        }
    }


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


// ==========================================
// START GAME
// ==========================================


update();
