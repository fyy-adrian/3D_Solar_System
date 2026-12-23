import * as THREE from 'three';

const SPHERE_RADIUS = 1.35;
const ROTATION_SPEED = 0.22; // radians per second

/**
 * Generates a subtle neutral grayscale surface texture so axial rotation is clearly visible
 * while keeping the sphere an abstract foundational 3D form.
 */
function createNeutralSurfaceTexture() {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#aeb6c2';
  ctx.fillRect(0, 0, width, height);

  // Add subtle tonal variation across the surface so axial rotation is clearly perceptible
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const radius = 5 + Math.random() * 24;
    const shade = Math.floor(110 + Math.random() * 125);
    const alpha = 0.14 + Math.random() * 0.22;

    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, `rgba(${shade}, ${shade + 4}, ${shade + 10}, ${alpha})`);
    grad.addColorStop(1, `rgba(${shade}, ${shade + 4}, ${shade + 10}, 0)`);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a single centered 3D sphere using SphereGeometry and MeshStandardMaterial.
 */
export function createRotatingSphere() {
  const geometry = new THREE.SphereGeometry(SPHERE_RADIUS, 64, 64);
  const surfaceTexture = createNeutralSurfaceTexture();

  const material = new THREE.MeshStandardMaterial({
    map: surfaceTexture,
    bumpMap: surfaceTexture,
    bumpScale: 0.015,
    roughness: 0.78,
    metalness: 0.12,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, 0, 0);

  return {
    mesh,
    update(deltaTime) {
      mesh.rotation.y += ROTATION_SPEED * deltaTime;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      surfaceTexture.dispose();
    },
  };
}
