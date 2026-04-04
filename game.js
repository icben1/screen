const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const ballsLeftEl = document.getElementById('ballsLeft');
const statusEl = document.getElementById('status');
const resetRoundBtn = document.getElementById('resetRound');
const restoreDefaultBtn = document.getElementById('restoreDefault');
const pinImageInput = document.getElementById('pinImageInput');

const laneTop = canvas.height * 0.42;
const gravity = 0.22;
const friction = 0.99;
const ballStart = { x: 120, y: canvas.height - 70 };

const state = {
  pins: [],
  ball: { ...ballStart, r: 18, vx: 0, vy: 0, moving: false },
  score: 0,
  ballsLeft: 5,
  dragging: false,
  dragPoint: null,
};

const defaultPinImg = new Image();
defaultPinImg.src =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 180'>
  <path d='M35 8h30l10 23-8 18 10 21-10 28 8 25-15 49H40l-15-49 8-25-10-28 10-21-8-18 10-23z' fill='white' stroke='%23cccccc' stroke-width='4'/>
  <rect x='30' y='36' width='40' height='16' rx='8' fill='%23d42f2f'/>
  <ellipse cx='50' cy='172' rx='20' ry='4' fill='rgba(0,0,0,0.22)'/>
</svg>
`);

let currentPinImg = defaultPinImg;

function createPins() {
  const pins = [];
  const startX = canvas.width - 180;
  const startY = laneTop + 65;
  const spacingX = 34;
  const spacingY = 46;

  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col <= row; col += 1) {
      pins.push({
        x: startX + row * spacingX,
        y: startY + (col - row / 2) * spacingY,
        w: 30,
        h: 54,
        alive: true,
      });
    }
  }

  return pins;
}

function resetRound(full = false) {
  state.pins = createPins();
  state.ball = { ...ballStart, r: 18, vx: 0, vy: 0, moving: false };

  if (full) {
    state.score = 0;
    state.ballsLeft = 5;
  }

  updateHud('Knock down all the pins!');
}

function updateHud(msg) {
  scoreEl.textContent = String(state.score);
  ballsLeftEl.textContent = String(state.ballsLeft);
  statusEl.textContent = msg;
}

function drawLane() {
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(0, laneTop, canvas.width, 6);

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ballStart.x - 40, laneTop + 10);
  ctx.lineTo(canvas.width - 30, laneTop + 10);
  ctx.moveTo(ballStart.x - 40, canvas.height - 10);
  ctx.lineTo(canvas.width - 30, canvas.height - 10);
  ctx.stroke();
}

function drawPins() {
  state.pins.forEach((pin) => {
    if (!pin.alive) return;

    ctx.drawImage(currentPinImg, pin.x - pin.w / 2, pin.y - pin.h, pin.w, pin.h);
  });
}

function drawBall() {
  const ball = state.ball;
  const grad = ctx.createRadialGradient(ball.x - 5, ball.y - 5, 2, ball.x, ball.y, ball.r);
  grad.addColorStop(0, '#cde6ff');
  grad.addColorStop(1, '#2f4d73');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  ctx.fill();
}

function drawLauncher() {
  if (!state.dragging || !state.dragPoint) return;

  ctx.strokeStyle = '#68d5ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(state.ball.x, state.ball.y);
  ctx.lineTo(state.dragPoint.x, state.dragPoint.y);
  ctx.stroke();
}

function detectCollisions() {
  const ball = state.ball;

  state.pins.forEach((pin) => {
    if (!pin.alive) return;

    const nearestX = Math.max(pin.x - pin.w / 2, Math.min(ball.x, pin.x + pin.w / 2));
    const nearestY = Math.max(pin.y - pin.h, Math.min(ball.y, pin.y));
    const dx = ball.x - nearestX;
    const dy = ball.y - nearestY;

    if (dx * dx + dy * dy <= ball.r * ball.r) {
      pin.alive = false;
      state.score += 10;
      ball.vx *= 0.84;
      ball.vy *= 0.84;
    }
  });
}

function evaluateTurn() {
  const remainingPins = state.pins.filter((pin) => pin.alive).length;
  if (remainingPins === 0) {
    updateHud('Strike! New rack loaded.');
    state.pins = createPins();
    state.ball = { ...ballStart, r: 18, vx: 0, vy: 0, moving: false };
    state.ballsLeft = Math.min(5, state.ballsLeft + 1);
    return;
  }

  if (state.ballsLeft <= 0) {
    updateHud('Game over! Press reset round to play again.');
    return;
  }

  updateHud(`${remainingPins} pins left. Aim your next throw.`);
}

function update() {
  const ball = state.ball;

  if (ball.moving) {
    ball.vy += gravity;
    ball.x += ball.vx;
    ball.y += ball.vy;
    ball.vx *= friction;
    ball.vy *= friction;

    if (ball.y + ball.r > canvas.height - 10) {
      ball.y = canvas.height - 10 - ball.r;
      ball.vy *= -0.58;
      ball.vx *= 0.92;
    }

    if (ball.y - ball.r < laneTop + 12) {
      ball.y = laneTop + 12 + ball.r;
      ball.vy *= -0.5;
    }

    if (ball.x + ball.r > canvas.width - 20 || ball.x - ball.r < 20) {
      ball.vx *= -0.65;
      ball.x = Math.min(canvas.width - 20 - ball.r, Math.max(20 + ball.r, ball.x));
    }

    detectCollisions();

    const isStopped = Math.abs(ball.vx) < 0.2 && Math.abs(ball.vy) < 0.2;
    const outOfZone = ball.x > canvas.width - 10 || ball.y > canvas.height + 30;

    if (isStopped || outOfZone) {
      ball.moving = false;
      ball.x = ballStart.x;
      ball.y = ballStart.y;
      ball.vx = 0;
      ball.vy = 0;
      evaluateTurn();
    }
  }
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawLane();
  drawPins();
  drawBall();
  drawLauncher();
}

function frame() {
  update();
  render();
  requestAnimationFrame(frame);
}

function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  if (state.ball.moving || state.ballsLeft <= 0) return;

  const point = getCanvasPoint(event);
  const dx = point.x - state.ball.x;
  const dy = point.y - state.ball.y;
  if (dx * dx + dy * dy <= 40 * 40) {
    state.dragging = true;
    state.dragPoint = point;
    canvas.setPointerCapture(event.pointerId);
  }
});

canvas.addEventListener('pointermove', (event) => {
  if (!state.dragging) return;
  state.dragPoint = getCanvasPoint(event);
});

canvas.addEventListener('pointerup', () => {
  if (!state.dragging) return;

  const ball = state.ball;
  const pullX = ball.x - state.dragPoint.x;
  const pullY = ball.y - state.dragPoint.y;
  const power = Math.min(95, Math.hypot(pullX, pullY));

  if (power > 4) {
    ball.vx = (pullX / 22) * (power / 30);
    ball.vy = (pullY / 22) * (power / 30);
    ball.moving = true;
    state.ballsLeft -= 1;
    updateHud('Ball is rolling...');
  }

  state.dragging = false;
  state.dragPoint = null;
});

resetRoundBtn.addEventListener('click', () => resetRound(true));

restoreDefaultBtn.addEventListener('click', () => {
  currentPinImg = defaultPinImg;
  updateHud('Default pin image restored.');
});

pinImageInput.addEventListener('change', (event) => {
  const [file] = event.target.files;
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    const uploaded = new Image();
    uploaded.onload = () => {
      currentPinImg = uploaded;
      updateHud(`Custom pin image set: ${file.name}`);
    };
    uploaded.src = reader.result;
  };
  reader.readAsDataURL(file);
});

defaultPinImg.onload = () => {
  resetRound(true);
  frame();
};
