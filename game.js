// Game State
let gameState = {
    currentLevel: 1,
    isPlaying: false,
    isPaused: false,
    startTime: 0,
    currentTime: 0,
    checkpoints: 0,
    totalCheckpoints: 3,
    playerPosition: { x: 0, y: 2, z: 0 },
    playerVelocity: { x: 0, y: 0, z: 0 },
    onGround: false,
    canJump: true,
    isSprinting: false,
    isSliding: false
};

// Three.js Variables
let scene, camera, renderer, world;
let player, playerBody;
let platforms = [];
let obstacles = [];
let checkpoints = [];
let levelObjects = [];

// Input Handling
const keys = {};
const mouse = { x: 0, y: 0, sensitivity: 0.002 };

// Level Definitions
const levels = {
    1: {
        name: "Beginner Parkour",
        description: "Learn the basics of parkour movement",
        platforms: [
            { x: 0, y: 0, z: 0, width: 10, height: 1, depth: 10 },
            { x: 15, y: 2, z: 0, width: 8, height: 1, depth: 8 },
            { x: 30, y: 4, z: 0, width: 6, height: 1, depth: 6 },
            { x: 45, y: 6, z: 0, width: 4, height: 1, depth: 4 },
            { x: 60, y: 8, z: 0, width: 3, height: 1, depth: 3 }
        ],
        obstacles: [
            { x: 12, y: 1, z: 0, width: 2, height: 2, depth: 8 },
            { x: 27, y: 3, z: 0, width: 2, height: 2, depth: 6 },
            { x: 42, y: 5, z: 0, width: 2, height: 2, depth: 4 }
        ],
        checkpoints: [
            { x: 15, y: 3, z: 0 },
            { x: 30, y: 5, z: 0 },
            { x: 45, y: 7, z: 0 }
        ],
        startPosition: { x: 0, y: 2, z: 0 },
        finishPosition: { x: 60, y: 9, z: 0 }
    },
    2: {
        name: "Advanced Moves",
        description: "Master wall-running and advanced techniques",
        platforms: [
            { x: 0, y: 0, z: 0, width: 8, height: 1, depth: 8 },
            { x: 12, y: 3, z: 0, width: 6, height: 1, depth: 6 },
            { x: 22, y: 6, z: 0, width: 4, height: 1, depth: 4 },
            { x: 32, y: 9, z: 0, width: 3, height: 1, depth: 3 },
            { x: 42, y: 12, z: 0, width: 2, height: 1, depth: 2 }
        ],
        obstacles: [
            { x: 10, y: 2, z: 0, width: 3, height: 4, depth: 6 },
            { x: 20, y: 5, z: 0, width: 3, height: 4, depth: 4 },
            { x: 30, y: 8, z: 0, width: 3, height: 4, depth: 3 },
            { x: 40, y: 11, z: 0, width: 3, height: 4, depth: 2 }
        ],
        checkpoints: [
            { x: 12, y: 4, z: 0 },
            { x: 22, y: 7, z: 0 },
            { x: 32, y: 10, z: 0 }
        ],
        startPosition: { x: 0, y: 2, z: 0 },
        finishPosition: { x: 42, y: 13, z: 0 }
    },
    3: {
        name: "Expert Challenge",
        description: "Ultimate parkour challenge with complex obstacles",
        platforms: [
            { x: 0, y: 0, z: 0, width: 6, height: 1, depth: 6 },
            { x: 10, y: 4, z: 0, width: 4, height: 1, depth: 4 },
            { x: 18, y: 8, z: 0, width: 3, height: 1, depth: 3 },
            { x: 26, y: 12, z: 0, width: 2, height: 1, depth: 2 },
            { x: 34, y: 16, z: 0, width: 1, height: 1, depth: 1 }
        ],
        obstacles: [
            { x: 8, y: 3, z: 0, width: 4, height: 6, depth: 4 },
            { x: 16, y: 7, z: 0, width: 4, height: 6, depth: 3 },
            { x: 24, y: 11, z: 0, width: 4, height: 6, depth: 2 },
            { x: 32, y: 15, z: 0, width: 4, height: 6, depth: 1 }
        ],
        checkpoints: [
            { x: 10, y: 5, z: 0 },
            { x: 18, y: 9, z: 0 },
            { x: 26, y: 13, z: 0 }
        ],
        startPosition: { x: 0, y: 2, z: 0 },
        finishPosition: { x: 34, y: 17, z: 0 }
    }
};

// Initialize the game
function init() {
    setupThreeJS();
    setupPhysics();
    setupEventListeners();
    setupUI();
    showMainMenu();
}

// Setup Three.js
function setupThreeJS() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB); // Sky blue
    
    // Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 10);
    
    // Renderer
    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('game-canvas'), antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);
    
    // Fog for depth
    scene.fog = new THREE.Fog(0x87CEEB, 50, 200);
}

