// Configurações do jogo
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('startScreen');
const characterSelectionScreen = document.getElementById('characterSelectionScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const scoreElement = document.getElementById('score');
const finalScoreElement = document.getElementById('finalScore');
const livesElement = document.getElementById('lives');
const backgroundMusic = document.getElementById('backgroundMusic');

// Ajustar canvas para tela cheia
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Variáveis do jogo
let gameRunning = false;
let score = 0;
let lives = 3;
let gameSpeed = 5;
let gravity = 0.5;
let jumpStrength = -15;

// Controles
let keys = {
    left: false,
    right: false,
    up: false,
    down: false
};

// Seleção de personagens
let selectedCharacter = 'personagem1';
let selectedVillain = 'vilao1';

// URLs das imagens - usando placeholders online
const characterImages = {
    personagem1: 'personagem.png',
    personagem2: 'https://via.placeholder.com/200/00ff40/ffffff?text=P2',
    personagem3: 'https://via.placeholder.com/200/ff0040/ffffff?text=P3'
};

const villainImages = {
    vilao1: 'vilao.png',
    vilao2: 'https://via.placeholder.com/200/800000/ffffff?text=V2',
    vilao3: 'https://via.placeholder.com/200/400000/ffffff?text=V3'
};

// Player
const player = {
    x: 100,
    y: 0,
    width: 80,
    height: 120,
    velocityY: 0,
    velocityX: 0,
    speed: 7,
    jumping: false,
    ducking: false,
    normalHeight: 120,
    duckHeight: 60,
    facing: 'right', // Direção do personagem
    image: new Image()
};

// Vilão perseguidor
const villain = {
    x: 0,
    y: 0,
    width: 100,
    height: 140,
    speed: 3,
    image: new Image()
};

// Obstáculos
let obstacles = [];
let obstacleTimer = 0;

// Funções de navegação entre telas
function showStartScreen() {
    startScreen.style.display = 'flex';
    characterSelectionScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
}

function showCharacterSelection() {
    startScreen.style.display = 'none';
    characterSelectionScreen.style.display = 'flex';
    gameOverScreen.style.display = 'none';
}

function selectCharacter(character) {
    selectedCharacter = character;
    document.querySelectorAll('.character-option').forEach(option => {
        option.classList.remove('selected');
    });
    event.currentTarget.classList.add('selected');
}

function selectVillain(villainType) {
    selectedVillain = villainType;
    document.querySelectorAll('.villain-option').forEach(option => {
        option.classList.remove('selected');
    });
    event.currentTarget.classList.add('selected');
}

// Funções do jogo
function startGame() {
    startScreen.style.display = 'none';
    characterSelectionScreen.style.display = 'none';
    gameRunning = true;
    score = 0;
    lives = 3;
    obstacles = [];
    gameSpeed = 5;
    
    // Inicializar player
    player.x = canvas.width / 4;
    player.y = canvas.height - 200;
    player.height = player.normalHeight;
    player.jumping = false;
    player.ducking = false;
    player.velocityY = 0;
    player.velocityX = 0;
    player.facing = 'right';
    player.image.src = characterImages[selectedCharacter];
    
    // Inicializar vilão - agora começa atrás do jogador
    villain.x = -300;
    villain.y = canvas.height - 200;
    villain.speed = 3;
    villain.image.src = villainImages[selectedVillain];
    
    scoreElement.textContent = `Pontuação: ${score}`;
    livesElement.textContent = `Vidas: ${lives}`;
    
    // Iniciar música
    backgroundMusic.volume = 0.3;
    backgroundMusic.play().catch(e => console.log('Autoplay bloqueado:', e));
    
    gameLoop();
}

function startGameWithDefaults() {
    selectedCharacter = 'personagem1';
    selectedVillain = 'vilao1';
    startGame();
}

function restartGame() {
    gameOverScreen.style.display = 'none';
    startGame();
}

function gameOver() {
    gameRunning = false;
    finalScoreElement.textContent = `Pontuação: ${score}`;
    gameOverScreen.style.display = 'flex';
    
    // Parar música
    backgroundMusic.pause();
    backgroundMusic.currentTime = 0;
}

function updatePlayer() {
    // Movimento horizontal
    if (keys.left) {
        player.velocityX = -player.speed;
        player.facing = 'left';
    } else if (keys.right) {
        player.velocityX = player.speed;
        player.facing = 'right';
    } else {
        player.velocityX = 0;
    }
    
    // Aplicar movimento horizontal
    player.x += player.velocityX;
    
    // Limitar movimento dentro da tela
    if (player.x < 0) {
        player.x = 0;
    }
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }
    
    // Aplicar gravidade
    if (player.jumping) {
        player.velocityY += gravity;
        player.y += player.velocityY;
        
        // Verificar se atingiu o chão
        if (player.y >= canvas.height - 200) {
            player.y = canvas.height - 200;
            player.jumping = false;
            player.velocityY = 0;
        }
    }
}

