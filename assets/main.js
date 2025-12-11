// THREE, Hands, Camera беремо з window (глобальні скрипти в index.html)
import * as THREE from "https://unpkg.com/three@0.170.0/build/three.module.js";

const Hands = window.Hands;
const MediaPipeCamera = window.Camera;

/* ---------- THREE.JS БАЗА ---------- */

const threeCanvas = document.getElementById("three-canvas");

const renderer = new THREE.WebGLRenderer({
  canvas: threeCanvas,
  antialias: true,
  alpha: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x050608, 0.08);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 0, 8);

const particleRoot = new THREE.Group();
scene.add(particleRoot);

function createParticleTexture() {
  const canvas = document.createElement("canvas");
  const size = 128;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.9)");
  g.addColorStop(0.5, "rgba(255,255,255,0.4)");
  g.addColorStop(1, "rgba(255,255,255,0)");

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

const particleCount = 30000;
const particleGeometry = new THREE.BufferGeometry();
const particlePositions = new Float32Array(particleCount * 3);
const targetPositions = new Float32Array(particleCount * 3);
const shapeTargets = {};

const particleTexture = createParticleTexture();
let particleColor = new THREE.Color("#ffcc88");

const particleMaterial = new THREE.PointsMaterial({
  size: 0.04,
  map: particleTexture,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  color: particleColor,
});

const particlePoints = new THREE.Points(particleGeometry, particleMaterial);
particleRoot.add(particlePoints);

/* ---------- ФІГУРИ ---------- */

function fillArrayWithShape(shapeName, array) {
  const random = Math.random;

  for (let i = 0; i < particleCount; i += 1) {
    let x;
    let y;
    let z;
    const r = random();

    switch (shapeName) {
      case "heart": {
        const t = random() * Math.PI * 2;
        const radius = 0.9 + random() * 0.1;
        const scale = 0.06;
        const cosT = Math.cos(t);
        const sinT = Math.sin(t);

        const heartX = 16 * Math.pow(sinT, 3) * scale * radius;
        const heartY =
          (13 * cosT -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)) *
          scale *
          radius;

        x = heartX;
        y = heartY;
        z = (random() - 0.5) * 0.6;
        break;
      }
      case "flower": {
        const t = random() * Math.PI * 2;
        const petals = 6;
        const radius = 1.2 * Math.cos(petals * t) + 1.4;
        const dist = radius * 0.4 + random() * 0.15;
        x = Math.cos(t) * dist;
        y = Math.sin(t) * dist;
        z = (random() - 0.5) * 0.7;
        break;
      }
      case "saturn": {
        if (r < 0.45) {
          const sphereRadius = 0.7;
          const theta = random() * Math.PI * 2;
          const phi = Math.acos(2 * random() - 1);
          const radius = sphereRadius + (random() - 0.5) * 0.1;
          x = radius * Math.sin(phi) * Math.cos(theta);
          y = radius * Math.cos(phi);
          z = radius * Math.sin(phi) * Math.sin(theta);
        } else {
          const ringRadius = 1.3;
          const ringThickness = 0.15;
          const t = random() * Math.PI * 2;
          const offset = (random() - 0.5) * ringThickness;
          x = (ringRadius + offset * Math.cos(t * 2)) * Math.cos(t);
          z = (ringRadius + offset * Math.cos(t * 2)) * Math.sin(t);
          y = offset * 2;
        }
        break;
      }
      case "buddha": {
        if (r < 0.4) {
          const t = random() * Math.PI * 2;
          const radius = 1.2 + random() * 0.1;
          x = Math.cos(t) * radius * 0.6;
          z = Math.sin(t) * radius * 0.7;
          y = -0.6 + (random() - 0.5) * 0.2;
        } else if (r < 0.8) {
          const t = random() * Math.PI * 2;
          const radius = 0.8 + random() * 0.1;
          x = Math.cos(t) * radius * 0.45;
          z = Math.sin(t) * radius * 0.5;
          y = -0.1 + (random() - 0.5) * 0.35;
        } else {
          const t = random() * Math.PI * 2;
          const radius = 0.35 + random() * 0.05;
          x = Math.cos(t) * radius * 0.8;
          z = Math.sin(t) * radius * 0.8;
          y = 0.7 + (random() - 0.5) * 0.15;
        }
        break;
      }
      case "firework":
      default: {
        const rayCount = 18;
        const rayIndex = Math.floor(random() * rayCount);
        const rayAngle = (rayIndex / rayCount) * Math.PI * 2;
        const rayElevation = (random() - 0.5) * 0.8;
        const rayLength = 0.2 + Math.pow(random(), 0.4) * 2.4;

        const dir = new THREE.Vector3(
          Math.cos(rayAngle),
          rayElevation,
          Math.sin(rayAngle)
        ).normalize();

        const dist = random() * rayLength;
        const jitter = 0.08;

        x = dir.x * dist + (random() - 0.5) * jitter * dist;
        y = dir.y * dist + (random() - 0.5) * jitter * dist;
        z = dir.z * dist + (random() - 0.5) * jitter * dist;
        break;
      }
    }

    const index = i * 3;
    array[index] = x;
    array[index + 1] = y;
    array[index + 2] = z;
  }
}

