// 🩷 Hello Kitty Skate - Jogo principal

const game = document.getElementById('game');
const helloKitty = document.getElementById('helloKitty');
const scoreEl = document.getElementById('score');

let score = 0;

// Controle de física do pulo
let y = 80; // altura inicial
let vy = 0;
const gravidade = 0.8;
let pulando = false;
let jogoAtivo = true;

helloKitty.style.bottom = y + 'px';

// Obstáculos
let obstaculos = [];
let criarInterval = null;

// Inicia o jogo
function startGame() {
  score = 0;
  scoreEl.textContent = score;
  jogoAtivo = true;
  obstaculos.forEach(o => o.el.remove());
  obstaculos = [];

  // 🔹 Obstáculos mais espaçados (a cada 2.5 segundos)
  if (criarInterval) clearInterval(criarInterval);
  criarInterval = setInterval(criarObstaculo, 2500);

  // inicia o loop de atualização
  lastTime = performance.now();
  requestAnimationFrame(loop);
}

// Função de pular
function pular() {
  if (!jogoAtivo) return;
  if (pulando && y > 82) return; // evita pulo duplo
  pulando = true;
  vy = 14; // força do pulo
}

// Criação de obstáculos
function criarObstaculo() {
  const el = document.createElement('div');
  el.className = 'obstaculo';
  game.appendChild(el);

  const startX = game.clientWidth + 20;
  const obst = {
    el,
    x: startX,
    width: parseInt(getComputedStyle(el).width) || 60,
    // 🔹 Obstáculos mais lentos
    speed: 2.5 + Math.random() * 1.5
  };

  el.style.left = obst.x + 'px';
  obstaculos.push(obst);
}

// Loop principal (animação)
let lastTime = 0;
function loop(t) {
  if (!jogoAtivo) return;
  const deltaMs = t - lastTime;
  const delta = Math.max(0.016, deltaMs / 1000);
  lastTime = t;

  // física do pulo
  if (pulando || y > 80) {
    y += vy;
    vy -= gravidade;
    if (y <= 80) {
      y = 80;
      vy = 0;
      pulando = false;
    }
    helloKitty.style.bottom = y + 'px';
  }

  // mover e verificar obstáculos
  for (let i = obstaculos.length - 1; i >= 0; i--) {
    const o = obstaculos[i];
    o.x -= o.speed * (60 * delta);
    o.el.style.left = o.x + 'px';

    // saiu da tela (ganha ponto)
    if (o.x + o.width < 0) {
      o.el.remove();
      obstaculos.splice(i, 1);
      score += 1;
      scoreEl.textContent = score;
      continue;
    }

    // colisão simples
    const kittyRect = helloKitty.getBoundingClientRect();
    const obstRect = o.el.getBoundingClientRect();
    const margin = 8;

    if (
      kittyRect.right - margin > obstRect.left &&
      kittyRect.left + margin < obstRect.right &&
      kittyRect.bottom - margin > obstRect.top &&
      kittyRect.top + margin < obstRect.bottom
    ) {
      fimDeJogo();
      return;
    }
  }

  requestAnimationFrame(loop);
}

// 🔹 Quando der game over
function fimDeJogo() {
  jogoAtivo = false;
  if (criarInterval) clearInterval(criarInterval);

  // redireciona pro game over com pontuação
  const url = 'gameover.html?score=' + encodeURIComponent(score);
  window.location.href = url;
}

// teclas de controle
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp') {
    e.preventDefault();
    pular();
  }
});

// inicia ao carregar a página
window.addEventListener('load', () => {
  startGame();
});
