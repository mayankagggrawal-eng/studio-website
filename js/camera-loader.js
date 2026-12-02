import * as THREE from "three";

(() => {
  "use strict";

  const canvas = document.querySelector("#camera-scene");
  const stage = document.querySelector("#camera-stage");
  const brand = document.querySelector(".brand-lockup");
  const status = document.querySelector("#sequence-status");
  const logoPath = "/assets/logo/logo.webp";

  if (!canvas || !stage || !brand || !status) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch (error) {
    status.textContent = "NEW PRATIBHA DIGITAL STUDIO";
    brand.classList.add("reveal");
    console.warn("3D loader fallback: WebGL is unavailable.", error);
    return;
  }

  stage.classList.add("webgl-ready");

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b0c0e, 0.025);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 15);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  scene.add(new THREE.HemisphereLight(0xc9c3b5, 0x100e0a, 1.65));

  const keyLight = new THREE.DirectionalLight(0xffe5b0, 3.5);
  keyLight.position.set(-5, 6, 9);
  scene.add(keyLight);

  const fillLight = new THREE.PointLight(0x9eabb8, 24, 22);
  fillLight.position.set(5, -1, 7);
  scene.add(fillLight);

  const goldRim = new THREE.PointLight(0xd9ad59, 85, 22);
  goldRim.position.set(4, 3, -3);
  scene.add(goldRim);

  const lowerRim = new THREE.PointLight(0x9a6b2b, 38, 18);
  lowerRim.position.set(-4, -3, 1);
  scene.add(lowerRim);

  const materials = {
    body: new THREE.MeshStandardMaterial({ color: 0x17191b, metalness: 0.86, roughness: 0.29 }),
    bodyEdge: new THREE.MeshStandardMaterial({ color: 0x303236, metalness: 0.9, roughness: 0.24 }),
    black: new THREE.MeshStandardMaterial({ color: 0x080a0c, metalness: 0.55, roughness: 0.38 }),
    rubber: new THREE.MeshStandardMaterial({ color: 0x090a0b, metalness: 0.04, roughness: 0.94 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc49a4a, metalness: 0.94, roughness: 0.22 }),
    champagne: new THREE.MeshStandardMaterial({ color: 0xe2c27b, metalness: 0.9, roughness: 0.2 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x29414a, metalness: 0.42, roughness: 0.075,
      transmission: 0.12, transparent: true, opacity: 0.92,
      clearcoat: 1, clearcoatRoughness: 0.04, reflectivity: 1
    }),
    innerGlass: new THREE.MeshPhysicalMaterial({
      color: 0x020609, metalness: 0.62, roughness: 0.11,
      clearcoat: 1, emissive: 0x07131a, emissiveIntensity: 0.65
    })
  };

  const cameraRig = new THREE.Group();
  scene.add(cameraRig);
  cameraRig.position.set(0, -0.1, -2.1);
  cameraRig.scale.setScalar(0.76);

  function roundedShape(width, height, radius) {
    const x = -width / 2;
    const y = -height / 2;
    const shape = new THREE.Shape();
    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius);
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);
    return shape;
  }

  function addRoundedBox(parent, width, height, depth, radius, material, position, bevel = 0.06) {
    const geometry = new THREE.ExtrudeGeometry(roundedShape(width, height, radius), {
      depth,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: bevel,
      bevelThickness: bevel
    });
    geometry.center();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position[0], position[1], position[2]);
    parent.add(mesh);
    return mesh;
  }

  // Sony α1 II-inspired still-camera silhouette; all branding remains NPD.
  addRoundedBox(cameraRig, 6.1, 3.55, 0.78, 0.32, materials.body, [0, 0, 0], 0.075);
  addRoundedBox(cameraRig, 5.92, 3.36, 0.12, 0.27, materials.black, [0, 0, 0.43], 0.035);

  // Deep textured grip on the viewer's left.
  addRoundedBox(cameraRig, 0.92, 2.82, 0.88, 0.22, materials.rubber, [-2.42, -0.02, 0.49], 0.05);
  for (let i = 0; i < 15; i++) {
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 2.48, 0.018),
      materials.bodyEdge
    );
    rib.position.set(-2.82 + i * 0.055, -0.02, 0.94);
    cameraRig.add(rib);
  }

  // Viewfinder hump, hot shoe, and top control deck.
  addRoundedBox(cameraRig, 1.72, 0.55, 0.72, 0.13, materials.bodyEdge, [-0.18, 1.91, -0.02], 0.04);
  addRoundedBox(cameraRig, 0.92, 0.12, 0.46, 0.045, materials.gold, [-0.18, 2.25, 0.03], 0.02);

  function addDial(x, y, radius, height, material) {
    const dial = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 0.98, height, 64),
      material
    );
    dial.rotation.z = Math.PI / 2;
    dial.position.set(x, y, 0.48);
    cameraRig.add(dial);
    const crown = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.82, 0.025, 8, 48),
      materials.champagne
    );
    crown.position.set(x, y, 0.58);
    cameraRig.add(crown);
  }

  addDial(1.72, 1.68, 0.31, 0.16, materials.gold);
  addDial(2.35, 1.58, 0.19, 0.13, materials.bodyEdge);

  const shutter = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.13, 48), materials.champagne);
  shutter.rotation.z = Math.PI / 2;
  shutter.position.set(2.7, 1.56, 0.53);
  cameraRig.add(shutter);

  // Subtle top and front controls.
  for (let i = 0; i < 3; i++) {
    const button = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.09, 32), materials.gold);
    button.rotation.z = Math.PI / 2;
    button.position.set(0.65 + i * 0.28, 1.74, 0.43);
    cameraRig.add(button);
  }

  const frontBadge = addRoundedBox(cameraRig, 0.8, 0.14, 0.035, 0.04, materials.gold, [2.15, -1.45, 0.47], 0.01);
  frontBadge.scale.set(0.9, 0.9, 1);

  // Lens components are independent groups, so the barrel assembles in sequence.
  const lensCenter = new THREE.Group();
  lensCenter.position.set(0.05, -0.05, 0);
  cameraRig.add(lensCenter);

  const assemblyParts = [];
  function partGroup(targetZ, startOffset, delay, duration = 0.72) {
    const group = new THREE.Group();
    group.position.z = targetZ + startOffset;
    lensCenter.add(group);
    assemblyParts.push({ group, targetZ, startOffset, delay, duration });
    return group;
  }

  function cylinder(parent, radius, depth, material, z, radialSegments = 96) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, depth, radialSegments),
      material
    );
    mesh.rotation.x = Math.PI / 2;
    mesh.position.z = z;
    parent.add(mesh);
    return mesh;
  }

  function torus(parent, radius, tube, material, z) {
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 14, 120), material);
    mesh.position.z = z;
    parent.add(mesh);
    return mesh;
  }

  const mount = partGroup(0.73, 3.1, 0.95);
  cylinder(mount, 1.42, 0.32, materials.bodyEdge, 0);
  torus(mount, 1.39, 0.055, materials.gold, 0.18);
  torus(mount, 1.26, 0.025, materials.black, 0.19);

  const rearBarrel = partGroup(1.02, 3.0, 1.18);
  cylinder(rearBarrel, 1.28, 0.42, materials.black, 0);
  torus(rearBarrel, 1.28, 0.035, materials.bodyEdge, 0.19);

  const focusBarrel = partGroup(1.34, 2.8, 1.42);
  cylinder(focusBarrel, 1.22, 0.38, materials.rubber, 0);
  torus(focusBarrel, 1.22, 0.07, materials.bodyEdge, 0.18);
  for (let i = 0; i < 42; i++) {
    const angle = (i / 42) * Math.PI * 2;
    const groove = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.15, 0.025),
      materials.bodyEdge
    );
    groove.position.set(Math.cos(angle) * 1.23, Math.sin(angle) * 1.23, 0.19);
    groove.rotation.z = angle;
    focusBarrel.add(groove);
  }

  const goldRing = partGroup(1.63, 2.55, 1.72);
  cylinder(goldRing, 1.16, 0.18, materials.bodyEdge, 0);
  torus(goldRing, 1.15, 0.045, materials.champagne, 0.105);
  torus(goldRing, 1.06, 0.018, materials.gold, 0.11);

  const frontBezel = partGroup(1.83, 2.3, 2.02);
  cylinder(frontBezel, 1.12, 0.22, materials.black, 0);
  torus(frontBezel, 1.12, 0.07, materials.gold, 0.12);
  torus(frontBezel, 0.98, 0.025, materials.bodyEdge, 0.13);

  // Engraved index marks and discreet focal-length markings.
  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2;
    const length = i % 5 === 0 ? 0.12 : 0.055;
    const mark = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, length, 0.012),
      i % 5 === 0 ? materials.champagne : materials.bodyEdge
    );
    mark.position.set(Math.cos(angle) * 0.88, Math.sin(angle) * 0.88, 0.145);
    mark.rotation.z = angle - Math.PI / 2;
    frontBezel.add(mark);
  }

  const optics = partGroup(2.04, 2.0, 2.32);
  const outerGlass = new THREE.Mesh(new THREE.CircleGeometry(0.91, 120), materials.glass);
  outerGlass.position.z = 0.01;
  optics.add(outerGlass);

  const innerLens = new THREE.Mesh(new THREE.CircleGeometry(0.68, 120), materials.innerGlass);
  innerLens.position.z = 0.025;
  optics.add(innerLens);

  const reflection = new THREE.Mesh(
    new THREE.CircleGeometry(0.28, 64),
    new THREE.MeshBasicMaterial({ color: 0x9ebac4, transparent: true, opacity: 0.18 })
  );
  reflection.position.set(-0.25, 0.27, 0.04);
  optics.add(reflection);

  // Nine overlapping iris blades open from a tight aperture to a clean circular iris.
  const irisGroup = new THREE.Group();
  irisGroup.position.z = 2.075;
  lensCenter.add(irisGroup);
  const bladeMaterial = new THREE.MeshStandardMaterial({
    color: 0x62563e, metalness: 0.88, roughness: 0.27,
    side: THREE.DoubleSide
  });

  for (let i = 0; i < 9; i++) {
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.12, -0.12);
    bladeShape.lineTo(0.14, -0.48);
    bladeShape.lineTo(0.63, -0.72);
    bladeShape.lineTo(0.79, -0.42);
    bladeShape.lineTo(0.37, 0.18);
    bladeShape.lineTo(-0.05, 0.25);
    bladeShape.closePath();
    const blade = new THREE.Mesh(new THREE.ShapeGeometry(bladeShape), bladeMaterial);
    blade.rotation.z = (i / 9) * Math.PI * 2;
    blade.scale.setScalar(0.83);
    irisGroup.add(blade);
  }

  const irisEdge = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.025, 10, 96),
    materials.gold
  );
  irisEdge.position.z = 0.055;
  irisGroup.add(irisEdge);

  // A subtle NPD mark appears inside the lens after the iris opens.
  const logoMaterial = new THREE.MeshBasicMaterial({
    transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide
  });
  const logoPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), logoMaterial);
  logoPlane.position.set(0, 0, 2.13);
  lensCenter.add(logoPlane);

  new THREE.TextureLoader().load(
    logoPath,
    texture => {
      texture.colorSpace = THREE.SRGBColorSpace;
      logoMaterial.map = texture;
      logoMaterial.needsUpdate = true;
    },
    undefined,
    () => {}
  );

  // Fine floating particles; low count to keep the loader light on mobile GPUs.
  const dust = new THREE.Group();
  scene.add(dust);
  for (let i = 0; i < 42; i++) {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.009 + Math.random() * 0.012, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xd7b66f, transparent: true, opacity: 0.28 })
    );
    dot.position.set((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5);
    dust.add(dot);
  }

  const clockStart = performance.now();
  const duration = 6.0;
  const clamp01 = value => Math.max(0, Math.min(1, value));
  const easeOut = value => 1 - Math.pow(1 - clamp01(value), 3);
  const easeInOut = value => {
    const t = clamp01(value);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };

  function setFinalState() {
    cameraRig.position.set(0, -0.1, 0);
    cameraRig.scale.setScalar(0.94);
    cameraRig.rotation.set(0, 0, 0);
    assemblyParts.forEach(item => { item.group.position.z = item.targetZ; });
    irisGroup.scale.setScalar(0.9);
    logoMaterial.opacity = 0.95;
    brand.classList.add("reveal");
    status.textContent = "CAPTURING TIMELESS MEMORIES";
  }

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    camera.aspect = width / height;
    camera.position.z = width < 700 ? 21.5 : 12.5;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  }

  window.addEventListener("resize", resize, { passive: true });

  if (reducedMotion) {
    setFinalState();
    renderer.render(scene, camera);
    return;
  }

  function renderFrame(now) {
    const elapsed = (now - clockStart) / 1000;
    const t = clamp01(elapsed / duration);

    const bodyProgress = easeOut((elapsed - 0.18) / 1.3);
    cameraRig.position.z = -2.1 + 2.1 * bodyProgress;
    cameraRig.position.y = -0.1 + Math.sin(bodyProgress * Math.PI) * 0.08;
    cameraRig.scale.setScalar(0.76 + 0.18 * bodyProgress);
    cameraRig.rotation.y = -0.055 * (1 - bodyProgress);
    cameraRig.rotation.x = Math.sin(elapsed * 0.7) * 0.006 * (1 - bodyProgress);

    assemblyParts.forEach(item => {
      const progress = easeInOut((elapsed - item.delay) / item.duration);
      item.group.position.z = item.targetZ + item.startOffset * (1 - progress);
    });

    const irisProgress = easeInOut((elapsed - 3.15) / 1.05);
    irisGroup.scale.setScalar(0.08 + irisProgress * 0.82);
    irisGroup.rotation.z = (1 - irisProgress) * -0.34;

    const logoProgress = easeOut((elapsed - 4.35) / 0.75);
    logoMaterial.opacity = logoProgress * 0.95;

    const shimmer = 0.94 + Math.sin(elapsed * 2.1) * 0.06;
    goldRim.intensity = 85 * shimmer;
    dust.rotation.y = elapsed * 0.012;
    cameraRig.rotation.z = Math.sin(elapsed * 0.45) * 0.004;

    if (elapsed > 4.55 && !brand.classList.contains("reveal")) {
      brand.classList.add("reveal");
      status.textContent = "NEW PRATIBHA DIGITAL STUDIO";
    }
    if (elapsed > 5.25) status.textContent = "CAPTURING TIMELESS MEMORIES";

    renderer.render(scene, camera);

    if (elapsed < duration) {
      requestAnimationFrame(renderFrame);
    } else {
      setFinalState();
      renderer.render(scene, camera);
    }
  }

  resize();
  requestAnimationFrame(renderFrame);
})();