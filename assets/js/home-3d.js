/* Ziprion Tech — animated 3D grid behind the Home hero (Three.js). */
  import * as THREE from '../vendor/three/three.module.min.js'; // Three.js r160, hosted locally (MIT licence)

  const canvas = document.querySelector('#webgl-canvas');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#0B1120', 0.025);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 12, 25);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: true, powerPreference: 'low-power' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor('#0B1120', 1);

  const gridGroup = new THREE.Group();
  scene.add(gridGroup);

  const gridSize = 80;
  const divisions = 40;
  const waveY = (x, z) => Math.sin(x * 0.2) * Math.cos(z * 0.2) * 1.5;

  // One shared geometry: the wireframe and the nodes both read from it,
  // so deforming its vertices moves the lines and the points together.
  const planeGeo = new THREE.PlaneGeometry(gridSize, gridSize, divisions, divisions);
  planeGeo.rotateX(-Math.PI / 2);
  const pos = planeGeo.attributes.position;
  const baseY = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    baseY[i] = waveY(pos.getX(i), pos.getZ(i));
    pos.setY(i, baseY[i]);
  }

  const wireframe = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({ color: 0x06b6d4, wireframe: true, transparent: true, opacity: 0.14 }));
  const nodes = new THREE.Points(planeGeo, new THREE.PointsMaterial({ color: 0x67e8f9, size: 0.16, transparent: true, opacity: 0.55 }));
  wireframe.frustumCulled = false;
  nodes.frustumCulled = false;
  gridGroup.add(wireframe, nodes);

  const packetGeo = new THREE.SphereGeometry(0.15, 8, 8);
  const packetMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const packets = [];
  for (let i = 0; i < 40; i++) {
    const packet = new THREE.Mesh(packetGeo, packetMat);
    packet.position.set((Math.random() - 0.5) * gridSize, 0, (Math.random() - 0.5) * gridSize);
    packet.userData = {
      speed: Math.random() * 0.1 + 0.05,
      direction: new THREE.Vector3(Math.random() > 0.5 ? 1 : -1, 0, Math.random() > 0.5 ? 1 : -1).normalize()
    };
    packets.push(packet);
    gridGroup.add(packet);
  }

  let scrollProgress = 0;
  const mouse = new THREE.Vector2(0, -0.3);
  const targetMouse = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  const focus = new THREE.Vector3(0, 0, 999); // start far away: no bump until the mouse moves

  window.addEventListener('scroll', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  }, { passive: true });

  document.addEventListener('mousemove', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    targetMouse.x = mouse.x;
    targetMouse.y = -mouse.y;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (reduceMotion) renderer.render(scene, camera);
  });

  const step = () => {
    raycaster.setFromCamera(mouse, camera);
    if (raycaster.ray.intersectPlane(groundPlane, hit)) focus.lerp(hit, 0.1);

    for (let i = 0; i < pos.count; i++) {
      const dx = pos.getX(i) - focus.x;
      const dz = pos.getZ(i) - focus.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      const target = baseY[i] + (dist < 8 ? (8 - dist) * 0.4 : 0);
      const y = pos.getY(i);
      pos.setY(i, y + (target - y) * 0.1);
    }
    pos.needsUpdate = true;

    for (const p of packets) {
      p.position.addScaledVector(p.userData.direction, p.userData.speed);
      const h = gridSize / 2;
      if (p.position.x > h) p.position.x = -h; else if (p.position.x < -h) p.position.x = h;
      if (p.position.z > h) p.position.z = -h; else if (p.position.z < -h) p.position.z = h;
      p.position.y = waveY(p.position.x, p.position.z);
    }

    if (!reduceMotion) { // calm mode keeps the camera still
      camera.position.z = 25 - scrollProgress * 15;
      camera.position.y = 12 - scrollProgress * 5;
      camera.position.x += (targetMouse.x * 2 - camera.position.x) * 0.05;
      camera.lookAt(targetMouse.x * 2, 0, targetMouse.y * -2);
    }
    renderer.render(scene, camera);
  };

  {
    let raf = null;
    const loop = () => { step(); raf = requestAnimationFrame(loop); };
    const start = () => { if (raf === null) raf = requestAnimationFrame(loop); };
    const stop = () => { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } };
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    start();
  }
