import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';


// ==========================================
// THE TRAGIC 3 - GAME ENGINE
// ==========================================


// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87a9b5);
scene.fog = new THREE.Fog(0x87a9b5, 40, 180);


// CAMERA
const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);


// RENDERER
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);


// CLOCK
const clock = new THREE.Clock();


// ==========================================
// LIGHTING
// ==========================================


const sunlight = new THREE.DirectionalLight(0xffffff, 2.2);
sunlight.position.set(30, 50, 20);
sunlight.castShadow = true;
scene.add(sunlight);


const hemisphereLight = new THREE.HemisphereLight(
    0xbad4e8,
    0x34402b,
    1.5
);
scene.add(hemisphereLight);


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


const player = new THREE.Group();
scene.add(player);
player.position.set(0, 0, 5);


const characterHolder = new THREE.Group();
player.add(characterHolder);


let characterModel = null;
let mixer = null;
let currentAction = null;
let animationActions = {};
let modelLoaded = false;


// ==========================================
// LOAD CHUCKLE NUTS MODEL
// ==========================================


const statusText = document.createElement('div');


statusText.style.position = 'fixed';
statusText.style.left = '20px';
statusText.style.bottom = '20px';
statusText.style.color = 'white';
statusText.style.fontFamily = 'Arial, sans-serif';
statusText.style.fontSize = '14px';
statusText.style.textShadow = '0 2px 5px black';
statusText.style.zIndex = '10';


statusText.textContent = 'Loading Chuckle Nuts...';
document.body.appendChild(statusText);


const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);


const modelPath =
    './Meshy_AI_A_full_body_concept_art_of_a_highly_20261225_texture_optimised.glb';


loader.load(
    modelPath,


    function (gltf) {
        characterModel = gltf.scene;


        characterHolder.add(characterModel);


        // Measure the model
        const box = new THREE.Box3().setFromObject(characterModel);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();


        box.getSize(size);
        box.getCenter(center);


        // Scale model to approximately 1.8 units tall
        const targetHeight = 1.8;
        const scale = targetHeight / size.y;


        characterModel.scale.setScalar(scale);


        // Recalculate dimensions after scaling
        characterModel.updateMatrixWorld(true);


        const scaledBox = new THREE.Box3().setFromObject(characterModel);
        const scaledCenter = new THREE.Vector3();


        scaledBox.getCenter(scaledCenter);


        // Center model and place its feet on the ground
        characterModel.position.x -= scaledCenter.x;
        characterModel.position.z -= scaledCenter.z;
        characterModel.position.y -= scaledBox.min.y;


        // Enable shadows
        characterModel.traverse(function (object) {
            if (object.isMesh) {
                object.castShadow = true;
                object.receiveShadow = true;
            }
        });


        // Set up any animations included in the GLB
        if (gltf.animations && gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(characterModel);


            console.log('Character animations:', gltf.animations.map(a => a.name));


            gltf.animations.forEach(function (clip) {
                const name = clip.name.toLowerCase();


                if (name.includes('idle') || name.includes('stand')) {
                    animationActions.idle = mixer.clipAction(clip);
                } else if (name.includes('run') || name.includes('sprint')) {
                    animationActions.run = mixer.clipAction(clip);
                } else if (name.includes('walk')) {
                    animationActions.walk = mixer.clipAction(clip);
                } else if (name.includes('jump')) {
                    animationActions.jump = mixer.clipAction(clip);
                }
            });


            if (!animationActions.idle && gltf.animations[0]) {
                animationActions.idle = mixer.clipAction(gltf.animations[0]);
            }


            playAnimation('idle');
        }


        modelLoaded = true;
        statusText.textContent = 'Chuckle Nuts loaded! Click to play.';


        console.log('Chuckle Nuts model loaded successfully.');
    },


    function (progress) {
        if (progress.total > 0) {
            const percent = Math.round(
                progress.loaded / progress.total * 100
            );


            statusText.textContent =
                'Loading Chuckle Nuts: ' + percent + '%';
        }
    },


    function (error) {
        console.error('MODEL LOADING ERROR:', error);


        statusText.textContent =
            'MODEL FAILED TO LOAD - Check console for error.';
    }
);


