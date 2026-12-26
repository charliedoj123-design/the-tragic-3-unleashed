import * as THREE from 'three';


// ==========================================
// THE TRAGIC 3
// CUSTOM CHUCKLE NUTS GAME ENGINE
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


// LIGHTING
scene.add(new THREE.HemisphereLight(0xffffff, 0x46534a, 2));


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
// CHUCKLE NUTS - CUSTOM 3D MODEL
// ==========================================


const player = new THREE.Group();
scene.add(player);


const visual = new THREE.Group();
player.add(visual);


const materials = {
    hoodie: new THREE.MeshStandardMaterial({
        color: 0x777d87,
        roughness: 0.95
    }),


    hoodieDark: new THREE.MeshStandardMaterial({
        color: 0x515761,
        roughness: 0.95
    }),


    shirt: new THREE.MeshStandardMaterial({
        color: 0x111318,
        roughness: 0.8
    }),


    pants: new THREE.MeshStandardMaterial({
        color: 0x242832,
        roughness: 0.95
    }),


    shoes: new THREE.MeshStandardMaterial({
        color: 0x17191d,
        roughness: 0.9
    }),


    skin: new THREE.MeshStandardMaterial({
        color: 0xb77d59,
        roughness: 0.85
    }),


    hair: new THREE.MeshStandardMaterial({
        color: 0x211711,
        roughness: 1
    }),


    hairLight: new THREE.MeshStandardMaterial({
        color: 0x35251c,
        roughness: 1
    }),


    white: new THREE.MeshStandardMaterial({
        color: 0xe8e5df
    }),


    eye: new THREE.MeshStandardMaterial({
        color: 0x17120f
    }),


    spider: new THREE.MeshStandardMaterial({
        color: 0x858b91,
        roughness: 0.9
    })
};


function makeMesh(geometry, material, parent, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);


    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;


    parent.add(mesh);
    return mesh;
}


function makeBox(parent, material, position, size, bevel = false) {
    const geometry = new THREE.BoxGeometry(
        size[0], size[1], size[2]
    );


    return makeMesh(
        geometry,
        material,
        parent,
        position[0],
        position[1],
        position[2]
    );
}


function makeCapsule(parent, material, radius, length, x, y, z) {
    return makeMesh(
        new THREE.CapsuleGeometry(radius, length, 5, 12),
        material,
        parent,
        x, y, z
    );
}


function makeSegment(parent, material, start, end, radius) {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const direction = new THREE.Vector3().subVectors(b, a);


    const mesh = makeMesh(
        new THREE.CylinderGeometry(
            radius,
            radius,
            direction.length(),
            7
        ),
        material,
        parent,
        ...(a.clone().add(b).multiplyScalar(0.5).toArray())
    );


    mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.normalize()
    );


    return mesh;
}


// MAIN BODY
const torso = new THREE.Group();
visual.add(torso);


// Black shirt underneath the hoodie
makeCapsule(
    torso, materials.shirt,
    0.285, 0.40,
    0, 1.12, 0
);


// Grey hoodie body
makeCapsule(
    torso, materials.hoodie,
    0.34, 0.40,
    0, 1.12, 0.015
);


// Hoodie front opening and panels
makeBox(
    torso, materials.hoodie,
    [-0.235, 1.12, -0.17],
    [0.17, 0.59, 0.10]
);


makeBox(
    torso, materials.hoodie,
    [0.235, 1.12, -0.17],
    [0.17, 0.59, 0.10]
);


// Dark hood behind the neck
makeMesh(
    new THREE.SphereGeometry(0.27, 16, 12),
    materials.hoodieDark,
    torso,
    0, 1.48, 0.16
);


// Hoodie zipper
makeBox(
    torso, materials.hoodieDark,
    [0, 1.12, -0.235],
    [0.025, 0.56, 0.018]
);


// Hoodie drawstrings
for (const side of [-1, 1]) {
    makeSegment(
        torso,
        materials.hoodieDark,
        [side * 0.075, 1.40, -0.245],
        [side * 0.085, 1.23, -0.25],
        0.012
    );
}


// SPIDER LOGO ON SHIRT
const spiderBody = makeMesh(
    new THREE.SphereGeometry(0.035, 10, 8),
    materials.spider,
    torso,
    0, 1.14, -0.255
);


makeMesh(
    new THREE.SphereGeometry(0.025, 10, 8),
    materials.spider,
    torso,
    0, 1.195, -0.258
);


for (let i = 0; i < 4; i++) {
    const side = i < 2 ? -1 : 1;
    const row = i % 2;


    const startY = 1.16 - row * 0.035;
    const endY = startY + (row === 0 ? 0.035 : -0.035);


    makeSegment(
        torso,
        materials.spider,
        [0, startY, -0.26],
        [side * 0.10, endY, -0.26],
        0.009
    );


    makeSegment(
        torso,
        materials.spider,
        [side * 0.10, endY, -0.26],
        [side * 0.13, endY + (row === 0 ? 0.035 : -0.035), -0.26],
        0.009
    );
}