function initializeShapes() {
  shapeTargets.heart = new Float32Array(particleCount * 3);
  shapeTargets.flower = new Float32Array(particleCount * 3);
  shapeTargets.saturn = new Float32Array(particleCount * 3);
  shapeTargets.buddha = new Float32Array(particleCount * 3);
  shapeTargets.firework = new Float32Array(particleCount * 3);

  fillArrayWithShape("heart", shapeTargets.heart);
  fillArrayWithShape("flower", shapeTargets.flower);
  fillArrayWithShape("saturn", shapeTargets.saturn);
  fillArrayWithShape("buddha", shapeTargets.buddha);
  fillArrayWithShape("firework", shapeTargets.firework);

  particlePositions.set(shapeTargets.heart);
  targetPositions.set(shapeTargets.heart);

  particleGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(particlePositions, 3)
  );
}

initializeShapes();

function setTargetShape(shapeName) {
  if (!shapeTargets[shapeName]) return;
  targetPositions.set(shapeTargets[shapeName]);
}

/* ---------- МИША ---------- */

let isPointerDragging = false;
let prevX = 0;
let prevY = 0;
let dragRotX = 0;
let dragRotY = 0;

threeCanvas.addEventListener("pointerdown", (e) => {
  isPointerDragging = true;
  prevX = e.clientX;
  prevY = e.clientY;
});

window.addEventListener("pointermove", (e) => {
  if (!isPointerDragging) return;
  const dx = e.clientX - prevX;
  const dy = e.clientY - prevY;
  prevX = e.clientX;
  prevY = e.clientY;
  const s = 0.005;
  dragRotY += dx * s;
  dragRotX += dy * s;
});

window.addEventListener("pointerup", () => {
  isPointerDragging = false;
});
window.addEventListener("pointercancel", () => {
  isPointerDragging = false;
});

/* ---------- MEDIAPIPE ---------- */

const webcamVideoElement = document.getElementById("webcam");
const debugCanvas = document.getElementById("debug-canvas");
const debugContext = debugCanvas.getContext("2d");
const toggleHandsCheckbox = document.getElementById("toggle-hands");
const scaleValueElement = document.getElementById("scale-value");

debugCanvas.width = 320;
debugCanvas.height = 180;

let handControlledScale = 1.0;
let handRotX = 0;
let handRotY = 0;

let isHandsInitialized = false;
let handsInstance = null;
let mediaPipeCameraInstance = null;