// Setup Physics
function setupPhysics() {
    world = new CANNON.World();
    world.gravity.set(0, -20, 0);
    world.broadphase = new CANNON.NaiveBroadphase();
    world.solver.iterations = 10;
}

// Setup Event Listeners
function setupEventListeners() {
    // Keyboard events
    document.addEventListener('keydown', (e) => {
        keys[e.code] = true;
        if (e.code === 'Escape' && gameState.isPlaying) {
            togglePause();
        }
    });
    
    document.addEventListener('keyup', (e) => {
        keys[e.code] = false;
    });
    
    // Mouse events
    document.addEventListener('mousemove', (e) => {
        if (gameState.isPlaying && !gameState.isPaused) {
            mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        }
    });
    
    // Window resize
    window.addEventListener('resize', onWindowResize);
    
    // UI Event Listeners
    document.getElementById('play-btn').addEventListener('click', startGame);
    document.getElementById('levels-btn').addEventListener('click', showLevelSelect);
    document.getElementById('controls-btn').addEventListener('click', showControls);
    document.getElementById('back-to-menu').addEventListener('click', showMainMenu);
    document.getElementById('back-to-menu-2').addEventListener('click', showMainMenu);
    document.getElementById('pause-btn').addEventListener('click', togglePause);
    document.getElementById('resume-btn').addEventListener('click', togglePause);
    document.getElementById('restart-btn').addEventListener('click', restartLevel);
    document.getElementById('main-menu-btn').addEventListener('click', returnToMainMenu);
    document.getElementById('next-level-btn').addEventListener('click', nextLevel);
    document.getElementById('retry-level-btn').addEventListener('click', restartLevel);
    document.getElementById('main-menu-complete-btn').addEventListener('click', returnToMainMenu);
    
    // Level selection
    document.querySelectorAll('.level-card').forEach(card => {
        card.addEventListener('click', () => {
            const level = parseInt(card.dataset.level);
            gameState.currentLevel = level;
            startGame();
        });
    });
}

// UI Functions
function setupUI() {
    // Hide all screens initially
    document.querySelectorAll('.menu-screen').forEach(screen => {
        screen.classList.add('hidden');
    });
    document.getElementById('game-ui').classList.add('hidden');
}

function showMainMenu() {
    hideAllScreens();
    document.getElementById('main-menu').classList.remove('hidden');
    gameState.isPlaying = false;
    gameState.isPaused = false;
}

function showLevelSelect() {
    hideAllScreens();
    document.getElementById('level-select').classList.remove('hidden');
}

function showControls() {
    hideAllScreens();
    document.getElementById('controls-screen').classList.remove('hidden');
}

function hideAllScreens() {
    document.querySelectorAll('.menu-screen').forEach(screen => {
        screen.classList.add('hidden');
    });
    document.getElementById('game-ui').classList.add('hidden');
}

function showGameUI() {
    document.getElementById('game-ui').classList.remove('hidden');
    document.getElementById('current-level').textContent = gameState.currentLevel;
    document.getElementById('total-checkpoints').textContent = gameState.totalCheckpoints;
}

function togglePause() {
    if (!gameState.isPlaying) return;
    
    gameState.isPaused = !gameState.isPaused;
    
    if (gameState.isPaused) {
        document.getElementById('pause-menu').classList.remove('hidden');
    } else {
        document.getElementById('pause-menu').classList.add('hidden');
    }
}

function returnToMainMenu() {
    cleanupLevel();
    showMainMenu();
}

// Game Functions
function startGame() {
    hideAllScreens();
    showGameUI();
    gameState.isPlaying = true;
    gameState.isPaused = false;
    gameState.startTime = Date.now();
    gameState.currentTime = 0;
    gameState.checkpoints = 0;
    
    loadLevel(gameState.currentLevel);
    createPlayer();
    animate();
}

function loadLevel(levelNumber) {
    cleanupLevel();
    
    const level = levels[levelNumber];
    if (!level) return;
    
    gameState.totalCheckpoints = level.checkpoints.length;
    gameState.playerPosition = { ...level.startPosition };
    
    // Create platforms
    level.platforms.forEach(platform => {
        createPlatform(platform);
    });
    
    // Create obstacles
    level.obstacles.forEach(obstacle => {
        createObstacle(obstacle);
    });
    
    // Create checkpoints
    level.checkpoints.forEach((checkpoint, index) => {
        createCheckpoint(checkpoint, index + 1);
    });
    
    // Create finish line
    createFinishLine(level.finishPosition);
    
    // Update UI
    document.getElementById('total-checkpoints').textContent = gameState.totalCheckpoints;
}