// ==========================================
// HEAD AND FACE
// ==========================================


const head = new THREE.Group();
head.position.set(0, 1.57, 0);
visual.add(head);


// Neck
makeCapsule(
    head, materials.skin,
    0.105, 0.12,
    0, -0.13, 0
);


// Head
makeMesh(
    new THREE.SphereGeometry(0.225, 24, 20),
    materials.skin,
    head,
    0, 0, 0
);


// Ears
for (const side of [-1, 1]) {
    makeMesh(
        new THREE.SphereGeometry(0.065, 12, 10),
        materials.skin,
        head,
        side * 0.215, 0, 0
    );
}


// Face details: forward direction is -Z
for (const side of [-1, 1]) {
    makeMesh(
        new THREE.SphereGeometry(0.023, 10, 8),
        materials.white,
        head,
        side * 0.082, 0.035, -0.202
    );


    makeMesh(
        new THREE.SphereGeometry(0.012, 10, 8),
        materials.eye,
        head,
        side * 0.082, 0.035, -0.222
    );
}


// Nose
makeMesh(
    new THREE.SphereGeometry(0.035, 12, 10),
    materials.skin,
    head,
    0, -0.025, -0.218
);


// Mouth
makeSegment(
    head,
    materials.hairLight,
    [-0.045, -0.095, -0.202],
    [0.045, -0.095, -0.202],
    0.008
);


// ==========================================
// CURLY DARK HAIR
// ==========================================


// Main hair cap
makeMesh(
    new THREE.SphereGeometry(0.235, 20, 16),
    materials.hair,
    head,
    0, 0.105, 0.025
);


// Individual curls
for (let i = 0; i < 24; i++) {
    const angle = i * 2.399;
    const radius = 0.08 + (i % 4) * 0.027;


    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;


    const y = 0.15 + (i % 3) * 0.025;


    makeMesh(
        new THREE.SphereGeometry(
            0.055 + (i % 3) * 0.008,
            10, 8
        ),
        i % 4 === 0 ? materials.hairLight : materials.hair,
        head,
        x, y, z
    );
}


// ==========================================
// ARMS
// ==========================================


const arms = {};


for (const side of [-1, 1]) {
    const arm = new THREE.Group();


    arm.position.set(side * 0.39, 1.38, 0);
    visual.add(arm);


    // Upper sleeve
    makeCapsule(
        arm, materials.hoodie,
        0.115, 0.29,
        0, -0.20, 0
    );


    // Elbow
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.40, 0);
    arm.add(elbow);


    // Forearm sleeve
    makeCapsule(
        elbow, materials.hoodie,
        0.095, 0.27,
        0, -0.18, 0
    );


    // Cuff
    makeMesh(
        new THREE.CylinderGeometry(0.098, 0.098, 0.07, 12),
        materials.hoodieDark,
        elbow,
        0, -0.34, 0
    );


    // Hand
    makeMesh(
        new THREE.SphereGeometry(0.09, 12, 10),
        materials.skin,
        elbow,
        0, -0.44, -0.01
    );


    arms[side] = {
        shoulder: arm,
        elbow
    };
}


// ==========================================
// LEGS
// ==========================================


const legs = {};