function updateVillain() {
    // Vilão persegue o jogador
    let directionX = player.x - villain.x;
    let directionY = player.y - villain.y;
    let distance = Math.sqrt(directionX * directionX + directionY * directionY);
    
    // Normalizar direção
    if (distance > 0) {
        directionX /= distance;
        directionY /= distance;
    }
    
    // Mover vilão em direção ao jogador
    villain.x += directionX * villain.speed;
    villain.y += directionY * villain.speed * 0.5; // Movimento vertical mais lento
    
    // Aumentar velocidade do vilão com o tempo
    if (score > 10) villain.speed = 3.5;
    if (score > 20) villain.speed = 4;
    if (score > 30) villain.speed = 4.5;
    
    // Verificar se o vilão alcançou o jogador
    if (villain.x + villain.width > player.x && 
        villain.x < player.x + player.width &&
        villain.y + villain.height > player.y &&
        villain.y < player.y + player.height) {
        loseLife();
    }
}

function loseLife() {
    lives--;
    livesElement.textContent = `Vidas: ${lives}`;
    
    // Reposicionar vilão
    villain.x = -300;
    
    if (lives <= 0) {
        gameOver();
    }
}

function createObstacle() {
    const type = Math.random() > 0.5 ? 'high' : 'low';
    const obstacle = {
        x: canvas.width,
        type: type,
        width: 60,
        height: type === 'high' ? 100 : 50,
        y: type === 'high' ? canvas.height - 200 : canvas.height - 150
    };
    obstacles.push(obstacle);
}

function updateObstacles() {
    obstacleTimer++;
    if (obstacleTimer > 120) {
        createObstacle();
        obstacleTimer = 0;
    }
    
    // Atualizar posição dos obstáculos
    for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= gameSpeed;
        
        // Remover obstáculos que saíram da tela
        if (obstacles[i].x + obstacles[i].width < 0) {
            obstacles.splice(i, 1);
            score++;
            scoreElement.textContent = `Pontuação: ${score}`;
            
            // Aumentar velocidade do jogo
            if (score % 5 === 0) {
                gameSpeed += 0.3;
            }
        }
    }
}

function checkCollisions() {
    const playerRect = {
        x: player.x,
        y: player.y,
        width: player.width,
        height: player.height
    };
    
    for (let obstacle of obstacles) {
        const obstacleRect = {
            x: obstacle.x,
            y: obstacle.y,
            width: obstacle.width,
            height: obstacle.height
        };
        
        if (playerRect.x < obstacleRect.x + obstacleRect.width &&
            playerRect.x + playerRect.width > obstacleRect.x &&
            playerRect.y < obstacleRect.y + obstacleRect.height &&
            playerRect.y + playerRect.height > obstacleRect.y) {
            return true;
        }
    }
    return false;
}

function drawBackground() {
    // Céu noturno
    ctx.fillStyle = '#0a0a14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Estrelas
    ctx.fillStyle = 'white';
    for (let i = 0; i < 100; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height * 0.7;
        const size = Math.random() * 2;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Lua
    ctx.fillStyle = '#ff003c';
    ctx.beginPath();
    ctx.arc(canvas.width - 100, 100, 40, 0, Math.PI * 2);
    ctx.fill();
    
    // Chão
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, canvas.height - 100, canvas.width, 100);
    
    // Linhas no chão
    ctx.fillStyle = '#ff003c';
    for (let i = 0; i < canvas.width; i += 100) {
        ctx.fillRect(i, canvas.height - 50, 50, 5);
    }
}