function cleanupLevel() {
    // Remove all level objects
    levelObjects.forEach(obj => {
        scene.remove(obj.mesh);
        if (obj.body) world.remove(obj.body);
    });
    levelObjects = [];
    
    // Clear arrays
    platforms = [];
    obstacles = [];
    checkpoints = [];
    
    // Remove player
    if (player) {
        scene.remove(player);
        if (playerBody) world.remove(playerBody);
        player = null;
        playerBody = null;
    }
}

function createPlatform(platformData) {
    const geometry = new THREE.BoxGeometry(platformData.width, platformData.height, platformData.depth);
    const material = new THREE.MeshLambertMaterial({ color: 0x4CAF50 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(platformData.x, platformData.y, platformData.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    
    // Physics body
    const shape = new CANNON.Box(new CANNON.Vec3(platformData.width/2, platformData.height/2, platformData.depth/2));
    const body = new CANNON.Body({ mass: 0 });
    body.addShape(shape);
    body.position.set(platformData.x, platformData.y, platformData.z);
    world.add(body);
    
    platforms.push({ mesh, body });
    levelObjects.push({ mesh, body });
}

function createObstacle(obstacleData) {
    const geometry = new THREE.BoxGeometry(obstacleData.width, obstacleData.height, obstacleData.depth);
    const material = new THREE.MeshLambertMaterial({ color: 0xF44336 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(obstacleData.x, obstacleData.y, obstacleData.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    
    // Physics body
    const shape = new CANNON.Box(new CANNON.Vec3(obstacleData.width/2, obstacleData.height/2, obstacleData.depth/2));
    const body = new CANNON.Body({ mass: 0 });
    body.addShape(shape);
    body.position.set(obstacleData.x, obstacleData.y, obstacleData.z);
    world.add(body);
    
    obstacles.push({ mesh, body });
    levelObjects.push({ mesh, body });
}

function createCheckpoint(checkpointData, checkpointNumber) {
    const geometry = new THREE.SphereGeometry(1, 16, 16);
    const material = new THREE.MeshLambertMaterial({ color: 0x2196F3 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(checkpointData.x, checkpointData.y, checkpointData.z);
    mesh.castShadow = true;
    scene.add(mesh);
    
    // Add glow effect
    const glowGeometry = new THREE.SphereGeometry(1.5, 16, 16);
    const glowMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x2196F3, 
        transparent: true, 
        opacity: 0.3 
    });
    const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
    glowMesh.position.copy(mesh.position);
    scene.add(glowMesh);
    
    checkpoints.push({ 
        mesh, 
        glowMesh, 
        position: checkpointData, 
        number: checkpointNumber,
        collected: false 
    });
    levelObjects.push({ mesh, body: null });
    levelObjects.push({ mesh: glowMesh, body: null });
}

function createFinishLine(finishData) {
    const geometry = new THREE.BoxGeometry(3, 0.5, 3);
    const material = new THREE.MeshLambertMaterial({ color: 0xFFD700 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(finishData.x, finishData.y, finishData.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    
    // Add finish line effect
    const finishGeometry = new THREE.BoxGeometry(4, 0.1, 4);
    const finishMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xFFD700, 
        transparent: true, 
        opacity: 0.5 
    });
    const finishMesh = new THREE.Mesh(finishGeometry, finishMaterial);
    finishMesh.position.set(finishData.x, finishData.y - 0.3, finishData.z);
    scene.add(finishMesh);
    
    levelObjects.push({ mesh, body: null });
    levelObjects.push({ mesh: finishMesh, body: null });
}

function createPlayer() {
    // Player mesh
    const geometry = new THREE.CapsuleGeometry(0.5, 1, 4, 8);
    const material = new THREE.MeshLambertMaterial({ color: 0x00BCD4 });
    player = new THREE.Mesh(geometry, material);
    player.castShadow = true;
    scene.add(player);
    
    // Player physics body
    const shape = new CANNON.Cylinder(0.5, 0.5, 2, 8);
    playerBody = new CANNON.Body({ mass: 5 });
    playerBody.addShape(shape);
    playerBody.position.set(gameState.playerPosition.x, gameState.playerPosition.y, gameState.playerPosition.z);
    world.add(playerBody);
    
    // Set camera to follow player
    camera.position.set(gameState.playerPosition.x, gameState.playerPosition.y + 5, gameState.playerPosition.z + 10);
}

// Player Movement
function updatePlayerMovement() {
    if (!playerBody || gameState.isPaused) return;
    
    const speed = gameState.isSprinting ? 15 : 10;
    const jumpForce = 15;
    
    // Get player velocity
    const velocity = playerBody.velocity;
    
    // Handle input
    if (keys['KeyW'] || keys['ArrowUp']) {
        velocity.z = -speed;
    } else if (keys['KeyS'] || keys['ArrowDown']) {
        velocity.z = speed;
    } else {
        velocity.z *= 0.9; // Friction
    }
    
    if (keys['KeyA'] || keys['ArrowLeft']) {
        velocity.x = -speed;
    } else if (keys['KeyD'] || keys['ArrowRight']) {
        velocity.x = speed;
    } else {
        velocity.x *= 0.9; // Friction
    }
    
    // Jumping
    if ((keys['Space'] || keys['KeyW']) && gameState.onGround && gameState.canJump) {
        velocity.y = jumpForce;
        gameState.canJump = false;
        gameState.onGround = false;
    }
    
    // Sprinting
    gameState.isSprinting = keys['ShiftLeft'] || keys['ShiftRight'];
    
    // Sliding
    gameState.isSliding = keys['ControlLeft'] || keys['ControlRight'];
    
    // Update player position
    gameState.playerPosition = {
        x: playerBody.position.x,
        y: playerBody.position.y,
        z: playerBody.position.z
    };
    
    // Check if on ground
    gameState.onGround = playerBody.position.y <= 2.1;
    if (gameState.onGround) {
        gameState.canJump = true;
    }
    
    // Update player mesh position
    if (player) {
        player.position.copy(playerBody.position);
        player.quaternion.copy(playerBody.quaternion);
    }
}

// Camera Control
function updateCamera() {
    if (!player || gameState.isPaused) return;
    
    // Follow player with offset
    const targetX = player.position.x;
    const targetY = player.position.y + 3;
    const targetZ = player.position.z + 8;
    
    // Smooth camera movement
    camera.position.x += (targetX - camera.position.x) * 0.1;
    camera.position.y += (targetY - camera.position.y) * 0.1;
    camera.position.z += (targetZ - camera.position.z) * 0.1;
    
    // Look at player
    camera.lookAt(player.position);
}

// Checkpoint System
function checkCheckpoints() {
    if (!player) return;
    
    checkpoints.forEach(checkpoint => {
        if (!checkpoint.collected) {
            const distance = player.position.distanceTo(checkpoint.mesh.position);
            if (distance < 2) {
                checkpoint.collected = true;
                gameState.checkpoints++;
                
                // Visual feedback
                checkpoint.mesh.material.color.setHex(0x4CAF50);
                checkpoint.glowMesh.material.color.setHex(0x4CAF50);
                
                // Update UI
                document.getElementById('checkpoint-display').textContent = gameState.checkpoints;
                
                // Check if level is complete
                if (gameState.checkpoints >= gameState.totalCheckpoints) {
                    checkLevelComplete();
                }
            }
        }
    });
}

function checkLevelComplete() {
    if (!player) return;
    
    const level = levels[gameState.currentLevel];
    const distanceToFinish = Math.sqrt(
        Math.pow(player.position.x - level.finishPosition.x, 2) +
        Math.pow(player.position.y - level.finishPosition.y, 2) +
        Math.pow(player.position.z - level.finishPosition.z, 2)
    );
    
    if (distanceToFinish < 3) {
        completeLevel();
    }
}

function completeLevel() {
    gameState.isPlaying = false;
    
    // Calculate final time
    const finalTime = Math.floor((Date.now() - gameState.startTime) / 1000);
    const minutes = Math.floor(finalTime / 60);
    const seconds = finalTime % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Update UI
    document.getElementById('final-time').textContent = timeString;
    document.getElementById('final-checkpoints').textContent = gameState.checkpoints;
    document.getElementById('final-total').textContent = gameState.totalCheckpoints;
    
    // Show completion screen
    hideAllScreens();
    document.getElementById('level-complete').classList.remove('hidden');
}

function nextLevel() {
    if (gameState.currentLevel < Object.keys(levels).length) {
        gameState.currentLevel++;
        startGame();
    } else {
        // Game completed
        showMainMenu();
    }
}

function restartLevel() {
    startGame();
}

// Animation Loop
function animate() {
    if (!gameState.isPlaying) return;
    
    requestAnimationFrame(animate);
    
    if (!gameState.isPaused) {
        // Update physics
        world.step(1/60);
        
        // Update player movement
        updatePlayerMovement();
        
        // Update camera
        updateCamera();
        
        // Check checkpoints
        checkCheckpoints();
        
        // Update time
        gameState.currentTime = Math.floor((Date.now() - gameState.startTime) / 1000);
        const minutes = Math.floor(gameState.currentTime / 60);
        const seconds = gameState.currentTime % 60;
        document.getElementById('time-display').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Animate checkpoints
        checkpoints.forEach(checkpoint => {
            if (!checkpoint.collected) {
                checkpoint.mesh.rotation.y += 0.02;
                checkpoint.glowMesh.rotation.y += 0.01;
            }
        });
    }
    
    renderer.render(scene, camera);
}

// Window resize handler
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Initialize the game when the page loads
window.addEventListener('load', init); 