// ==========================================
// ANIMATION CONTROL
// ==========================================


function playAnimation(name) {
    if (!mixer) return;


    const nextAction = animationActions[name];


    if (!nextAction || currentAction === nextAction) return;


    if (currentAction) {
        currentAction.fadeOut(0.2);
    }


    nextAction.reset();
    nextAction.fadeIn(0.2);
    nextAction.play();


    currentAction = nextAction;
}


// ==========================================
// CAMERA SETTINGS
// ==========================================


let cameraAngle = 0;
let cameraHeight = 0.3;


const cameraDistance = 7;
const mouseSensitivity = 0.003;


let isLocked = false;


// ==========================================
// MOVEMENT PHYSICS
// ==========================================


const velocity = new THREE.Vector3();
const desiredMovement = new THREE.Vector3();
const up = new THREE.Vector3(0, 1, 0);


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


        if (animationActions.jump) {
            playAnimation('jump');
        }
    }
}


// ==========================================
// MOUSE CONTROL
// ==========================================


renderer.domElement.addEventListener('click', function () {
    if (!isLocked) {
        renderer.domElement.requestPointerLock();
    }
});


document.addEventListener('pointerlockchange', function () {
    isLocked = document.pointerLockElement === renderer.domElement;
});


document.addEventListener('mousemove', function (event) {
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
// KEYBOARD CONTROLS
// ==========================================


const keys = {};


window.addEventListener('keydown', function (event) {
    keys[event.key.toLowerCase()] = true;


    if (event.code === 'Space') {
        event.preventDefault();


        if (!event.repeat) {
            jump();
        }
    }
});


window.addEventListener('keyup', function (event) {
    keys[event.key.toLowerCase()] = false;
});


window.addEventListener('blur', function () {
    for (const key in keys) {
        keys[key] = false;
    }
});


// ==========================================
// ROTATION HELPER
// ==========================================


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


let animationTime = 0;
let bodyBob = 0;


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


    // WALKING AND RUNNING
    const isRunning = keys['shift'];
    const maxSpeed = isRunning ? runningSpeed : walkingSpeed;


    const targetVelocity = desiredMovement.clone().multiplyScalar(maxSpeed);


    // ACCELERATION
    const movementRate =
        desiredMovement.length() > 0 ? acceleration : deceleration;


    const blend = 1 - Math.exp(-movementRate * delta);


    velocity.lerp(targetVelocity, blend);


    // MOVE PLAYER
    player.position.x += velocity.x * delta;
    player.position.z += velocity.z * delta;


    // PLAYER ROTATION
    const horizontalSpeed = Math.sqrt(
        velocity.x * velocity.x + velocity.z * velocity.z
    );


    if (horizontalSpeed > 0.15) {
        const targetRotation = Math.atan2(velocity.x, velocity.z);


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
    if (mixer) {
        if (!isOnGround && animationActions.jump) {
            playAnimation('jump');
        } else if (horizontalSpeed > 0.15) {
            if (isRunning && animationActions.run) {
                playAnimation('run');
            } else if (animationActions.walk) {
                playAnimation('walk');
            } else if (animationActions.run && isRunning) {
                playAnimation('run');
            }
        } else {
            playAnimation('idle');
        }


        mixer.update(delta);
    } else if (modelLoaded) {
        // Gentle movement if the model has no animation clips
        if (horizontalSpeed > 0.15 && isOnGround) {
            animationTime += delta * (isRunning ? 15 : 9);


            bodyBob =
                Math.abs(Math.sin(animationTime * 2)) *
                (isRunning ? 0.07 : 0.035);
        } else {
            bodyBob = THREE.MathUtils.lerp(bodyBob, 0, 0.1);
        }


        characterHolder.position.y = bodyBob;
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


    // RENDER
    renderer.render(scene, camera);


    requestAnimationFrame(update);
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
