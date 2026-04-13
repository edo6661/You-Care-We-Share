import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

type Status = 'idle' | 'loading' | 'success' | 'failed';

const MemoryOrbs3D = ({ status }: { status: Status }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<Status>(status);

  // Menyimpan referensi orb agar bisa diakses GSAP
  const orbsRef = useRef<any[]>([]);
  const particlesRef = useRef<THREE.Points | null>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const prevStatus = statusRef.current;
    statusRef.current = status;

    // GSAP Transitions berdasarkan status
    if (orbsRef.current.length > 0) {
      if (status === 'loading') {
        gsap.to(orbsRef.current.map(o => o.group.position), {
          z: -8, y: "+=1", duration: 1.5, ease: "power2.inOut", stagger: 0.1
        });
        gsap.to(orbsRef.current.map(o => o.group.rotation), {
          y: "+=5", duration: 2, ease: "power1.inOut"
        });
      } else if (status === 'success' || status === 'failed') {
        const targetIndex = status === 'success' ? 0 : 1; // Joy (0) atau Sadness (1)

        orbsRef.current.forEach((orb, i) => {
          if (i === targetIndex) {
            // Bawa orb target ke depan kamera
            gsap.to(orb.group.position, { x: 0, y: 0, z: 2, duration: 1.5, ease: "power3.out" });
            gsap.to(orb.group.scale, { x: 2, y: 2, z: 2, duration: 1.5, ease: "elastic.out(1, 0.5)" });
            gsap.to(orb.innerMat, { emissiveIntensity: 5, duration: 1 });
          } else {
            // Buang orb lainnya ke belakang
            gsap.to(orb.group.position, { z: -15, y: -10, duration: 1.5, ease: "power2.in" });
            gsap.to(orb.group.scale, { x: 0, y: 0, z: 0, duration: 1.5 });
          }
        });
      } else if (status === 'idle' && prevStatus !== 'idle') {
        // Kembalikan ke posisi semula
        orbsRef.current.forEach((orb) => {
          gsap.to(orb.group.position, {
            x: orb.initialX, y: orb.initialY, z: orb.initialZ, duration: 2, ease: "power3.out"
          });
          gsap.to(orb.group.scale, { x: 1, y: 1, z: 1, duration: 1.5 });
          gsap.to(orb.innerMat, { emissiveIntensity: 1.5, duration: 1 });
        });
      }
    }
  }, [status]);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    // Tambahkan fog agar ujung layar terlihat menyatu dengan background
    scene.fog = new THREE.FogExp2(0x050508, 0.05);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // --- Particle System (Memory Dust) ---
    const particlesGeo = new THREE.BufferGeometry();
    const particlesCount = 600;
    const posArray = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 30; // Spread x, y, z
    }
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.03,
      color: 0xffffff,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending
    });
    const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particlesMesh);
    particlesRef.current = particlesMesh;

    // --- Memory Orbs ---
    const orbsData = [
      { color: 0xfde047, x: -4.5, y: 2, z: -2, speed: 1.2 },  // Joy
      { color: 0x60a5fa, x: 4.5, y: -2, z: -3, speed: 0.8 },  // Sadness
      { color: 0xf87171, x: -5, y: -2.5, z: -4, speed: 1.5 }, // Anger
      { color: 0x4ade80, x: 5, y: 3, z: -5, speed: 1.0 },     // Disgust
      { color: 0xc084fc, x: 0, y: 4, z: -6, speed: 1.1 },     // Fear
    ];

    const outerGeometry = new THREE.SphereGeometry(1.2, 64, 64);
    const innerGeometry = new THREE.SphereGeometry(0.7, 32, 32);

    orbsData.forEach((data) => {
      const group = new THREE.Group();
      group.position.set(data.x, data.y, data.z);

      // Kaca luar yang jernih
      const outerMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transmission: 1, // Kaca
        opacity: 1,
        metalness: 0,
        roughness: 0,
        ior: 1.5,
        thickness: 1.5,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      });
      const outerMesh = new THREE.Mesh(outerGeometry, outerMaterial);

      // Inti dalam yang bersinar
      const innerMaterial = new THREE.MeshStandardMaterial({
        color: data.color,
        emissive: data.color,
        emissiveIntensity: 1.5,
        roughness: 0.5,
      });
      const innerMesh = new THREE.Mesh(innerGeometry, innerMaterial);

      const pointLight = new THREE.PointLight(data.color, 3, 15);

      group.add(outerMesh);
      group.add(innerMesh);
      group.add(pointLight);

      scene.add(group);

      orbsRef.current.push({
        group,
        innerMat: innerMaterial,
        initialX: data.x,
        initialY: data.y,
        initialZ: data.z,
        speed: data.speed,
        timeOffset: Math.random() * 100
      });
    });

    // Parallax mouse move
    const onMouseMove = (event: MouseEvent) => {
      mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', onMouseMove);

    let animationFrameId: number;
    let time = 0;

    const animate = () => {
      time += 0.01;

      // Animate Particles
      if (particlesRef.current) {
        particlesRef.current.rotation.y = time * 0.05;
        particlesRef.current.rotation.x = time * 0.02;
      }

      // Parallax Camera Update
      camera.position.x += (mouseRef.current.x * 2 - camera.position.x) * 0.05;
      camera.position.y += (mouseRef.current.y * 2 - camera.position.y) * 0.05;
      camera.lookAt(scene.position);

      // Floating animation hanya aktif saat idle
      if (statusRef.current === 'idle') {
        orbsRef.current.forEach((orb) => {
          orb.group.position.y = orb.initialY + Math.sin(time * orb.speed + orb.timeOffset) * 0.4;
          orb.group.position.x = orb.initialX + Math.cos(time * orb.speed * 0.8 + orb.timeOffset) * 0.2;
          orb.group.rotation.y += 0.005 * orb.speed;
          orb.group.rotation.x += 0.002 * orb.speed;
        });
      } else if (statusRef.current === 'loading') {
        // Saat loading, buat orb bergetar/berputar lebih cepat di posisinya
        orbsRef.current.forEach((orb) => {
          orb.group.rotation.y += 0.05;
          orb.group.rotation.x += 0.02;
        });
      }

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(animationFrameId);
      if (mountRef.current && renderer.domElement.parentNode === mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
      outerGeometry.dispose();
      innerGeometry.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      renderer.dispose();
      orbsRef.current = [];
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 z-0 pointer-events-none" />;
};

export default MemoryOrbs3D;