for (const side of [-1, 1]) {
    const leg = new THREE.Group();


    leg.position.set(side * 0.17, 0.83, 0);
    visual.add(leg);


    // Upper pants leg
    makeCapsule(
        leg, materials.pants,
        0.125, 0.34,
        0, -0.20, 0
    );


    // Knee and lower leg
    const knee = new THREE.Group();
    knee.position.set(0, -0.40, 0);
    leg.add(knee);


    makeCapsule(
        knee, materials.pants,
        0.105, 0.31,
        0, -0.19, 0
    );


    // Shoe
    makeMesh(
        new THREE.BoxGeometry(0.22, 0.13, 0.36),
        materials.shoes,
        knee,
        0, -0.405, -0.085
    );


    // Shoe sole
    makeMesh(
        new THREE.BoxGeometry(0.225, 0.035, 0.37),
        materials.white,
        knee,
        0, -0.465, -0.085
    );


    legs[side] = {
        hip: leg,
        knee
    };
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
        if (isFlying) {
            return;
        }


        if (isGrounded) {
            verticalVelocity = jumpStrength;
            isGrounded = false;
        }
    }


    // F toggles flying
    if (event.code === 'KeyF' && !event.repeat) {
        isFlying = !isFlying;


        if (isFlying) {
            verticalVelocity = 0;
            isGrounded = false;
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


    camera.position.lerp(
        desiredCameraPosition, 0.14
    );


    camera.lookAt(cameraTarget);
}


// ==========================================
// CHUCKLE NUTS ANIMATION SYSTEM
// ==========================================


let animationTime = 0;


function updateCharacterAnimation(delta) {
    animationTime += delta;


    const speedRatio = THREE.MathUtils.clamp(
        currentSpeed / runSpeed, 0, 1
    );


    const isMoving = currentSpeed > 0.2;


    let targetArmSwing = 0;
    let targetLegSwing = 0;
    let targetBodyBounce = 0;
    let targetBodyLean = 0;


    // IDLE
    if (!isMoving && isGrounded && !isFlying) {
        targetArmSwing = 0.025;
        targetBodyBounce = Math.sin(animationTime * 2) * 0.012;
    }


    // WALKING
    if (isMoving && currentSpeed <= walkSpeed + 0.5) {
        targetArmSwing = 0.45;
        targetLegSwing = 0.50;
        targetBodyBounce = Math.abs(
            Math.sin(animationTime * 8)
        ) * 0.025;
        targetBodyLean = 0.04;
    }


    // RUNNING
    if (isMoving && currentSpeed > walkSpeed + 0.5) {
        targetArmSwing = 0.85;
        targetLegSwing = 0.95;
        targetBodyBounce = Math.abs(
            Math.sin(animationTime * 11)
        ) * 0.055;
        targetBodyLean = 0.12;
    }


    // JUMPING
    if (!isGrounded && !isFlying) {
        targetArmSwing = -0.8;
        targetLegSwing = 0.25;
        targetBodyLean = -0.08;
    }


    // FLYING
    if (isFlying) {
        targetArmSwing = -0.65;
        targetLegSwing = 0.20;
        targetBodyLean = -0.15;
    }


    const wave = Math.sin(animationTime * (
        currentSpeed > walkSpeed + 0.5 ? 11 : 8
    ));


    for (const side of [-1, 1]) {
        const arm = arms[side];
        const leg = legs[side];


        const armTarget = isFlying
            ? -0.65
            : targetArmSwing * wave * side;


        arm.shoulder.rotation.x = THREE.MathUtils.damp(
            arm.shoulder.rotation.x,
            armTarget,
            10,
            delta
        );


        arm.shoulder.rotation.z = THREE.MathUtils.damp(
            arm.shoulder.rotation.z,
            side * (isFlying ? 0.85 : 0.04),
            8,
            delta
        );


        const elbowTarget = isFlying ? -0.1 :
            (isMoving ? -0.25 : -0.05);


        arm.elbow.rotation.x = THREE.MathUtils.damp(
            arm.elbow.rotation.x,
            elbowTarget,
            8,
            delta
        );


        const legTarget = isFlying
            ? -0.25
            : targetLegSwing * wave * side;


        leg.hip.rotation.x = THREE.MathUtils.damp(
            leg.hip.rotation.x,
            legTarget,
            10,
            delta
        );


        const kneeTarget = isFlying
            ? 0.35
            : Math.max(0, -wave * side) * speedRatio * 0.65;


        leg.knee.rotation.x = THREE.MathUtils.damp(
            leg.knee.rotation.x,
            kneeTarget,
            10,
            delta
        );
    }


    // Body movement
    torso.position.y = THREE.MathUtils.damp(
        torso.position.y,
        targetBodyBounce,
        8,
        delta
    );


    torso.rotation.x = THREE.MathUtils.damp(
        torso.rotation.x,
        targetBodyLean,
        8,
        delta
    );


    head.rotation.x = THREE.MathUtils.damp(
        head.rotation.x,
        isFlying ? -0.12 : 0,
        6,
        delta
    );


    // Slight natural idle head movement
    if (!isMoving && isGrounded && !isFlying) {
        head.rotation.y = Math.sin(animationTime * 0.8) * 0.025;
    } else {
        head.rotation.y = THREE.MathUtils.damp(
            head.rotation.y, 0, 8, delta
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
            currentSpeed,
            targetSpeed,
            8,
            delta
        );


        player.position.addScaledVector(
            movementDirection,
            currentSpeed * delta
        );


        const targetRotation = Math.atan2(
            -movementDirection.x,
            -movementDirection.z
        );


        let angleDifference = Math.atan2(
            Math.sin(targetRotation - player.rotation.y),
            Math.cos(targetRotation - player.rotation.y)
        );


        player.rotation.y += angleDifference *
            Math.min(1, delta * 12);


    } else {
        currentSpeed = THREE.MathUtils.damp(
            currentSpeed, 0, 8, delta
        );


        if (!isFlying) {
            const angleDifference = Math.atan2(
                Math.sin(cameraYaw - player.rotation.y),
                Math.cos(cameraYaw - player.rotation.y)
            );


            player.rotation.y += angleDifference *
                Math.min(1, delta * 5);
        }
    }


    // ======================================
    // JUMPING, GRAVITY AND FLYING
    // ======================================


    if (isFlying) {
        const verticalInput =
            (keys['Space'] ? 1 : 0) -
            (keys['ControlLeft'] || keys['ControlRight'] ? 1 : 0);


        verticalVelocity = THREE.MathUtils.damp(
            verticalVelocity,
            verticalInput * 5,
            8,
            delta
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


    // ======================================
    // ANIMATIONS
    // ======================================


    updateCharacterAnimation(delta);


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


console.log('THE TRAGIC 3 - CUSTOM CHUCKLE NUTS LOADED');


update();