async function setupHands() {
  if (isHandsInitialized) return;
  if (!Hands || !MediaPipeCamera) {
    console.error("MediaPipe Globals not found");
    return;
  }

  handsInstance = new Hands({
    locateFile: (file) =>
      `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
  });

  handsInstance.setOptions({
    maxNumHands: 1,
    minDetectionConfidence: 0.6,
    minTrackingConfidence: 0.6,
    modelComplexity: 1,
  });

  handsInstance.onResults(handleHandResults);

  mediaPipeCameraInstance = new MediaPipeCamera(webcamVideoElement, {
    onFrame: async () => {
      await handsInstance.send({ image: webcamVideoElement });
    },
    width: 640,
    height: 360,
  });

  try {
    await mediaPipeCameraInstance.start();
    isHandsInitialized = true;
  } catch (e) {
    console.error("Camera error", e);
  }
}

function stopHands() {
  if (mediaPipeCameraInstance) {
    mediaPipeCameraInstance.stop();
  }
  isHandsInitialized = false;
}

function handleHandResults(results) {
  debugContext.save();
  debugContext.clearRect(0, 0, debugCanvas.width, debugCanvas.height);

  if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
    debugContext.restore();
    return;
  }

  const landmarks = results.multiHandLandmarks[0];

  debugContext.drawImage(
    results.image,
    0,
    0,
    debugCanvas.width,
    debugCanvas.height
  );

  debugContext.fillStyle = "#00ffcc";
  landmarks.forEach((lm) => {
    const x = lm.x * debugCanvas.width;
    const y = lm.y * debugCanvas.height;
    debugContext.beginPath();
    debugContext.arc(x, y, 3, 0, Math.PI * 2);
    debugContext.fill();
  });

  debugContext.restore();

  const thumbTip = landmarks[4];
  const indexTip = landmarks[8];

  const pinchDistance = Math.sqrt(
    Math.pow(thumbTip.x - indexTip.x, 2) +
      Math.pow(thumbTip.y - indexTip.y, 2) +
      Math.pow(thumbTip.z - indexTip.z, 2)
  );

  const desiredScale = THREE.MathUtils.clamp(
    (0.18 - pinchDistance) * 6.0 + 1.0,
    0.5,
    2.5
  );

  handControlledScale = handControlledScale * 0.9 + desiredScale * 0.1;
  scaleValueElement.textContent = handControlledScale.toFixed(2);

  let sumX = 0;
  let sumY = 0;
  landmarks.forEach((lm) => {
    sumX += lm.x;
    sumY += lm.y;
  });

  const cx = sumX / landmarks.length - 0.5;
  const cy = sumY / landmarks.length - 0.5;

  const sens = 2.8;
  handRotY = -cx * sens;
  handRotX = cy * sens;
}

/* ---------- UI ---------- */

const shapeSelectElement = document.getElementById("shape-select");
const colorInputElement = document.getElementById("color-input");

shapeSelectElement.addEventListener("change", (e) => {
  setTargetShape(e.target.value);
});

colorInputElement.addEventListener("input", (e) => {
  particleColor = new THREE.Color(e.target.value);
  particleMaterial.color = particleColor;
});

toggleHandsCheckbox.addEventListener("change", (e) => {
  if (e.target.checked) {
    setupHands();
  } else {
    stopHands();
  }
});

setupHands();

/* ---------- АНІМАЦІЯ ---------- */

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = clock.getDelta();
  const t = clock.elapsedTime;

  const flicker = 0.2 + Math.sin(t * 5.0) * 0.05 + Math.random() * 0.03;
  particleMaterial.size = 0.045 + flicker * 0.02;

  const morphFactor = 0.1;
  for (let i = 0; i < particleCount * 3; i += 1) {
    const c = particlePositions[i];
    const tg = targetPositions[i];
    particlePositions[i] = c + (tg - c) * morphFactor;
  }
  particleGeometry.attributes.position.needsUpdate = true;

  particleRoot.rotation.y += 0.05 * dt;
  particleRoot.rotation.y += dragRotY;
  particleRoot.rotation.x += dragRotX;

  if (toggleHandsCheckbox.checked && isHandsInitialized) {
    particleRoot.rotation.x = particleRoot.rotation.x * 0.7 + handRotX * 0.3;
    particleRoot.rotation.y = particleRoot.rotation.y * 0.7 + handRotY * 0.3;
    particleRoot.scale.set(
      handControlledScale,
      handControlledScale,
      handControlledScale
    );
  }

  dragRotX *= 0.85;
  dragRotY *= 0.85;

  renderer.render(scene, camera);
}

animate();

/* ---------- RESIZE ---------- */

window.addEventListener("resize", () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
});
