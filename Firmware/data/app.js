const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

let ws;

const tempX = [25, 50, 70, 85, 100];
const currX = [0, 50, 80, 100, 120];

let tempY = [1, 1, 0.8, 0.5, 0];
let currY = [1, 1, 0.7, 0.3, 0];

let state = {
  thrInVolts: 0,
  thrOutVolts: 0,
  temp: 0,
  current: 0,
  limit: 1,
  override: false,
  overrideRaw: 0
};

const graph = {
  steps: 24,
  margin: 34,
  maxTemp: 100,
  minTemp: 25,
  maxCurrent: 120,
  maxLimit: 1
};

function resizeCanvas() {
  canvas.width = Math.floor(canvas.clientWidth || window.innerWidth);
  canvas.height = Math.floor(canvas.clientHeight || window.innerHeight * 0.5);
  drawSurface();
}

window.addEventListener("resize", resizeCanvas);

function project(x, y, z) {
  const scale = Math.min(canvas.width, canvas.height) * 0.36;
  const px = (x - y) * scale + canvas.width / 2;
  const py = (x + y) * scale * 0.52 - z * scale + canvas.height * 0.74;
  return [px, py];
}

function interpWithKeys(x, xs, ys) {
  if (x <= xs[0]) return ys[0];
  if (x >= xs[xs.length - 1]) return ys[ys.length - 1];

  for (let i = 0; i < xs.length - 1; i++) {
    if (x >= xs[i] && x <= xs[i + 1]) {
      const k = (x - xs[i]) / (xs[i + 1] - xs[i]);
      return ys[i] + k * (ys[i + 1] - ys[i]);
    }
  }

  return 1;
}

function sampleMap(t, c) {
  const lt = interpWithKeys(t, tempX, tempY);
  const lc = interpWithKeys(c, currX, currY);
  return Math.max(0, Math.min(1, lt * lc));
}

function line3d(a, b, strokeStyle = "rgba(255,255,255,0.35)", width = 1) {
  const p1 = project(a[0], a[1], a[2]);
  const p2 = project(b[0], b[1], b[2]);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(p1[0], p1[1]);
  ctx.lineTo(p2[0], p2[1]);
  ctx.stroke();
}

function label3d(text, xyz, dx = 0, dy = 0, align = "center") {
  const p = project(xyz[0], xyz[1], xyz[2]);
  ctx.fillStyle = "rgba(238,238,238,0.9)";
  ctx.font = "12px sans-serif";
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(text, p[0] + dx, p[1] + dy);
}

function drawBaseGrid() {
  const grid = "rgba(255,255,255,0.16)";
  const major = "rgba(255,255,255,0.34)";
  const axis = "rgba(255,255,255,0.75)";

  // Base grid on z=0.
  for (let i = 0; i <= 4; i++) {
    const x = i / 4;
    const y = i / 4;
    line3d([x, 0, 0], [x, 1, 0], i === 0 || i === 4 ? major : grid);
    line3d([0, y, 0], [1, y, 0], i === 0 || i === 4 ? major : grid);
  }

  // Vertical limit grid at the back edges.
  for (let k = 0.25; k <= 1.001; k += 0.25) {
    line3d([0, 1, k], [1, 1, k], grid);
    line3d([1, 0, k], [1, 1, k], grid);
  }

  // Main axes.
  line3d([0, 0, 0], [1.06, 0, 0], axis, 2);
  line3d([0, 0, 0], [0, 1.06, 0], axis, 2);
  line3d([0, 0, 0], [0, 0, 1.08], axis, 2);

  // Tick labels.
  tempX.forEach((v) => {
    const x = (v - graph.minTemp) / (graph.maxTemp - graph.minTemp);
    line3d([x, 0, 0], [x, -0.025, 0], axis);
    label3d(String(v), [x, -0.06, 0], 0, 6);
  });

  currX.forEach((v) => {
    const y = v / graph.maxCurrent;
    line3d([0, y, 0], [-0.025, y, 0], axis);
    label3d(String(v), [-0.075, y, 0], 0, 2, "right");
  });

  [0, 0.25, 0.5, 0.75, 1].forEach((v) => {
    line3d([0, 0, v], [-0.025, 0, v], axis);
    label3d(v.toFixed(2), [-0.055, 0, v], -4, 0, "right");
  });

  label3d("Temp °C", [0.55, -0.18, 0], 0, 12);
  label3d("Current A", [-0.18, 0.58, 0], 0, 0, "right");
  label3d("Limit", [0, -0.12, 1.12], 0, 0, "right");
}

function fillQuad(points, fillStyle, strokeStyle) {
  const p = points.map((q) => project(q[0], q[1], q[2]));
  ctx.fillStyle = fillStyle;
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(p[0][0], p[0][1]);
  ctx.lineTo(p[1][0], p[1][1]);
  ctx.lineTo(p[2][0], p[2][1]);
  ctx.lineTo(p[3][0], p[3][1]);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawSurface() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#0f0f0f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawBaseGrid();

  const steps = graph.steps;

  // Draw rear-to-front so the surface overlaps cleanly.
  for (let i = steps - 1; i >= 0; i--) {
    for (let j = steps - 1; j >= 0; j--) {
      const x1 = i / steps;
      const y1 = j / steps;
      const x2 = (i + 1) / steps;
      const y2 = (j + 1) / steps;

      const t1 = graph.minTemp + x1 * (graph.maxTemp - graph.minTemp);
      const t2 = graph.minTemp + x2 * (graph.maxTemp - graph.minTemp);
      const c1 = y1 * graph.maxCurrent;
      const c2 = y2 * graph.maxCurrent;

      const z11 = sampleMap(t1, c1);
      const z21 = sampleMap(t2, c1);
      const z22 = sampleMap(t2, c2);
      const z12 = sampleMap(t1, c2);
      const z = (z11 + z21 + z22 + z12) / 4;

      const red = Math.round((1 - z) * 235);
      const green = Math.round(z * 220);
      const blue = Math.round(80 + z * 100);

      fillQuad(
        [[x1, y1, z11], [x2, y1, z21], [x2, y2, z22], [x1, y2, z12]],
        `rgba(${red},${green},${blue},0.72)`,
        "rgba(255,255,255,0.16)"
      );
    }
  }

  drawCrosshair();
  drawMarker();
}

