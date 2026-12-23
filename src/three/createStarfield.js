import * as THREE from 'three';

const MIN_Z = -110;
const MAX_Z = 10;
const DEPTH_RANGE = MAX_Z - MIN_Z;
const SPREAD_XY = 65;
const SAFE_CENTER_RADIUS = 2.4;
const BASE_SPEED = 1.8;

const STAR_LAYERS = [
  { count: 1400, size: 0.16, speedMultiplier: 0.7, minBrightness: 0.25, maxBrightness: 0.75 },
  { count: 700, size: 0.26, speedMultiplier: 1.0, minBrightness: 0.45, maxBrightness: 0.95 },
  { count: 250, size: 0.38, speedMultiplier: 1.3, minBrightness: 0.7, maxBrightness: 1.0 },
];

/**
 * Generates a soft radial circular glow texture so points render as smooth stars.
 */
function createStarTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  const half = size / 2;
  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.25, 'rgba(255, 255, 255, 0.85)');
  gradient.addColorStop(0.6, 'rgba(255, 255, 255, 0.22)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Picks a random (x, y) coordinate outside the central sphere/camera corridor.
 */
function sampleStarXY() {
  let x = 0;
  let y = 0;
  const minDistSq = SAFE_CENTER_RADIUS * SAFE_CENTER_RADIUS;

  do {
    x = (Math.random() - 0.5) * 2 * SPREAD_XY;
    y = (Math.random() - 0.5) * 2 * SPREAD_XY;
  } while (x * x + y * y < minDistSq);

  return [x, y];
}

/**
 * Creates a multi-layer animated starfield using BufferGeometry, PointsMaterial, and Points.
 */
export function createStarfield() {
  const group = new THREE.Group();
  const starTexture = createStarTexture();
  const layers = [];

  for (const config of STAR_LAYERS) {
    const positions = new Float32Array(config.count * 3);
    const colors = new Float32Array(config.count * 3);

    for (let i = 0; i < config.count; i++) {
      const idx = i * 3;
      const [x, y] = sampleStarXY();
      const z = MIN_Z + Math.random() * DEPTH_RANGE;

      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;

      const brightness =
        config.minBrightness +
        Math.random() * (config.maxBrightness - config.minBrightness);

      colors[idx] = brightness;
      colors[idx + 1] = brightness;
      colors[idx + 2] = brightness;
    }

    const geometry = new THREE.BufferGeometry();
    const positionAttr = new THREE.BufferAttribute(positions, 3);
    positionAttr.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('position', positionAttr);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: config.size,
      map: starTexture,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    group.add(points);

    layers.push({
      geometry,
      material,
      positionAttr,
      positions,
      speed: BASE_SPEED * config.speedMultiplier,
    });
  }

  return {
    group,
    update(deltaTime) {
      for (let l = 0; l < layers.length; l++) {
        const layer = layers[l];
        const { positions, positionAttr, speed } = layer;
        const step = speed * deltaTime;

        for (let i = 2; i < positions.length; i += 3) {
          let nextZ = positions[i] + step;
          if (nextZ > MAX_Z) {
            nextZ -= DEPTH_RANGE;
          }
          positions[i] = nextZ;
        }

        positionAttr.needsUpdate = true;
      }
    },
    dispose() {
      for (const layer of layers) {
        layer.geometry.dispose();
        layer.material.dispose();
      }
      starTexture.dispose();
    },
  };
}
