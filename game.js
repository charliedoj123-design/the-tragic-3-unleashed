import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';


// ==========================================
// THE TRAGIC 3 - GAME ENGINE
// ==========================================


// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87a9b5);
scene.fog = new THREE.Fog(0x87a9b5, 45, 180);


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


renderer.domElement.style.position = 'fixed';
renderer.domElement.style.top = '0';
renderer.domElement.style.left = '0';
renderer.domElement.style.width = '100%';
renderer.domElement.style.height = '100%';
renderer.domElement.style.zIndex = '0';


document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.appendChild(renderer.domElement);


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
// LOADING MESSAGE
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


// ==========================================
// LOAD 3D MODEL
// ==========================================


const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);


const modelPath =
    './Meshy_AI_A_full_body_concept_art_of_a_highly_20261225_texture_optimised.glb';


loader.load(
    modelPath,


    function (gltf) {
        characterModel = gltf.scene;


        characterHolder.add(characterModel);


        // Measure original model
        const originalBox = new THREE.Box3().setFromObject(characterModel);
        const originalSize = new THREE.Vector3();


        originalBox.getSize(originalSize);


        // Normalize model height
        const targetHeight = 1.8;
        const scale = targetHeight / originalSize.y;


        characterModel.scale.setScalar(scale);
        characterModel.updateMatrixWorld(true);


        // Place feet on ground and center model
        const scaledBox = new THREE.Box3().setFromObject(characterModel);
        const center = new THREE.Vector3();


        scaledBox.getCenter(center);


        characterModel.position.x -= center.x;
        characterModel.position.z -= center.z;
        characterModel.position.y -= scaledBox.min.y;


        // Face the character away from the starting camera
        characterModel.rotation.y = Math.PI;


        // Enable shadows
        characterModel.traverse(function (object) {
            if (object.isMesh) {
                object.castShadow = true;
                object.receiveShadow = true;
            }
        });


        // Set up animations if included
        if (gltf.animations && gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(characterModel);


            console.log(
                'Character animations:',
                gltf.animations.map(animation => animation.name)
            );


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


            if (!animationActions.idle) {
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
            'MODEL FAILED TO LOAD - Check console.';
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
let cameraHeight = 0;


const cameraDistance = 6.5;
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
    if (!isOnGround) return;


    verticalVelocity = jumpStrength;
    isOnGround = false;


    if (animationActions.jump) {
        playAnimation('jump');
    }
}


// ==========================================
// MOUSE CAMERA CONTROL
// ==========================================


renderer.domElement.addEventListener('click', function () {
    if (!isLocked) {
        renderer.domElement.requestPointerLock();
    }
});


document.addEventListener('pointerlockchange', function () {
    isLocked =
        document.pointerLockElement === renderer.domElement;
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
// SMOOTH ROTATION
// ==========================================


function smoothRotation(current, target, amount) {
    const difference = Math.atan2(
        Math.sin(target - current),
        Math.cos(target - current)
    );


    return current + difference * amount;
}


// ==========================================
// CAMERA FOLLOW
// ==========================================


const cameraTarget = new THREE.Vector3();
const desiredCameraPosition = new THREE.Vector3();


let cameraInitialized = false;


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


    const targetVelocity = desiredMovement
        .clone()
        .multiplyScalar(maxSpeed);


    // ACCELERATION AND DECELERATION
    const movementRate =
        desiredMovement.length() > 0
            ? acceleration
            : deceleration;


    const blend = 1 - Math.exp(-movementRate * delta);


    velocity.lerp(targetVelocity, blend);


    // MOVE PLAYER
    player.position.x += velocity.x * delta;
    player.position.z += velocity.z * delta;


    // ROTATE PLAYER TO FACE MOVEMENT DIRECTION
    const horizontalSpeed = Math.sqrt(
        velocity.x * velocity.x +
        velocity.z * velocity.z
    );


    if (horizontalSpeed > 0.15) {
        const targetRotation = Math.atan2(
            velocity.x,
            -velocity.z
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
    if (mixer) {
        if (!isOnGround && animationActions.jump) {
            playAnimation('jump');
        } else if (horizontalSpeed > 0.15) {
            if (isRunning && animationActions.run) {
                playAnimation('run');
            } else if (animationActions.walk) {
                playAnimation('walk');
            } else if (isRunning && animationActions.run) {
                playAnimation('run');
            } else {
                playAnimation('idle');
            }
        } else {
            playAnimation('idle');
        }


        mixer.update(delta);


    } else if (modelLoaded) {
        // Gentle body movement if no animation clips exist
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


    // ======================================
    // THIRD-PERSON CAMERA
    // ======================================


    cameraTarget.set(
        player.position.x,
        player.position.y + 1.15,
        player.position.z
    );


    // Camera stays behind the character
    desiredCameraPosition.set(
        player.position.x + Math.sin(cameraAngle) * cameraDistance,
        player.position.y + 2.4 + cameraHeight,
        player.position.z + Math.cos(cameraAngle) * cameraDistance
    );


    if (!cameraInitialized) {
        camera.position.copy(desiredCameraPosition);
        cameraInitialized = true;
    } else {
        // Smoothly follow the player
        const cameraBlend = 1 - Math.exp(-8 * delta);


        camera.position.lerp(
            desiredCameraPosition,
            cameraBlend
        );
    }


    camera.lookAt(cameraTarget);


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

You, Now
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';


// ==========================================
// THE TRAGIC 3 - THIRD PERSON GAME ENGINE
// ==========================================


// SETTINGS
const MODEL_PATH =
    './Meshy_AI_A_full_body_concept_art_of_a_highly_20261225_texture_optimised.glb';


// If the model faces the wrong way, we can adjust this later.
const MODEL_FORWARD_OFFSET = Math.PI;


// CAMERA SETTINGS
const CAMERA_DISTANCE = 6;
const CAMERA_HEIGHT = 2.0;
const CAMERA_LOOK_HEIGHT = 0.95;
const CAMERA_SMOOTHING = 9;
const MOUSE_SENSITIVITY = 0.003;


// ==========================================
// SCENE
// ==========================================


const scene = new THREE.Scene();


scene.background = new THREE.Color(0x87a9b5);
scene.fog = new THREE.Fog(0x87a9b5, 45, 180);


const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);


const renderer = new THREE.WebGLRenderer({
    antialias: true
});


renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;


renderer.domElement.style.position = 'fixed';
renderer.domElement.style.inset = '0';
renderer.domElement.style.width = '100%';
renderer.domElement.style.height = '100%';
renderer.domElement.style.zIndex = '0';


document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.appendChild(renderer.domElement);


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
// TREES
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
        new THREE.MeshStandardMaterial({
            color: 0x60402a
        })
    );


    trunk.position.y = 1.25 * size;
    trunk.castShadow = true;
    tree.add(trunk);


    const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(1.5 * size, 4 * size, 8),
        new THREE.MeshStandardMaterial({
            color: 0x244b2b
        })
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


// ==========================================
// ROCKS
// ==========================================


function createRock(x, z, size = 1) {
    const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(size, 0),
        new THREE.MeshStandardMaterial({
            color: 0x77776c,
            roughness: 1
        })
    );


    rock.position.set(x, size * 0.5, z);
    rock.rotation.set(
        Math.random(),
        Math.random(),
        Math.random()
    );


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
let modelLoaded = false;


const animationActions = {};


// ==========================================
// LOADING MESSAGE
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


// ==========================================
// LOAD CHARACTER MODEL
// ==========================================


const loader = new GLTFLoader();
loader.setMeshoptDecoder(MeshoptDecoder);


loader.load(
    MODEL_PATH,


    function (gltf) {
        characterModel = gltf.scene;


        characterHolder.add(characterModel);


        // Normalize model size
        const originalBox = new THREE.Box3().setFromObject(
            characterModel
        );


        const originalSize = new THREE.Vector3();
        originalBox.getSize(originalSize);


        const targetHeight = 1.8;
        const scale = targetHeight / originalSize.y;


        characterModel.scale.setScalar(scale);
        characterModel.updateMatrixWorld(true);


        // Center the model horizontally
        const scaledBox = new THREE.Box3().setFromObject(
            characterModel
        );


        const center = new THREE.Vector3();
        scaledBox.getCenter(center);


        characterModel.position.x -= center.x;
        characterModel.position.z -= center.z;
        characterModel.position.y -= scaledBox.min.y;


        // Correct the model's original forward direction
        characterModel.rotation.y = MODEL_FORWARD_OFFSET;


        // Shadows
        characterModel.traverse(function (object) {
            if (object.isMesh) {
                object.castShadow = true;
                object.receiveShadow = true;
            }
        });


        // Detect skeleton
        let hasSkeleton = false;


        characterModel.traverse(function (object) {
            if (object.isSkinnedMesh && object.skeleton) {
                hasSkeleton = true;
            }
        });


        console.log('CHARACTER HAS SKELETON:', hasSkeleton);


        // Load animations if available
        if (gltf.animations && gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(characterModel);


            console.log(
                'AVAILABLE ANIMATIONS:',
                gltf.animations.map(clip => clip.name)
            );


            gltf.animations.forEach(function (clip) {
                const name = clip.name.toLowerCase();


                if (name.includes('idle') || name.includes('stand')) {
                    animationActions.idle = mixer.clipAction(clip);
                }


                if (name.includes('walk')) {
                    animationActions.walk = mixer.clipAction(clip);
                }


                if (name.includes('run') || name.includes('sprint')) {
                    animationActions.run = mixer.clipAction(clip);
                }


                if (name.includes('jump')) {
                    animationActions.jump = mixer.clipAction(clip);
                }
            });


            if (!animationActions.idle) {
                animationActions.idle = mixer.clipAction(
                    gltf.animations[0]
                );
            }


            playAnimation('idle');
        }


        modelLoaded = true;


        statusText.textContent = 'Chuckle Nuts loaded! Click to play.';


        console.log('Chuckle Nuts loaded successfully.');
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


        statusText.textContent = 'MODEL FAILED TO LOAD';
    }
);


// ==========================================
// ANIMATION CONTROL
// ==========================================


function playAnimation(name) {
    if (!mixer) return;


    const nextAction = animationActions[name];


    if (!nextAction || currentAction === nextAction) {
        return;
    }


    if (currentAction) {
        currentAction.fadeOut(0.2);
    }


    nextAction.reset();
    nextAction.fadeIn(0.2);
    nextAction.play();


    currentAction = nextAction;
}


// ==========================================
// MOVEMENT PHYSICS
// ==========================================


const velocity = new THREE.Vector3();
const desiredMovement = new THREE.Vector3();


const walkingSpeed = 7.2;
const runningSpeed = 14.4;


const acceleration = 32;
const deceleration = 38;


const jumpStrength = 13.2;
const gravity = 32.4;


let verticalVelocity = 0;
let isOnGround = true;


function jump() {
    if (!isOnGround) return;


    verticalVelocity = jumpStrength;
    isOnGround = false;


    if (animationActions.jump) {
        playAnimation('jump');
    }
}


// ==========================================
// INPUT
// ==========================================


const keys = {};
let isLocked = false;


renderer.domElement.addEventListener('click', function () {
    if (!isLocked) {
        renderer.domElement.requestPointerLock();
    }
});


document.addEventListener('pointerlockchange', function () {
    isLocked =
        document.pointerLockElement === renderer.domElement;
});


// Mouse turns the CHARACTER, not the camera independently.
document.addEventListener('mousemove', function (event) {
    if (!isLocked) return;


    player.rotation.y -=
        event.movementX * MOUSE_SENSITIVITY;
});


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
// CAMERA FOLLOW
// ==========================================


const cameraTarget = new THREE.Vector3();
const cameraOffset = new THREE.Vector3();
const desiredCameraPosition = new THREE.Vector3();


let cameraInitialized = false;


// ==========================================
// ANIMATION VARIABLES
// ==========================================


let animationTime = 0;
let bodyBob = 0;


// ==========================================
// MAIN GAME LOOP
// ==========================================


function update() {
    const delta = Math.min(clock.getDelta(), 0.05);


    // --------------------------------------
    // READ MOVEMENT INPUT
    // --------------------------------------


    let forwardInput = 0;
    let sidewaysInput = 0;


    if (keys['w']) forwardInput += 1;
    if (keys['s']) forwardInput -= 1;
    if (keys['d']) sidewaysInput += 1;
    if (keys['a']) sidewaysInput -= 1;


    // Forward direction based on player facing
    const forward = new THREE.Vector3(
        Math.sin(player.rotation.y),
        0,
        -Math.cos(player.rotation.y)
    );


    // Sideways direction based on player facing
    const right = new THREE.Vector3(
        Math.cos(player.rotation.y),
        0,
        Math.sin(player.rotation.y)
    );


    desiredMovement.set(0, 0, 0);


    desiredMovement.addScaledVector(forward, forwardInput);
    desiredMovement.addScaledVector(right, sidewaysInput);


    if (desiredMovement.length() > 1) {
        desiredMovement.normalize();
    }


    // --------------------------------------
    // SPEED
    // --------------------------------------


    const isRunning = keys['shift'];
    const maxSpeed = isRunning
        ? runningSpeed
        : walkingSpeed;


    const targetVelocity = desiredMovement
        .clone()
        .multiplyScalar(maxSpeed);


    const movementRate =
        desiredMovement.length() > 0
            ? acceleration
            : deceleration;


    const blend = 1 - Math.exp(-movementRate * delta);


    velocity.lerp(targetVelocity, blend);


    // --------------------------------------
    // MOVE PLAYER
    // --------------------------------------


    player.position.x += velocity.x * delta;
    player.position.z += velocity.z * delta;


    const horizontalSpeed = Math.sqrt(
        velocity.x * velocity.x +
        velocity.z * velocity.z
    );


    // --------------------------------------
    // JUMP AND GRAVITY
    // --------------------------------------


    if (!isOnGround) {
        verticalVelocity -= gravity * delta;
        player.position.y += verticalVelocity * delta;


        if (player.position.y <= 0) {
            player.position.y = 0;
            verticalVelocity = 0;
            isOnGround = true;
        }
    }


    // --------------------------------------
    // CHARACTER ANIMATIONS
    // --------------------------------------


    if (mixer) {
        if (!isOnGround && animationActions.jump) {
            playAnimation('jump');
        } else if (horizontalSpeed > 0.15) {
            if (isRunning && animationActions.run) {
                playAnimation('run');
            } else if (animationActions.walk) {
                playAnimation('walk');
            } else if (animationActions.run) {
                playAnimation('run');
            } else if (animationActions.idle) {
                playAnimation('idle');
            }
        } else {
            playAnimation('idle');
        }


        mixer.update(delta);


    } else if (modelLoaded) {
        // Temporary body movement if no animation clips exist
        if (horizontalSpeed > 0.15 && isOnGround) {
            animationTime += delta * (isRunning ? 15 : 9);


            bodyBob =
                Math.abs(Math.sin(animationTime * 2)) *
                (isRunning ? 0.07 : 0.035);
        } else {
            bodyBob = THREE.MathUtils.lerp(
                bodyBob,
                0,
                0.1
            );
        }


        characterHolder.position.y = bodyBob;
    }


    // --------------------------------------
    // CAMERA POSITION
    // --------------------------------------


    cameraTarget.set(
        player.position.x,
        player.position.y + CAMERA_LOOK_HEIGHT,
        player.position.z
    );


    // Camera offset rotates with the player.
    // This keeps it directly behind Chuckle Nuts.
    cameraOffset.set(
        0,
        CAMERA_HEIGHT,
        CAMERA_DISTANCE
    );


    cameraOffset.applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        player.rotation.y
    );


    desiredCameraPosition
        .copy(player.position)
        .add(cameraOffset);


    if (!cameraInitialized) {
        camera.position.copy(desiredCameraPosition);
        cameraInitialized = true;
    } else {
        const cameraBlend =
            1 - Math.exp(-CAMERA_SMOOTHING * delta);


        camera.position.lerp(
            desiredCameraPosition,
            cameraBlend
        );
    }


    camera.lookAt(cameraTarget);


    // --------------------------------------
    // RENDER
    // --------------------------------------


    renderer.render(scene, camera);


    requestAnimationFrame(update);
}


// ==========================================
// WINDOW RESIZE
// ==========================================


window.addEventListener('resize', function () {
    camera.aspect =
        window.innerWidth / window.innerHeight;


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
