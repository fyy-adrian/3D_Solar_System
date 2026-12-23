import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createStarfield } from '../three/createStarfield.js';
import { createRotatingSphere } from '../three/createRotatingSphere.js';

const MAX_DELTA_TIME = 0.1;

export default function SpaceScene() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Scene with pitch-black outer space background
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    // Fixed perspective camera centered on the origin (no OrbitControls / interaction)
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 200);
    camera.position.set(0, 0, 6);
    camera.lookAt(0, 0, 0);

    // Renderer configured for crisp visuals and smooth performance
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 1);
    container.appendChild(renderer.domElement);

    // Basic lighting for the 3D sphere
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.85);
    directionalLight.position.set(5, 3, 5);
    scene.add(directionalLight);

    // Animated starfield and rotating 3D sphere
    const starfield = createStarfield();
    scene.add(starfield.group);

    const sphere = createRotatingSphere();
    scene.add(sphere.mesh);

    // Responsive viewport handling without camera interaction
    const handleResize = () => {
      if (!container) return;
      const nextWidth = container.clientWidth || window.innerWidth;
      const nextHeight = container.clientHeight || window.innerHeight;
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };
    window.addEventListener('resize', handleResize);

    // Time-based animation loop using deltaTime
    let animationFrameId = 0;
    let previousTime = performance.now();

    const animate = (currentTime) => {
      animationFrameId = requestAnimationFrame(animate);

      const rawDelta = (currentTime - previousTime) / 1000;
      previousTime = currentTime;
      const deltaTime = Math.min(Math.max(rawDelta, 0), MAX_DELTA_TIME);

      starfield.update(deltaTime);
      sphere.update(deltaTime);

      renderer.render(scene, camera);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      starfield.dispose();
      sphere.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-screen w-screen overflow-hidden bg-black"
    />
  );
}