function drawCrosshair() {
  const x = Math.max(0, Math.min(1, (state.temp - graph.minTemp) / (graph.maxTemp - graph.minTemp)));
  const y = Math.max(0, Math.min(1, state.current / graph.maxCurrent));
  const z = Math.max(0, Math.min(1, state.limit));

  line3d([x, y, 0], [x, y, z], "rgba(255,255,255,0.75)", 1.5);
  line3d([x, 0, 0], [x, y, 0], "rgba(255,255,255,0.45)");
  line3d([0, y, 0], [x, y, 0], "rgba(255,255,255,0.45)");
}

function drawMarker() {
  const x = Math.max(0, Math.min(1, (state.temp - graph.minTemp) / (graph.maxTemp - graph.minTemp)));
  const y = Math.max(0, Math.min(1, state.current / graph.maxCurrent));
  const z = Math.max(0, Math.min(1, state.limit));

  const p = project(x, y, z);

  ctx.fillStyle = state.override ? "orange" : state.limit < 0.98 ? "red" : "lime";
  ctx.strokeStyle = "rgba(0,0,0,0.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(p[0], p[1], 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function makeSliders() {
  makeSliderGroup("tempSliders", tempX, tempY, "temp", "°C");
  makeSliderGroup("currSliders", currX, currY, "curr", "A");
}

function makeSliderGroup(containerId, xVals, yVals, prefix, unit) {
  const el = document.getElementById(containerId);
  el.innerHTML = "";

  for (let i = 0; i < xVals.length; i++) {
    const row = document.createElement("div");
    row.className = "row";

    row.innerHTML = `
      <label id="${prefix}Label${i}">${xVals[i]}${unit} → ${yVals[i].toFixed(2)}</label>
      <input id="${prefix}${i}" type="range" min="0" max="1" step="0.01" value="${yVals[i]}">
    `;

    el.appendChild(row);

    document.getElementById(prefix + i).addEventListener("input", (e) => {
      yVals[i] = parseFloat(e.target.value);

      document.getElementById(prefix + "Label" + i).innerText =
        `${xVals[i]}${unit} → ${yVals[i].toFixed(2)}`;

      drawSurface();
      sendMaps();
    });
  }
}

function updateSliderValues() {
  for (let i = 0; i < 5; i++) {
    const ts = document.getElementById("temp" + i);
    const cs = document.getElementById("curr" + i);

    if (ts && document.activeElement !== ts) {
      ts.value = tempY[i];
      document.getElementById("tempLabel" + i).innerText =
        `${tempX[i]}°C → ${tempY[i].toFixed(2)}`;
    }

    if (cs && document.activeElement !== cs) {
      cs.value = currY[i];
      document.getElementById("currLabel" + i).innerText =
        `${currX[i]}A → ${currY[i].toFixed(2)}`;
    }
  }
}

function sendMaps() {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;

  ws.send(JSON.stringify({
    type: "map",
    tempY,
    currY
  }));
}

function saveMaps() {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;

  ws.send(JSON.stringify({
    type: "save"
  }));
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.innerText = value;
}

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function connectWs() {
  ws = new WebSocket("ws://" + location.host + "/ws");

  ws.onmessage = (e) => {
    const d = JSON.parse(e.data);

    state.thrInVolts = num(d.thr_in ?? d.thrInVolts, state.thrInVolts);
    state.thrOutVolts = num(d.thr_out ?? d.thrOutVolts, state.thrOutVolts);
    state.temp = num(d.temp, state.temp);
    state.current = num(d.current, state.current);
    state.limit = num(d.limit, state.limit);
    state.override = !!(d.override_active ?? d.override ?? state.override);
    state.overrideRaw = num(d.override_raw ?? d.overrideRaw, state.overrideRaw);

    if (Array.isArray(d.tempY)) {
      for (let i = 0; i < Math.min(tempY.length, d.tempY.length); i++) tempY[i] = num(d.tempY[i], tempY[i]);
    }

    if (Array.isArray(d.currY)) {
      for (let i = 0; i < Math.min(currY.length, d.currY.length); i++) currY[i] = num(d.currY[i], currY[i]);
    }

    setText("vin", state.thrInVolts.toFixed(2) + " V");
    setText("vout", state.thrOutVolts.toFixed(2) + " V");
    setText("t", state.temp.toFixed(1) + " °C");
    setText("i", state.current.toFixed(1) + " A");
    setText("l", state.limit.toFixed(2));
    setText("o", state.override ? "ON" : "OFF");
    setText("oraw", String(state.overrideRaw));

    updateSliderValues();
    drawSurface();
  };

  ws.onclose = () => setTimeout(connectWs, 1000);
}

makeSliders();
resizeCanvas();
connectWs();
drawSurface();
