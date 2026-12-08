import * as THREE from 'three';
import {
  createBasketballCourtPBR,
  createHybridStadiumTurfPBR,
  createVolleyballCourtPBR,
  createVolleyballNetTexture,
  LiveLedRibbon,
} from '../pbrTextures';

export interface ArenaRealmHandle {
  group: THREE.Group;
  setLedHeadline: (headline: string) => void;
  update: (delta: number, elapsed: number) => void;
  dispose: () => void;
}

function createVolumetricBeamMaterial(colorHex: string, opacity = 0.16): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 1.7);
        float axial = smoothstep(0.0, 0.18, vUv.y) * pow(1.0 - vUv.y, 1.25);
        float alpha = fresnel * axial * uOpacity;
        gl_FragColor = vec4(uColor * 1.4, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
}

/**
 * Builds ZONE 03 — ARENA:
 * Players' Tunnel transitioning warm-amber -> electric-cyan lighting, Hybrid Stadium Bowl
 * (slate navy, muted terracotta & brushed steel tiers), Live 360° MERIDIAN LED Perimeter Ribbon,
 * Floodlight Towers, and East Pavilion Basketball/Volleyball Plaza.
 */
export function buildArenaRealm(): ArenaRealmHandle {
  const group = new THREE.Group();
  group.name = 'Realm_ARENA';

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends THREE.BufferGeometry | THREE.Material | THREE.Texture>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const hybridPbr = createHybridStadiumTurfPBR(1024);
  const bballPbr = createBasketballCourtPBR(1024);
  const vbSynthPbr = createVolleyballCourtPBR(512, 'synthetic');
  const vbNetTex = createVolleyballNetTexture(256);
  disposables.push(
    hybridPbr.map,
    hybridPbr.bumpMap,
    hybridPbr.roughnessMap,
    bballPbr.map,
    bballPbr.bumpMap,
    bballPbr.roughnessMap,
    vbSynthPbr.map,
    vbSynthPbr.bumpMap,
    vbSynthPbr.roughnessMap,
    vbNetTex
  );

  const ledRibbon = new LiveLedRibbon();
  disposables.push(ledRibbon);

  const concreteMat = track(
    new THREE.MeshStandardMaterial({
      color: '#1c2433',
      roughness: 0.72,
      metalness: 0.22,
    })
  );
  const brushedSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: '#334155',
      roughness: 0.34,
      metalness: 0.84,
    })
  );
  const whiteTrussMat = track(
    new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.32,
      metalness: 0.58,
    })
  );
  const seatSlateNavy = track(new THREE.MeshStandardMaterial({ color: '#142033', roughness: 0.65 }));
  const seatTerracotta = track(new THREE.MeshStandardMaterial({ color: '#9e4a36', roughness: 0.65 }));

  const pitchY = 4.22;
  const centerZ = -222;

  // 1. Illuminated Steel & Concrete Players' Tunnel (warm amber entrance -> electric cyan stadium exit)
  const tunnelGroup = new THREE.Group();
  tunnelGroup.position.set(0, pitchY, -175.5);
  group.add(tunnelGroup);

  const tunnelFloor = new THREE.Mesh(track(new THREE.BoxGeometry(8.4, 0.25, 30)), brushedSteelMat);
  tunnelFloor.position.y = 0.08;
  tunnelFloor.receiveShadow = true;
  tunnelGroup.add(tunnelFloor);

  for (const sx of [-4.2, 4.2]) {
    const wall = new THREE.Mesh(track(new THREE.BoxGeometry(0.8, 5.8, 30)), concreteMat);
    wall.position.set(sx, 2.9, 0);
    wall.castShadow = true;
    wall.receiveShadow = true;
    tunnelGroup.add(wall);
  }
  const ceiling = new THREE.Mesh(track(new THREE.BoxGeometry(9.2, 0.8, 30)), concreteMat);
  ceiling.position.set(0, 6.0, 0);
  ceiling.castShadow = true;
  tunnelGroup.add(ceiling);

  const amberColor = new THREE.Color('#f59e0b');
  const cyanColor = new THREE.Color('#38bdf8');

  // 9 ribs progressing smoothly from warm amber (z=+13 entrance) to crisp electric cyan (z=-13 exit)
  for (let i = 0; i < 9; i++) {
    const rz = 13 - i * 3.25;
    const mixFactor = i / 8;
    const ribCol = amberColor.clone().lerp(cyanColor, mixFactor);
    const ribMat = track(
      new THREE.MeshStandardMaterial({
        color: ribCol,
        emissive: ribCol,
        emissiveIntensity: 2.1,
        roughness: 0.2,
      })
    );

    const topBar = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.16, 0.24)), ribMat);
    topBar.position.set(0, 5.52, rz);
    tunnelGroup.add(topBar);

    for (const sx of [-3.74, 3.74]) {
      const sideBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 4.4, 0.2)), ribMat);
      sideBar.position.set(sx, 2.8, rz);
      tunnelGroup.add(sideBar);
    }
  }

  const cyanStripMat = track(
    new THREE.MeshStandardMaterial({
      color: '#a5f3fc',
      emissive: '#38bdf8',
      emissiveIntensity: 2.0,
      roughness: 0.2,
    })
  );
  const amberStripMat = track(
    new THREE.MeshStandardMaterial({
      color: '#fde68a',
      emissive: '#f59e0b',
      emissiveIntensity: 1.8,
      roughness: 0.2,
    })
  );

  const portalGlow = new THREE.Mesh(track(new THREE.BoxGeometry(8.8, 0.3, 0.4)), cyanStripMat);
  portalGlow.position.set(0, 5.75, -14.8);
  tunnelGroup.add(portalGlow);

  // 2. Hybrid Championship Stadium Ground
  const hybridMat = track(
    new THREE.MeshStandardMaterial({
      map: hybridPbr.map,
      bumpMap: hybridPbr.bumpMap,
      bumpScale: 0.03,
      roughnessMap: hybridPbr.roughnessMap,
      roughness: 0.84,
    })
  );
  const hybridField = new THREE.Mesh(track(new THREE.PlaneGeometry(52, 62)), hybridMat);
  hybridField.rotation.x = -Math.PI / 2;
  hybridField.position.set(0, pitchY + 0.045, centerZ);
  hybridField.receiveShadow = true;
  group.add(hybridField);

  const apron = new THREE.Mesh(
    track(new THREE.CircleGeometry(31.5, 64)),
    track(new THREE.MeshStandardMaterial({ color: '#7a372e', roughness: 0.84 }))
  );
  apron.rotation.x = -Math.PI / 2;
  apron.scale.set(0.92, 1.12, 1);
  apron.position.set(0, pitchY + 0.015, centerZ);
  apron.receiveShadow = true;
  group.add(apron);

  const boundaryRope = new THREE.Mesh(
    track(new THREE.TorusGeometry(24.8, 0.09, 8, 64)),
    track(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 }))
  );
  boundaryRope.rotation.x = Math.PI / 2;
  boundaryRope.scale.set(0.92, 1.12, 1);
  boundaryRope.position.set(0, pitchY + 0.1, centerZ);
  group.add(boundaryRope);

  const stumpMat = track(new THREE.MeshStandardMaterial({ color: '#f3d18a', roughness: 0.35 }));
  const bailMat = track(new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.3 }));
  for (const endDir of [-1, 1]) {
    const sz = centerZ + endDir * 5.6;
    for (const sx of [-0.14, 0, 0.14]) {
      const stump = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 8)), stumpMat);
      stump.position.set(sx, pitchY + 0.4, sz);
      stump.castShadow = true;
      group.add(stump);
    }
    const bail = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.035, 0.035)), bailMat);
    bail.position.set(0, pitchY + 0.77, sz);
    group.add(bail);
  }

  const postMat = track(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25 }));
  const netMat = track(
    new THREE.MeshBasicMaterial({ color: '#cbd5e1', wireframe: true, transparent: true, opacity: 0.38 })
  );
  for (const dir of [-1, 1]) {
    const gz = centerZ + dir * 25.4;
    const goalGroup = new THREE.Group();
    goalGroup.position.set(0, pitchY + 0.05, gz);
    if (dir === -1) goalGroup.rotation.y = Math.PI;

    const frame = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.3, 0, 0),
      new THREE.Vector3(-3.3, 2.2, 0),
      new THREE.Vector3(3.3, 2.2, 0),
      new THREE.Vector3(3.3, 0, 0),
    ]);
    const goalMesh = new THREE.Mesh(track(new THREE.TubeGeometry(frame, 24, 0.085, 8, false)), postMat);
    goalMesh.castShadow = true;
    goalGroup.add(goalMesh);

    const net = new THREE.Mesh(track(new THREE.BoxGeometry(6.5, 2.15, 1.5)), netMat);
    net.position.set(0, 1.08, 0.8);
    goalGroup.add(net);
    group.add(goalGroup);
  }

  const flagMeshes: THREE.Mesh[] = [];
  const flagMat = track(new THREE.MeshStandardMaterial({ color: '#38bdf8', side: THREE.DoubleSide }));
  for (const fx of [-17.1, 17.1]) {
    for (const fz of [centerZ - 25.4, centerZ + 25.4]) {
      const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 8)), postMat);
      pole.position.set(fx, pitchY + 0.8, fz);
      group.add(pole);

      const flag = new THREE.Mesh(track(new THREE.PlaneGeometry(0.6, 0.4, 4, 2)), flagMat);
      flag.position.set(fx + 0.3, pitchY + 1.38, fz);
      group.add(flag);
      flagMeshes.push(flag);
    }
  }

  // East Court Plaza: Floodlit Basketball Court
  const bbGroup = new THREE.Group();
  bbGroup.position.set(64, pitchY, -206);
  group.add(bbGroup);

  const bbPad = new THREE.Mesh(track(new THREE.BoxGeometry(20, 0.24, 32)), concreteMat);
  bbPad.position.y = -0.04;
  bbPad.receiveShadow = true;
  bbGroup.add(bbPad);

  const bbCourtMat = track(
    new THREE.MeshStandardMaterial({
      map: bballPbr.map,
      bumpMap: bballPbr.bumpMap,
      bumpScale: 0.02,
      roughnessMap: bballPbr.roughnessMap,
      roughness: 0.56,
    })
  );
  const bbCourt = new THREE.Mesh(track(new THREE.PlaneGeometry(18, 30)), bbCourtMat);
  bbCourt.rotation.x = -Math.PI / 2;
  bbCourt.position.y = 0.09;
  bbCourt.receiveShadow = true;
  bbGroup.add(bbCourt);

  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#e0f2fe',
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.35,
    })
  );
  const rimMat = track(new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.3, metalness: 0.6 }));
  const nylonNetMat = track(
    new THREE.MeshBasicMaterial({ color: '#f8fafc', wireframe: true, transparent: true, opacity: 0.75 })
  );
  const shotClockMat = track(
    new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 1.8 })
  );

  for (const dir of [-1, 1]) {
    const hoop = new THREE.Group();
    hoop.position.set(0, 0.09, dir * 13.8);
    if (dir === 1) hoop.rotation.y = Math.PI;

    const base = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.9, 1.6)), brushedSteelMat);
    base.position.set(0, 0.45, -0.8);
    hoop.add(base);

    const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 3.3, 0.26)), brushedSteelMat);
    post.position.set(0, 1.65, -0.6);
    post.castShadow = true;
    hoop.add(post);

    const arm = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.22, 1.45)), brushedSteelMat);
    arm.position.set(0, 3.15, 0.1);
    hoop.add(arm);

    const backboard = new THREE.Mesh(track(new THREE.BoxGeometry(1.85, 1.15, 0.06)), glassMat);
    backboard.position.set(0, 3.25, 0.85);
    hoop.add(backboard);

    const rim = new THREE.Mesh(track(new THREE.TorusGeometry(0.25, 0.03, 8, 20)), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 2.95, 1.12);
    hoop.add(rim);

    const hoopNet = new THREE.Mesh(track(new THREE.CylinderGeometry(0.23, 0.14, 0.42, 10, 2, true)), nylonNetMat);
    hoopNet.position.set(0, 2.74, 1.12);
    hoop.add(hoopNet);

    const shotClock = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.32, 0.18)), shotClockMat);
    shotClock.position.set(0, 4.02, 0.85);
    hoop.add(shotClock);

    bbGroup.add(hoop);
  }

  for (const bz of [-5.2, 5.2]) {
    const bench = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.48, 4.8)), brushedSteelMat);
    bench.position.set(9.8, 0.32, bz);
    bbGroup.add(bench);
  }
  for (const ex of [-9.5, 9.5]) {
    const strip = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.08, 30.5)), amberStripMat);
    strip.position.set(ex, 0.12, 0);
    bbGroup.add(strip);
  }
  const plazaLight = new THREE.PointLight('#ffe7c2', 55, 48, 1.6);
  plazaLight.position.set(0, 14, 0);
  bbGroup.add(plazaLight);

  // Adjacent Floodlit Volleyball Court
  const vbArena = new THREE.Group();
  vbArena.position.set(64, pitchY, -240);
  group.add(vbArena);

  const vbPad = new THREE.Mesh(track(new THREE.BoxGeometry(15.5, 0.24, 24.5)), concreteMat);
  vbPad.position.y = -0.04;
  vbPad.receiveShadow = true;
  vbArena.add(vbPad);

  const vbMat = track(
    new THREE.MeshStandardMaterial({
      map: vbSynthPbr.map,
      bumpMap: vbSynthPbr.bumpMap,
      bumpScale: 0.02,
      roughnessMap: vbSynthPbr.roughnessMap,
      roughness: 0.58,
    })
  );
  const vbFloor = new THREE.Mesh(track(new THREE.PlaneGeometry(13.5, 22.0)), vbMat);
  vbFloor.rotation.x = -Math.PI / 2;
  vbFloor.position.y = 0.09;
  vbFloor.receiveShadow = true;
  vbArena.add(vbFloor);

  for (const ex of [-7.5, 7.5]) {
    const strip = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.08, 22.4)), cyanStripMat);
    strip.position.set(ex, 0.12, 0);
    vbArena.add(strip);
  }

  for (const sx of [-5.2, 5.2]) {
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.07, 2.55, 10)), whiteTrussMat);
    post.position.set(sx, 1.32, 0);
    vbArena.add(post);

    const ant = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 1.8, 6)), rimMat);
    ant.position.set(sx * 0.9, 2.35, 0);
    vbArena.add(ant);
  }

  const vbNet = new THREE.Mesh(
    track(new THREE.PlaneGeometry(9.6, 1.05)),
    track(
      new THREE.MeshStandardMaterial({
        map: vbNetTex,
        transparent: true,
        alphaTest: 0.2,
        side: THREE.DoubleSide,
        roughness: 0.6,
      })
    )
  );
  vbNet.position.set(0, 2.02, 0);
  vbArena.add(vbNet);

  const vbRef = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 1.9, 0.85)), brushedSteelMat);
  vbRef.position.set(-6.1, 1.0, 0.5);
  vbArena.add(vbRef);

  const vbLight = new THREE.PointLight('#bae6fd', 45, 42, 1.6);
  vbLight.position.set(0, 12, 0);
  vbArena.add(vbLight);

  // 3. 360° Glowing Animated 3D MERIDIAN LED Perimeter Ribbon
  const ledMat = track(
    new THREE.MeshStandardMaterial({
      map: ledRibbon.texture,
      emissive: '#ffffff',
      emissiveMap: ledRibbon.texture,
      emissiveIntensity: 1.55,
      roughness: 0.3,
      side: THREE.DoubleSide,
    })
  );

  const ledSides: Array<{ w: number; x: number; z: number; ry: number }> = [
    { w: 62, x: -26.5, z: centerZ, ry: Math.PI / 2 },
    { w: 62, x: 26.5, z: centerZ, ry: -Math.PI / 2 },
    { w: 53, x: 0, z: centerZ - 31.0, ry: 0 },
    { w: 21.0, x: -16.0, z: centerZ + 31.0, ry: Math.PI },
    { w: 21.0, x: 16.0, z: centerZ + 31.0, ry: Math.PI },
  ];
  for (const s of ledSides) {
    const board = new THREE.Mesh(track(new THREE.PlaneGeometry(s.w, 1.25)), ledMat);
    board.position.set(s.x, pitchY + 0.65, s.z);
    board.rotation.y = s.ry;
    group.add(board);
  }

  // 4. Multi-Tiered Stadium Seating (Deep Slate Navy, Muted Terracotta, Brushed Steel)
  const wedgeGeom = track(new THREE.BoxGeometry(5.6, 1.4, 3.6));
  const segments = 42;

  for (let i = 0; i < segments; i++) {
    const ang = (i / segments) * Math.PI * 2;
    const rxBase = 29.5;
    const rzBase = 35.5;
    const px = Math.cos(ang) * rxBase;
    const pz = centerZ + Math.sin(ang) * rzBase;

    const isTunnelMouth = pz > centerZ + 28 && Math.abs(px) < 5.6;
    if (isTunnelMouth) continue;

    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);

    for (let tier = 0; tier < 6; tier++) {
      const rOffset = tier * 3.1;
      const sx = Math.cos(ang) * (rxBase + rOffset);
      const sz = centerZ + Math.sin(ang) * (rzBase + rOffset);
      const sy = pitchY + 1.4 + tier * 2.25;

      const tierMat =
        tier === 3 ? seatTerracotta : tier % 2 === 0 ? seatSlateNavy : brushedSteelMat;
      const step = new THREE.Mesh(wedgeGeom, tierMat);
      step.position.set(sx, sy, sz);
      step.lookAt(0, sy, centerZ);
      step.castShadow = true;
      step.receiveShadow = true;
      group.add(step);
    }

    if (i % 2 === 0) {
      const outerX = dirX * (rxBase + 16.5);
      const outerZ = centerZ + dirZ * (rzBase + 16.5);
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.55, 19.5, 10)), concreteMat);
      col.position.set(outerX, pitchY + 9.5, outerZ);
      col.castShadow = true;
      group.add(col);

      const trussCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(outerX, pitchY + 17.5, outerZ),
        new THREE.Vector3(dirX * (rxBase + 12.5), pitchY + 23.2, centerZ + dirZ * (rzBase + 12.5)),
        new THREE.Vector3(dirX * (rxBase + 1.5), pitchY + 24.4, centerZ + dirZ * (rzBase + 1.5)),
      ]);
      const truss = new THREE.Mesh(track(new THREE.TubeGeometry(trussCurve, 12, 0.34, 8, false)), whiteTrussMat);
      truss.castShadow = true;
      group.add(truss);
    }
  }

  const roofRing = new THREE.Mesh(track(new THREE.TorusGeometry(31.5, 0.52, 10, 64)), whiteTrussMat);
  roofRing.rotation.x = Math.PI / 2;
  roofRing.scale.set(0.95, 1.15, 1);
  roofRing.position.set(0, pitchY + 24.2, centerZ);
  group.add(roofRing);

  // 5. Floodlight Masts + Volumetric Cones
  const coneGeom = track(new THREE.ConeGeometry(16, 44, 28, 1, true));
  coneGeom.translate(0, -22, 0);
  coneGeom.rotateX(Math.PI / 2);

  const volBeamMat = track(createVolumetricBeamMaterial('#b8d9ff', 0.14));
  const floodHeadMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#e8f3ff',
      emissiveIntensity: 3.5,
    })
  );

  const towerPositions: Array<[number, number]> = [
    [-38, centerZ - 29],
    [38, centerZ - 29],
    [-38, centerZ + 29],
    [38, centerZ + 29],
  ];

  for (const [tx, tz] of towerPositions) {
    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.85, 32, 10)), brushedSteelMat);
    mast.position.set(tx, pitchY + 16, tz);
    mast.castShadow = true;
    group.add(mast);

    const head = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 2.4, 0.9)), floodHeadMat);
    head.position.set(tx, pitchY + 32.5, tz);
    head.lookAt(0, pitchY + 1.0, centerZ);
    group.add(head);

    const beam = new THREE.Mesh(coneGeom, volBeamMat);
    beam.position.set(tx, pitchY + 32.2, tz);
    beam.lookAt(0, pitchY + 0.5, centerZ);
    group.add(beam);

    const floodLight = new THREE.PointLight('#d9ebff', 140, 85, 1.5);
    floodLight.position.set(tx * 0.72, pitchY + 25, centerZ + (tz - centerZ) * 0.72);
    group.add(floodLight);
  }

  // 6. Crowd Camera-Flash Sparkles
  const flashCount = 240;
  const flashPos = new Float32Array(flashCount * 3);
  const flashPhase = new Float32Array(flashCount);
  for (let i = 0; i < flashCount; i++) {
    const a = (i / flashCount) * Math.PI * 2 + (i % 7) * 0.12;
    const tierR = (i % 6) * 2.9;
    flashPos[i * 3] = Math.cos(a) * (29.5 + tierR);
    flashPos[i * 3 + 1] = pitchY + 2.4 + (i % 6) * 2.25;
    flashPos[i * 3 + 2] = centerZ + Math.sin(a) * (35.5 + tierR);
    flashPhase[i] = i * 1.73;
  }
  const flashGeom = track(new THREE.BufferGeometry());
  flashGeom.setAttribute('position', new THREE.BufferAttribute(flashPos, 3));
  flashGeom.setAttribute('aPhase', new THREE.BufferAttribute(flashPhase, 1));

  const flashMat = track(
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        attribute float aPhase;
        varying float vPhase;
        void main() {
          vPhase = aPhase;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(70.0 / max(1.0, -mv.z), 1.8, 5.5);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying float vPhase;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float pulse = pow(max(0.0, sin(uTime * 3.8 + vPhase * 11.0)), 14.0);
          float alpha = smoothstep(0.5, 0.0, d) * (0.15 + pulse * 0.95);
          gl_FragColor = vec4(vec3(1.0, 0.96, 0.9), alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  group.add(new THREE.Points(flashGeom, flashMat));

  // 7. Broadcast Camera Drones
  const drones: THREE.Group[] = [];
  for (let d = 0; d < 2; d++) {
    const drone = new THREE.Group();
    const body = new THREE.Mesh(track(new THREE.SphereGeometry(0.45, 12, 12)), brushedSteelMat);
    drone.add(body);
    const ring = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.75, 0.06, 8, 24)),
      d === 0 ? cyanStripMat : amberStripMat
    );
    ring.rotation.x = Math.PI / 2;
    drone.add(ring);
    group.add(drone);
    drones.push(drone);
  }

  const update = (delta: number, elapsed: number): void => {
    ledRibbon.update(delta);
    flashMat.uniforms.uTime.value = elapsed;

    flagMeshes.forEach((f, i) => {
      f.rotation.y = Math.sin(elapsed * 4.5 + i) * 0.25;
    });

    drones.forEach((drone, i) => {
      const a = elapsed * 0.35 + i * Math.PI;
      drone.position.set(
        Math.cos(a) * 19,
        pitchY + 19.5 + Math.sin(elapsed * 1.4 + i) * 0.8,
        centerZ + Math.sin(a) * 23
      );
      drone.lookAt(0, pitchY + 1, centerZ);
    });
  };

  const setLedHeadline = (headline: string): void => {
    ledRibbon.setHeadline(headline);
  };

  const dispose = (): void => {
    for (const d of disposables) d.dispose();
  };

  return { group, setLedHeadline, update, dispose };
}
