const gameCanvas = document.getElementById('game');
const gameCtx = gameCanvas.getContext('2d');
const angleDial = document.getElementById('angleDial');
const angleCtx = angleDial.getContext('2d');
const speedBar = document.getElementById('speedBar');
const speedCtx = speedBar.getContext('2d');
const statusEl = document.getElementById('status');

const LANE = {
  left: 170,
  right: 730,
  top: 40,
  bottom: 510,
};

const state = {
  frame: 1,
  ballStartX: (LANE.left + LANE.right) / 2,
  ballY: LANE.bottom - 15,
  angle: -Math.PI / 2,
  speed: 7,
  ball: null,
  pins: [],
  fallen: 0,
  finishedThrow: true,
  faceImg: null,
};

function pinTriangle() {
  const spacing = 38;
  const rowY = LANE.top + 45;
  const center = (LANE.left + LANE.right) / 2;
  const pins = [];
  for (let row = 0; row < 4; row++) {
    const count = row + 1;
    const y = rowY + row * spacing;
    const startX = center - ((count - 1) * spacing) / 2;
    for (let i = 0; i < count; i++) {
      pins.push({
        x: startX + i * spacing,
        y,
        r: 14,
        down: false,
      });
    }
  }
  return pins;
}

function resetFrame() {
  state.pins = pinTriangle();
  state.ball = null;
  state.ballY = LANE.bottom - 15;
  state.finishedThrow = true;
  drawAll();
  setStatus(`Frame ${state.frame}/10. Click lane, angle, speed, then roll.`);
}

function setStatus(msg) {
  statusEl.textContent = `${msg}\nCurrent: start X=${Math.round(state.ballStartX)}, angle=${Math.round((state.angle * 180) / Math.PI)}°, speed=${state.speed.toFixed(1)}`;
}

function drawLane() {
  gameCtx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
  gameCtx.fillStyle = '#ba8a57';
  gameCtx.fillRect(LANE.left, LANE.top, LANE.right - LANE.left, LANE.bottom - LANE.top);
  gameCtx.strokeStyle = '#7c5a38';
  gameCtx.lineWidth = 2;
  gameCtx.strokeRect(LANE.left, LANE.top, LANE.right - LANE.left, LANE.bottom - LANE.top);
  gameCtx.setLineDash([8, 8]);
  gameCtx.strokeStyle = '#ffffff99';
  gameCtx.beginPath();
  gameCtx.moveTo((LANE.left + LANE.right) / 2, LANE.top);
  gameCtx.lineTo((LANE.left + LANE.right) / 2, LANE.bottom);
  gameCtx.stroke();
  gameCtx.setLineDash([]);
}

function drawPin(pin) {
  if (pin.down) return;
  gameCtx.save();
  gameCtx.beginPath();
  gameCtx.arc(pin.x, pin.y, pin.r, 0, Math.PI * 2);
  gameCtx.closePath();
  gameCtx.clip();

  if (state.faceImg) {
    gameCtx.drawImage(state.faceImg, pin.x - pin.r, pin.y - pin.r, pin.r * 2, pin.r * 2);
  } else {
    gameCtx.fillStyle = '#f8fafc';
    gameCtx.fillRect(pin.x - pin.r, pin.y - pin.r, pin.r * 2, pin.r * 2);
    gameCtx.fillStyle = '#ef4444';
    gameCtx.font = '14px sans-serif';
    gameCtx.textAlign = 'center';
    gameCtx.fillText('🙂', pin.x, pin.y + 4);
  }
  gameCtx.restore();

  gameCtx.strokeStyle = '#1f2937';
  gameCtx.lineWidth = 1.5;
  gameCtx.beginPath();
  gameCtx.arc(pin.x, pin.y, pin.r, 0, Math.PI * 2);
  gameCtx.stroke();
}

function drawBall() {
  const x = state.ball ? state.ball.x : state.ballStartX;
  const y = state.ball ? state.ball.y : state.ballY;
  gameCtx.fillStyle = '#1d4ed8';
  gameCtx.beginPath();
  gameCtx.arc(x, y, 12, 0, Math.PI * 2);
  gameCtx.fill();

  if (!state.ball) {
    gameCtx.strokeStyle = '#111827';
    gameCtx.beginPath();
    gameCtx.moveTo(x, y);
    gameCtx.lineTo(x + Math.cos(state.angle) * 40, y + Math.sin(state.angle) * 40);
    gameCtx.stroke();
  }
}