function drawPlayer() {
    // Desenhar personagem virado para a direção correta
    if (player.facing === 'right') {
        ctx.drawImage(player.image, player.x, player.y, player.width, player.height);
    } else {
        // Espelhar a imagem quando virado para esquerda
        ctx.save();
        ctx.scale(-1, 1);
        ctx.drawImage(player.image, -player.x - player.width, player.y, player.width, player.height);
        ctx.restore();
    }
}

function drawVillain() {
    ctx.drawImage(villain.image, villain.x, villain.y, villain.width, villain.height);
}

function drawObstacles() {
    ctx.fillStyle = '#00ff40';
    for (let obstacle of obstacles) {
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    }
}

function gameLoop() {
    if (!gameRunning) return;
    
    // Limpar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Atualizar
    updatePlayer();
    updateVillain();
    updateObstacles();
    
    // Verificar colisões
    if (checkCollisions()) {
        loseLife();
        // Remover obstáculo que causou a colisão
        obstacles.shift();
    }
    
    // Desenhar
    drawBackground();
    drawObstacles();
    drawPlayer();
    drawVillain();
    
    requestAnimationFrame(gameLoop);
}

// Controles de teclado
document.addEventListener('keydown', function(event) {
    if (!gameRunning) return;
    
    switch(event.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
            keys.left = true;
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            keys.right = true;
            break;
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (!player.jumping && !player.ducking) {
                player.jumping = true;
                player.velocityY = jumpStrength;
                keys.up = true;
            }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (!player.jumping) {
                player.ducking = true;
                player.height = player.duckHeight;
                player.y = canvas.height - 140;
                keys.down = true;
            }
            break;
    }
});

document.addEventListener('keyup', function(event) {
    if (!gameRunning) return;
    
    switch(event.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
            keys.left = false;
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            keys.right = false;
            break;
        case 'ArrowUp':
        case 'w':
        case 'W':
            keys.up = false;
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            player.ducking = false;
            player.height = player.normalHeight;
            player.y = canvas.height - 200;
            keys.down = false;
            break;
    }
});

// Controles para dispositivos móveis
function setupMobileControls() {
    const leftBtn = document.getElementById('leftBtn');
    const rightBtn = document.getElementById('rightBtn');
    const upBtn = document.getElementById('upBtn');
    const downBtn = document.getElementById('downBtn');
    
    // Eventos de toque para movimento esquerdo
    leftBtn.addEventListener('touchstart', () => keys.left = true);
    leftBtn.addEventListener('touchend', () => keys.left = false);
    
    // Eventos de toque para movimento direito
    rightBtn.addEventListener('touchstart', () => keys.right = true);
    rightBtn.addEventListener('touchend', () => keys.right = false);
    
    // Eventos de toque para pular
    upBtn.addEventListener('touchstart', () => {
        if (!player.jumping && !player.ducking) {
            player.jumping = true;
            player.velocityY = jumpStrength;
        }
    });
    
    // Eventos de toque para abaixar
    downBtn.addEventListener('touchstart', () => {
        if (!player.jumping) {
            player.ducking = true;
            player.height = player.duckHeight;
            player.y = canvas.height - 140;
        }
    });
    
    downBtn.addEventListener('touchend', () => {
        player.ducking = false;
        player.height = player.normalHeight;
        player.y = canvas.height - 200;
    });
}

// Inicializar
scoreElement.textContent = `Pontuação: ${score}`;
livesElement.textContent = `Vidas: ${lives}`;

// Adicionar controles móveis ao HTML se necessário
document.addEventListener('DOMContentLoaded', function() {
    const mobileControlsHTML = `
        <div id="mobileControls">
            <div class="control-group">
                <div class="mobile-btn" id="leftBtn">←</div>
                <div class="mobile-btn" id="rightBtn">→</div>
            </div>
            <div class="control-group">
                <div class="mobile-btn" id="upBtn">↑</div>
                <div class="mobile-btn" id="downBtn">↓</div>
            </div>
        </div>
    `;
    document.getElementById('gameContainer').insertAdjacentHTML('beforeend', mobileControlsHTML);
    setupMobileControls();
});