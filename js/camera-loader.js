/* ==========================================================
   NEW PRATIBHA DIGITAL STUDIO
   REAL-TIME 3D CINEMATIC CAMERA LOADER
   Three.js / WebGL — shared by all language entry pages.
========================================================== */
(() => {
  "use strict";

  const canvas = document.querySelector("#camera-scene");
  const stage = document.querySelector("#camera-stage");
  const brand = document.querySelector(".brand-lockup");

  if (!canvas || !stage || !brand) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer = null;
  let raf = 0;
  let disposed = false;
  let completed = false;

  function finishSequence(revealImmediately = false) {
    if (completed) return;
    completed = true;
    if (revealImmediately) {
      canvas.style.opacity = "0";
      brand.classList.add("reveal");
    }
    window.__npdLoaderComplete = true;
    window.dispatchEvent(new Event("npd-loader-complete"));
  }

  function fallback() {
    window.__npdLoaderFallback = true;
    window.dispatchEvent(new Event("npd-loader-fallback"));
    canvas.style.opacity = "0";
    window.setTimeout(() => {
      brand.classList.add("reveal");
      window.setTimeout(() => finishSequence(false), 950);
    }, 350);
  }

  if (reduceMotion) {
    fallback();
    return;
  }

  (async () => {
    try {
      const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js");
      if (disposed) return;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x000000);
      scene.fog = new THREE.Fog(0x000000, 12, 34);

      // Locally generated softbox environment: gives the metal and front glass real reflections.
      function createStudioEnvironment() {
        const environmentCanvas = document.createElement("canvas");
        environmentCanvas.width = 1024;
        environmentCanvas.height = 512;
        const context = environmentCanvas.getContext("2d");

        const gradient = context.createLinearGradient(0, 0, 0, 512);
        gradient.addColorStop(0, "#a3a9ae");
        gradient.addColorStop(0.28, "#535b62");
        gradient.addColorStop(0.62, "#20262c");
        gradient.addColorStop(1, "#080b0e");
        context.fillStyle = gradient;
        context.fillRect(0, 0, 1024, 512);

        function softbox(x, y, w, h, color, blur) {
          context.save();
          context.shadowColor = color;
          context.shadowBlur = blur;
          context.fillStyle = color;
          context.fillRect(x, y, w, h);
          context.restore();
        }

        softbox(104, 58, 118, 310, "rgba(255,249,236,.76)", 44);
        softbox(420, 42, 176, 72, "rgba(255,255,255,.72)", 42);
        softbox(780, 84, 72, 286, "rgba(206,224,239,.55)", 36);
        softbox(540, 350, 260, 24, "rgba(222,188,128,.3)", 28);

        const centreGlow = context.createRadialGradient(512, 224, 8, 512, 224, 410);
        centreGlow.addColorStop(0, "rgba(255,255,255,.16)");
        centreGlow.addColorStop(1, "rgba(255,255,255,0)");
        context.fillStyle = centreGlow;
        context.fillRect(0, 0, 1024, 512);

        const environment = new THREE.CanvasTexture(environmentCanvas);
        environment.mapping = THREE.EquirectangularReflectionMapping;
        environment.colorSpace = THREE.SRGBColorSpace;
        environment.needsUpdate = true;
        scene.environment = environment;
        scene.environmentIntensity = 0.92;
        return environment;
      }

      const studioEnvironment = createStudioEnvironment();

      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      const rendererOptions = {
        canvas,
        alpha: false,
        antialias: true,
        powerPreference: "high-performance"
      };

      renderer = new THREE.WebGLRenderer(rendererOptions);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;

      const gold = new THREE.MeshStandardMaterial({
        color: 0xa8874c, metalness: 0.82, roughness: 0.27
      });
      const titanium = new THREE.MeshStandardMaterial({
        color: 0x72777d, metalness: 0.86, roughness: 0.24
      });
      const graphite = new THREE.MeshPhysicalMaterial({
        color: 0x171a1e, metalness: 0.78, roughness: 0.3, envMapIntensity: 1.3,
        clearcoat: 0.55, clearcoatRoughness: 0.25
      });
      const blackCeramic = new THREE.MeshPhysicalMaterial({
        color: 0x080a0d, metalness: 0.42, roughness: 0.24, envMapIntensity: 1.25,
        clearcoat: 0.85, clearcoatRoughness: 0.18
      });
      const rubber = new THREE.MeshStandardMaterial({
        color: 0x090a0c, metalness: 0.05, roughness: 0.82
      });
      const darkGlass = new THREE.MeshPhysicalMaterial({
        color: 0x101b27, metalness: 0.14, roughness: 0.055,
        clearcoat: 1, clearcoatRoughness: 0.025,
        envMapIntensity: 2.0, reflectivity: 1, ior: 1.48
      });
      const softGold = new THREE.MeshBasicMaterial({
        color: 0x806337, transparent: true, opacity: 0.32
      });

      scene.add(new THREE.HemisphereLight(0xb8c5d5, 0x090909, 1.65));
      scene.add(new THREE.AmbientLight(0x626a76, 0.55));

      const keyLight = new THREE.DirectionalLight(0xffe6bd, 4.0);
      keyLight.position.set(-4.5, 5.5, 7);
      scene.add(keyLight);

      const coolFill = new THREE.DirectionalLight(0x9eb9d8, 2.5);
      coolFill.position.set(5, 1.5, 5);
      scene.add(coolFill);

      const rimLight = new THREE.DirectionalLight(0xd6b16d, 3.2);
      rimLight.position.set(-1.5, 4, -5);
      scene.add(rimLight);

      const sideLight = new THREE.PointLight(0x7f9ab8, 18, 18, 2);
      sideLight.position.set(5, -1.2, -1);
      scene.add(sideLight);

      const warmEdge = new THREE.PointLight(0xc79b53, 12, 14, 2);
      warmEdge.position.set(-4, -1, 3);
      scene.add(warmEdge);

      function roundedBox(width, height, depth, radius, material, bevel = 0.06) {
        const shape = new THREE.Shape();
        const x = -width / 2;
        const y = -height / 2;
        const r = Math.min(radius, width / 2, height / 2);

        shape.moveTo(x + r, y);
        shape.lineTo(x + width - r, y);
        shape.quadraticCurveTo(x + width, y, x + width, y + r);
        shape.lineTo(x + width, y + height - r);
        shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
        shape.lineTo(x + r, y + height);
        shape.quadraticCurveTo(x, y + height, x, y + height - r);
        shape.lineTo(x, y + r);
        shape.quadraticCurveTo(x, y, x + r, y);

        const b = Math.max(0.015, Math.min(bevel, depth * 0.22));
        const geometry = new THREE.ExtrudeGeometry(shape, {
          depth: Math.max(0.04, depth - b * 2),
          bevelEnabled: true,
          bevelSegments: 5,
          steps: 1,
          bevelSize: b,
          bevelThickness: b,
          curveSegments: 10
        });
        geometry.translate(0, 0, -depth / 2 + b);
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        return mesh;
      }

      function cylinderZ(radius, depth, material, segments = 72) {
        const mesh = new THREE.Mesh(
          new THREE.CylinderGeometry(radius, radius, depth, segments, 1, false),
          material
        );
        mesh.rotation.x = Math.PI / 2;
        return mesh;
      }

      function torusZ(radius, tube, material, segments = 88) {
        return new THREE.Mesh(
          new THREE.TorusGeometry(radius, tube, 10, segments),
          material
        );
      }

      function addScrew(parent, x, y, z) {
        const screw = cylinderZ(0.037, 0.025, titanium, 24);
        screw.position.set(x, y, z);
        parent.add(screw);
        const slot = new THREE.Mesh(
          new THREE.BoxGeometry(0.035, 0.006, 0.004),
          rubber
        );
        slot.position.set(x, y, z + 0.015);
        parent.add(slot);
      }

      const cameraRig = new THREE.Group();
      scene.add(cameraRig);

      const animatedParts = [];
      function part(finalPosition, startOffset, startRotation, build, delay, duration) {
        const group = new THREE.Group();
        group.position.set(
          finalPosition[0] + startOffset[0],
          finalPosition[1] + startOffset[1],
          finalPosition[2] + startOffset[2]
        );
        group.rotation.set(startRotation[0], startRotation[1], startRotation[2]);
        build(group);
        cameraRig.add(group);
        animatedParts.push({
          group,
          final: new THREE.Vector3(...finalPosition),
          offset: new THREE.Vector3(...startOffset),
          rotation: new THREE.Euler(0, 0, 0),
          startRotation: new THREE.Euler(...startRotation),
          delay,
          duration
        });
        return group;
      }

      // Main magnesium-alloy chassis.
      part([0, 0, 0], [-3.6, 0.1, -0.35], [0.04, -0.32, -0.08], group => {
        group.add(roundedBox(3.72, 2.22, 1.06, 0.28, graphite, 0.10));
        const front = roundedBox(3.57, 2.08, 0.075, 0.25, blackCeramic, 0.025);
        front.position.z = 0.545;
        group.add(front);

        const rear = roundedBox(3.56, 2.04, 0.07, 0.24, graphite, 0.02);
        rear.position.z = -0.545;
        group.add(rear);

        // Precision seams and restrained fasteners.
        const seam = new THREE.Mesh(
          new THREE.BoxGeometry(3.18, 0.012, 0.012),
          titanium
        );
        seam.position.set(0, -0.84, 0.596);
        group.add(seam);

        [[-1.55,0.82],[1.55,0.82],[-1.55,-0.82],[1.55,-0.82]].forEach(p => {
          addScrew(group, p[0], p[1], 0.604);
        });

        const lowerPlate = roundedBox(2.9, 0.14, 0.045, 0.05, titanium, 0.012);
        lowerPlate.position.set(0, -1.12, 0.08);
        group.add(lowerPlate);

        // A quiet, tactile front grip texture.
        for (let i = 0; i < 8; i++) {
          const groove = new THREE.Mesh(
            new THREE.BoxGeometry(0.34, 0.018, 0.012),
            rubber
          );
          groove.position.set(1.36, 0.55 - i * 0.155, 0.607);
          group.add(groove);
        }

        // Small AF-assist glass window; no branding or printed marks.
        const assist = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.09, 0.028),
          new THREE.MeshPhysicalMaterial({
            color: 0x18212b, metalness: 0.22, roughness: 0.08,
            clearcoat: 1
          })
        );
        assist.position.set(1.18, 0.58, 0.61);
        group.add(assist);

        // Shoulder lugs.
        [-1.67, 1.67].forEach(x => {
          const lug = roundedBox(0.18, 0.24, 0.17, 0.055, titanium, 0.025);
          lug.position.set(x, 0.76, -0.02);
          group.add(lug);
          const hole = cylinderZ(0.055, 0.19, rubber, 32);
          hole.position.set(x, 0.77, 0.01);
          group.add(hole);
        });
      }, 0.05, 1.75);

      // Upper magnesium deck, assembled from above.
      part([0, 1.08, -0.02], [0.1, 2.2, -0.25], [0.12, 0.1, -0.04], group => {
        group.add(roundedBox(3.42, 0.25, 0.98, 0.12, titanium, 0.055));
        const top = roundedBox(3.28, 0.11, 0.82, 0.08, graphite, 0.025);
        top.position.y = 0.125;
        group.add(top);

        const hotShoeBase = roundedBox(0.72, 0.08, 0.46, 0.035, blackCeramic, 0.018);
        hotShoeBase.position.set(-0.16, 0.19, -0.04);
        group.add(hotShoeBase);
        const hotShoeRail = new THREE.Mesh(
          new THREE.BoxGeometry(0.52, 0.035, 0.27),
          titanium
        );
        hotShoeRail.position.set(-0.16, 0.245, -0.04);
        group.add(hotShoeRail);
      }, 0.72, 1.28);

      // Viewfinder prism — a separate machined component.
      part([-0.97, 1.32, -0.02], [-0.1, 2.0, -0.45], [0.12, 0.3, 0.08], group => {
        group.add(roundedBox(0.92, 0.48, 0.78, 0.15, graphite, 0.08));
        const eyecup = roundedBox(0.68, 0.29, 0.18, 0.09, rubber, 0.04);
        eyecup.position.z = -0.43;
        group.add(eyecup);
        const glass = roundedBox(0.39, 0.20, 0.025, 0.045, darkGlass, 0.008);
        glass.position.set(0, 0.01, -0.535);
        group.add(glass);
        const trim = roundedBox(0.98, 0.045, 0.8, 0.02, titanium, 0.01);
        trim.position.y = -0.225;
        group.add(trim);
      }, 1.05, 1.32);

      // Contoured rubber handgrip, entering from camera-right.
      part([1.43, -0.02, 0.16], [2.4, -0.05, 0.65], [0.08, 0.35, 0.12], group => {
        group.add(roundedBox(0.78, 1.82, 1.05, 0.25, rubber, 0.12));
        const cap = roundedBox(0.67, 1.65, 0.08, 0.20, blackCeramic, 0.025);
        cap.position.z = 0.53;
        group.add(cap);
        for (let i = 0; i < 9; i++) {
          const groove = new THREE.Mesh(
            new THREE.BoxGeometry(0.48, 0.018, 0.012),
            graphite
          );
          groove.position.set(-0.02, 0.60 - i * 0.145, 0.59);
          group.add(groove);
        }
        const sidePanel = roundedBox(0.08, 1.18, 0.36, 0.035, graphite, 0.018);
        sidePanel.position.set(0.39, -0.02, -0.06);
        group.add(sidePanel);
      }, 1.55, 1.15);

      // Short, substantial lens barrel with one uninterrupted optical front surface.
      part([-0.34, -0.12, 0.54], [0.05, 0.1, 3.4], [0.18, -0.14, 0.08], group => {
        const mount = cylinderZ(0.91, 0.17, titanium);
        mount.position.z = 0.04;
        group.add(mount);

        const mountInner = cylinderZ(0.83, 0.11, blackCeramic);
        mountInner.position.z = 0.145;
        group.add(mountInner);

        const barrel = cylinderZ(0.78, 0.54, graphite);
        barrel.position.z = 0.43;
        group.add(barrel);

        const rearRing = torusZ(0.785, 0.045, blackCeramic);
        rearRing.position.z = 0.19;
        group.add(rearRing);

        const focusRing = cylinderZ(0.795, 0.16, rubber);
        focusRing.position.z = 0.55;
        group.add(focusRing);

        const focusTrimA = torusZ(0.80, 0.027, titanium);
        focusTrimA.position.z = 0.47;
        group.add(focusTrimA);

        const focusTrimB = torusZ(0.80, 0.022, gold);
        focusTrimB.position.z = 0.65;
        group.add(focusTrimB);

        const frontBarrel = cylinderZ(0.735, 0.22, blackCeramic);
        frontBarrel.position.z = 0.75;
        group.add(frontBarrel);

        const frontRim = torusZ(0.70, 0.038, titanium);
        frontRim.position.z = 0.875;
        group.add(frontRim);

        const innerRim = torusZ(0.655, 0.014, gold);
        innerRim.position.z = 0.886;
        group.add(innerRim);

        // A single, clean optical-glass disk. No blades or moving inner elements.
        const glass = new THREE.Mesh(
          new THREE.CircleGeometry(0.655, 112),
          darkGlass
        );
        glass.position.z = 0.89;
        group.add(glass);

      }, 1.88, 1.55);

      // Top dials and shutter release.
      part([0, 1.26, 0.08], [0.0, 1.35, 0.2], [0.28, 0.1, -0.15], group => {
        const dialA = new THREE.Group();
        dialA.position.set(-1.05, 0.13, 0.10);
        const baseA = new THREE.Mesh(
          new THREE.CylinderGeometry(0.255, 0.255, 0.16, 48),
          blackCeramic
        );
        dialA.add(baseA);
        const ringA = new THREE.Mesh(
          new THREE.TorusGeometry(0.225, 0.023, 8, 48),
          titanium
        );
        ringA.rotation.x = Math.PI / 2;
        dialA.add(ringA);
        group.add(dialA);

        const dialB = new THREE.Group();
        dialB.position.set(0.48, 0.14, -0.03);
        const baseB = new THREE.Mesh(
          new THREE.CylinderGeometry(0.19, 0.19, 0.14, 40),
          graphite
        );
        dialB.add(baseB);
        const ringB = new THREE.Mesh(
          new THREE.TorusGeometry(0.165, 0.018, 8, 40),
          gold
        );
        ringB.rotation.x = Math.PI / 2;
        dialB.add(ringB);
        group.add(dialB);

        const shutter = new THREE.Mesh(
          new THREE.CylinderGeometry(0.13, 0.16, 0.12, 40),
          titanium
        );
        shutter.position.set(1.28, 0.16, 0.12);
        group.add(shutter);

        const shutterTop = new THREE.Mesh(
          new THREE.CylinderGeometry(0.105, 0.105, 0.035, 40),
          blackCeramic
        );
        shutterTop.position.set(1.28, 0.235, 0.12);
        group.add(shutterTop);

        const powerLever = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.025, 0.045),
          gold
        );
        powerLever.position.set(1.28, 0.29, 0.12);
        group.add(powerLever);
      }, 2.35, 0.95);

      // A thin, restrained orbital detail behind the camera.
      const orbitGroup = new THREE.Group();
      scene.add(orbitGroup);
      const orbitOne = new THREE.Mesh(
        new THREE.TorusGeometry(3.05, 0.006, 5, 180),
        softGold
      );
      orbitOne.rotation.set(0.18, 0.12, -0.18);
      orbitGroup.add(orbitOne);

      const orbitTwo = new THREE.Mesh(
        new THREE.TorusGeometry(3.42, 0.0035, 5, 180),
        new THREE.MeshBasicMaterial({
          color: 0x4c5360, transparent: true, opacity: 0.32
        })
      );
      orbitTwo.rotation.set(0.25, -0.25, 0.36);
      orbitGroup.add(orbitTwo);

      // Sparse studio dust, deliberately subtle rather than decorative sparkle.
      const dustCount = 110;
      const dustPositions = new Float32Array(dustCount * 3);
      let seed = 71829;
      const random = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < dustCount; i++) {
        dustPositions[i * 3] = (random() - 0.5) * 13;
        dustPositions[i * 3 + 1] = (random() - 0.5) * 8;
        dustPositions[i * 3 + 2] = -2.8 - random() * 7;
      }
      const dustGeometry = new THREE.BufferGeometry();
      dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
      const dust = new THREE.Points(
        dustGeometry,
        new THREE.PointsMaterial({
          color: 0x9b8155, size: 0.018, transparent: true,
          opacity: 0.28, sizeAttenuation: true
        })
      );
      scene.add(dust);

      const lensPivot = new THREE.Vector3(-0.34, -0.12, 1.43);
      const rigRotation = new THREE.Euler(0.045, 0.334, 0);
      cameraRig.rotation.copy(rigRotation);
      let baseScale = 1;
      let pivotWorld = new THREE.Vector3();

      function resize() {
        const width = Math.max(1, window.innerWidth);
        const height = Math.max(1, window.innerHeight);
        const aspect = width / height;
        baseScale = aspect < 0.72 ? 0.66 : aspect < 1 ? 0.82 : 1;
        camera.aspect = aspect;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(width, height, false);
        cameraRig.scale.setScalar(baseScale);
        pivotWorld.copy(lensPivot).multiplyScalar(baseScale).applyEuler(rigRotation);
        camera.position.set(
          pivotWorld.x + 4.4,
          pivotWorld.y + 2.6,
          pivotWorld.z + 8.4
        );
        camera.lookAt(pivotWorld);
      }
      resize();
      window.addEventListener("resize", resize, { passive: true });

      const clamp = value => Math.max(0, Math.min(1, value));
      const smooth = value => {
        const v = clamp(value);
        return v * v * (3 - 2 * v);
      };
      const easeOut = value => {
        const v = clamp(value);
        return 1 - Math.pow(1 - v, 3);
      };

      const startTime = performance.now();
      const brandAt = 6.24;
      const completeAt = 7.20;
      let brandShown = false;
      let canvasFaded = false;

      function animate(now) {
        if (disposed) return;
        const elapsed = (now - startTime) / 1000;

        // Each precision component docks into its final machined position.
        animatedParts.forEach(item => {
          const progress = easeOut((elapsed - item.delay) / item.duration);
          item.group.position.copy(item.final).addScaledVector(item.offset, 1 - progress);
          item.group.rotation.set(
            item.startRotation.x * (1 - progress),
            item.startRotation.y * (1 - progress),
            item.startRotation.z * (1 - progress)
          );
        });

        // A slow, controlled product turn after the assembly locks together.
        const heroProgress = smooth((elapsed - 2.82) / 1.45);
        const zoomStarted = elapsed >= 4.18;
        if (!zoomStarted) {
          cameraRig.rotation.y = 0.24 - Math.sin(elapsed * 0.72) * 0.10 * heroProgress;
          cameraRig.rotation.x = 0.045 + Math.sin(elapsed * 0.52) * 0.018 * heroProgress;
          cameraRig.position.set(
            Math.sin(elapsed * 0.55) * 0.055 * heroProgress,
            Math.sin(elapsed * 0.8) * 0.035 * heroProgress,
            0
          );
        } else {
          cameraRig.rotation.copy(rigRotation);
          const zoom = easeOut((elapsed - 4.18) / 1.28);
          const scale = baseScale * (1 + zoom * 20);
          const scaledPivot = lensPivot.clone().multiplyScalar(scale).applyEuler(rigRotation);
          cameraRig.scale.setScalar(scale);
          cameraRig.position.copy(pivotWorld).sub(scaledPivot);
        }

        // The lens reaches the viewer; the 3D stage clears completely to black.
        if (elapsed >= 5.48 && !canvasFaded) {
          canvasFaded = true;
          canvas.style.opacity = "0";
        }

        // The studio mark is revealed only after the camera has vanished.
        if (elapsed >= brandAt && !brandShown) {
          brandShown = true;
          brand.classList.add("reveal");
        }

        orbitGroup.rotation.z = elapsed < 4.18 ? elapsed * 0.045 : 0;
        dust.rotation.y = elapsed < 4.18 ? elapsed * 0.012 : 0;

        renderer.render(scene, camera);

        if (elapsed >= completeAt) {
          finishSequence(false);
          return;
        }
        raf = window.requestAnimationFrame(animate);
      }

      canvas.style.opacity = "1";
      raf = window.requestAnimationFrame(animate);

      window.addEventListener("pagehide", () => {
        disposed = true;
        if (raf) cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        renderer?.dispose();
      }, { once: true });

    } catch (error) {
      console.warn("NPD 3D loader fallback:", error);
      fallback();
    }
  })();
})();