function drawAngleDial() {
  angleCtx.clearRect(0, 0, angleDial.width, angleDial.height);
  const cx = angleDial.width / 2;
  const cy = angleDial.height / 2;
  const r = 70;
  angleCtx.fillStyle = '#fff';
  angleCtx.fillRect(0, 0, angleDial.width, angleDial.height);
  angleCtx.strokeStyle = '#6b7280';
  angleCtx.beginPath();
  angleCtx.arc(cx, cy, r, 0, Math.PI * 2);
  angleCtx.stroke();

  angleCtx.strokeStyle = '#2563eb';
  angleCtx.lineWidth = 4;
  angleCtx.beginPath();
  angleCtx.moveTo(cx, cy);
  angleCtx.lineTo(cx + Math.cos(state.angle) * r, cy + Math.sin(state.angle) * r);
  angleCtx.stroke();

  angleCtx.fillStyle = '#111827';
  angleCtx.font = '13px sans-serif';
  angleCtx.fillText('Click to set angle', 35, 18);
}

function drawSpeedBar() {
  speedCtx.clearRect(0, 0, speedBar.width, speedBar.height);
  speedCtx.fillStyle = '#fff';
  speedCtx.fillRect(0, 0, speedBar.width, speedBar.height);
  speedCtx.strokeStyle = '#6b7280';
  speedCtx.strokeRect(10, 22, 160, 20);
  const w = ((state.speed - 3) / 9) * 160;
  speedCtx.fillStyle = '#22c55e';
  speedCtx.fillRect(10, 22, w, 20);
  speedCtx.fillStyle = '#111827';
  speedCtx.font = '13px sans-serif';
  speedCtx.fillText('Click to set speed', 30, 14);
}

function drawAll() {
  drawLane();
  state.pins.forEach(drawPin);
  drawBall();
  drawAngleDial();
  drawSpeedBar();
}

function bowl() {
  if (!state.finishedThrow) return;
  state.finishedThrow = false;
  state.ball = {
    x: state.ballStartX,
    y: state.ballY,
    vx: Math.cos(state.angle) * state.speed,
    vy: Math.sin(state.angle) * state.speed,
  };

  const step = () => {
    if (!state.ball) return;
    state.ball.x += state.ball.vx;
    state.ball.y += state.ball.vy;

    if (state.ball.x < LANE.left + 10 || state.ball.x > LANE.right - 10) {
      state.ball = null;
      endThrow();
      return;
    }
    if (state.ball.y < LANE.top - 20) {
      state.ball = null;
      endThrow();
      return;
    }

    for (const pin of state.pins) {
      if (pin.down) continue;
      const dx = state.ball.x - pin.x;
      const dy = state.ball.y - pin.y;
      const hit = Math.hypot(dx, dy) < pin.r + 10;
      if (hit) {
        pin.down = true;
        knockNeighbors(pin);
      }
    }

    drawAll();
    requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}

function knockNeighbors(primaryPin) {
  for (const pin of state.pins) {
    if (pin.down) continue;
    const d = Math.hypot(primaryPin.x - pin.x, primaryPin.y - pin.y);
    if (d < 32 && Math.random() > 0.35) {
      pin.down = true;
    }
  }
}

function endThrow() {
  const downNow = state.pins.filter((p) => p.down).length;
  const knockedThisThrow = downNow - state.fallen;
  state.fallen = downNow;

  state.frame += 1;
  if (state.frame > 10) {
    setStatus(`Game over! Total pins knocked: ${state.fallen}. Hit reset to play again.`);
    state.frame = 1;
    state.fallen = 0;
    resetFrame();
    return;
  }

  setStatus(`You knocked ${knockedThisThrow} this frame. Total: ${state.fallen}`);
  resetFrame();
}

gameCanvas.addEventListener('click', (e) => {
  const rect = gameCanvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * gameCanvas.width;
  state.ballStartX = Math.max(LANE.left + 15, Math.min(LANE.right - 15, x));
  drawAll();
  setStatus('Start position updated.');
});

angleDial.addEventListener('click', (e) => {
  const rect = angleDial.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * angleDial.width;
  const y = ((e.clientY - rect.top) / rect.height) * angleDial.height;
  const dx = x - angleDial.width / 2;
  const dy = y - angleDial.height / 2;
  const a = Math.atan2(dy, dx);
  // keep mostly upward directions
  const clamped = Math.min(-0.3, Math.max(-2.8, a));
  state.angle = clamped;
  drawAll();
  setStatus('Angle updated.');
});

speedBar.addEventListener('click', (e) => {
  const rect = speedBar.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * speedBar.width;
  const pct = Math.max(0, Math.min(1, (x - 10) / 160));
  state.speed = 3 + pct * 9;
  drawAll();
  setStatus('Speed updated.');
});

document.getElementById('rollBtn').addEventListener('click', bowl);
document.getElementById('resetBtn').addEventListener('click', () => {
  state.frame = 1;
  state.fallen = 0;
  resetFrame();
});

document.getElementById('faceUpload').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      state.faceImg = img;
      drawAll();
      setStatus('Face image loaded onto pins.');
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

resetFrame();
