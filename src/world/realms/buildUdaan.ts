import * as THREE from 'three';
import { createStadiumTurfPBR, LiveLedRibbon } from '../pbrTextures';

export interface UdaanRealmHandle {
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
 * Builds REALM 03 — UDAAN:
 * Illuminated Concrete & Steel Players' Tunnel -> Multi-tiered International Stadium Bowl,
 * mowed emerald Football Pitch, 360° Live LED Perimeter Ribbon, Cantilevered Roof Arches,
 * 4 Floodlight Towers with Volumetric Cones, Crowd Flash Sparkles, and Broadcast Drones.
 */
export function buildUdaanRealm(): UdaanRealmHandle {
  const group = new THREE.Group();
  group.name = 'Realm_UDAAN';

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends THREE.BufferGeometry | THREE.Material | THREE.Texture>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const turfPbr = createStadiumTurfPBR(1024);
  disposables.push(turfPbr.map, turfPbr.bumpMap, turfPbr.roughnessMap);

  const ledRibbon = new LiveLedRibbon();
  disposables.push(ledRibbon);

  const concreteMat = track(
    new THREE.MeshStandardMaterial({
      color: '#252d3b',
      roughness: 0.78,
      metalness: 0.14,
    })
  );
  const darkSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: '#192130',
      roughness: 0.36,
      metalness: 0.82,
    })
  );
  const whiteTrussMat = track(
    new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      roughness: 0.32,
      metalness: 0.55,
    })
  );
  const seatMatA = track(new THREE.MeshStandardMaterial({ color: '#1b355e', roughness: 0.65 }));
  const seatMatB = track(new THREE.MeshStandardMaterial({ color: '#b83925', roughness: 0.65 }));

  const pitchY = 4.22;
  const centerZ = -222;

  // 1. Illuminated Concrete & Steel Stadium Players' Tunnel (z = -161 to -190, floor y = 4.22)
  const tunnelGroup = new THREE.Group();
  tunnelGroup.position.set(0, pitchY, -175.5);
  group.add(tunnelGroup);

  const tunnelFloor = new THREE.Mesh(track(new THREE.BoxGeometry(8.4, 0.25, 30)), darkSteelMat);
  tunnelFloor.position.y = 0.08;
  tunnelFloor.receiveShadow = true;
  tunnelGroup.add(tunnelFloor);

  // Side walls & roof slab framing clean 7.6m wide x 5.4m high bore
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

  // Overhead and sidewall luminous LED ribs inside tunnel
  const stripMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ff9068',
      emissive: '#ff5e3a',
      emissiveIntensity: 2.2,
      roughness: 0.2,
    })
  );
  const cyanStripMat = track(
    new THREE.MeshStandardMaterial({
      color: '#a5f3fc',
      emissive: '#38bdf8',
      emissiveIntensity: 1.9,
      roughness: 0.2,
    })
  );

  for (let i = 0; i < 9; i++) {
    const rz = -13 + i * 3.25;
    const topBar = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.16, 0.24)), i % 2 === 0 ? stripMat : cyanStripMat);
    topBar.position.set(0, 5.52, rz);
    tunnelGroup.add(topBar);

    for (const sx of [-3.74, 3.74]) {
      const sideBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 4.4, 0.2)), stripMat);
      sideBar.position.set(sx, 2.8, rz);
      tunnelGroup.add(sideBar);
    }
  }

  // Dramatic illuminated Portal Frame at Tunnel Exit (z = -190)
  const portalGlow = new THREE.Mesh(track(new THREE.BoxGeometry(8.8, 0.3, 0.4)), cyanStripMat);
  portalGlow.position.set(0, 5.75, -14.8);
  tunnelGroup.add(portalGlow);

  // 2. Broadcast Emerald Football Pitch (center: 0, 4.22, -222)
  const pitchMat = track(
    new THREE.MeshStandardMaterial({
      map: turfPbr.map,
      bumpMap: turfPbr.bumpMap,
      bumpScale: 0.03,
      roughnessMap: turfPbr.roughnessMap,
      roughness: 0.82,
    })
  );
  const pitch = new THREE.Mesh(track(new THREE.PlaneGeometry(38, 54)), pitchMat);
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.set(0, pitchY + 0.04, centerZ);
  pitch.receiveShadow = true;
  group.add(pitch);

  // Surrounding athletics track apron around pitch
  const apron = new THREE.Mesh(
    track(new THREE.CircleGeometry(31.5, 64)),
    track(new THREE.MeshStandardMaterial({ color: '#6b2727', roughness: 0.84 }))
  );
  apron.rotation.x = -Math.PI / 2;
  apron.scale.set(0.92, 1.12, 1);
  apron.position.set(0, pitchY + 0.015, centerZ);
  apron.receiveShadow = true;
  group.add(apron);

  // 3D Goalposts at both pitch ends
  const postMat = track(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25 }));
  const netMat = track(
    new THREE.MeshBasicMaterial({ color: '#cbd5e1', wireframe: true, transparent: true, opacity: 0.38 })
  );
  for (const dir of [-1, 1]) {
    const gz = centerZ + dir * 24.4;
    const goalGroup = new THREE.Group();
    goalGroup.position.set(0, pitchY + 0.04, gz);
    if (dir === -1) goalGroup.rotation.y = Math.PI;

    const frame = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.3, 0, 0),
      new THREE.Vector3(-3.3, 2.2, 0),
      new THREE.Vector3(3.3, 2.2, 0),
      new THREE.Vector3(3.3, 0, 0),
    ]);
    const goalMesh = new THREE.Mesh(track(new THREE.TubeGeometry(frame, 24, 0.09, 8, false)), postMat);
    goalMesh.castShadow = true;
    goalGroup.add(goalMesh);

    const net = new THREE.Mesh(track(new THREE.BoxGeometry(6.5, 2.15, 1.6)), netMat);
    net.position.set(0, 1.08, 0.85);
    goalGroup.add(net);
    group.add(goalGroup);
  }

  // Fluttering Corner Flags
  const flagMeshes: THREE.Mesh[] = [];
  const flagMat = track(new THREE.MeshStandardMaterial({ color: '#ff5e3a', side: THREE.DoubleSide }));
  for (const fx of [-16.8, 16.8]) {
    for (const fz of [centerZ - 24.2, centerZ + 24.2]) {
      const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 8)), postMat);
      pole.position.set(fx, pitchY + 0.8, fz);
      group.add(pole);

      const flag = new THREE.Mesh(track(new THREE.PlaneGeometry(0.65, 0.42, 4, 2)), flagMat);
      flag.position.set(fx + 0.32, pitchY + 1.42, fz);
      group.add(flag);
      flagMeshes.push(flag);
    }
  }

  // 3. 360° Glowing Animated 3D LED Perimeter Boards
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

  // Build LED perimeter boards along pitch sidelines, north goal end, and south wings (tunnel gap preserved!)
  const ledSides: Array<{ w: number; x: number; z: number; ry: number }> = [
    { w: 58, x: -21.2, z: centerZ, ry: Math.PI / 2 },
    { w: 58, x: 21.2, z: centerZ, ry: -Math.PI / 2 },
    { w: 42.4, x: 0, z: centerZ - 29.0, ry: 0 },
    { w: 16.5, x: -12.9, z: centerZ + 29.0, ry: Math.PI },
    { w: 16.5, x: 12.9, z: centerZ + 29.0, ry: Math.PI },
  ];
  for (const s of ledSides) {
    const board = new THREE.Mesh(track(new THREE.PlaneGeometry(s.w, 1.25)), ledMat);
    board.position.set(s.x, pitchY + 0.65, s.z);
    board.rotation.y = s.ry;
    group.add(board);
  }

  // 4. Multi-Tiered Sweeping Stadium Seating Bowl + Cantilevered White-Steel Roof Trusses
  const wedgeGeom = track(new THREE.BoxGeometry(5.6, 1.4, 3.6));
  const roofCurveMat = whiteTrussMat;
  const segments = 42;

  for (let i = 0; i < segments; i++) {
    const ang = (i / segments) * Math.PI * 2;
    const rxBase = 28.5;
    const rzBase = 34.5;
    const px = Math.cos(ang) * rxBase;
    const pz = centerZ + Math.sin(ang) * rzBase;

    // Leave clean opening at South Players' Tunnel exit
    const isTunnelMouth = pz > centerZ + 28 && Math.abs(px) < 5.6;
    if (isTunnelMouth) continue;

    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);

    for (let tier = 0; tier < 6; tier++) {
      const rOffset = tier * 3.1;
      const sx = Math.cos(ang) * (rxBase + rOffset);
      const sz = centerZ + Math.sin(ang) * (rzBase + rOffset);
      const sy = pitchY + 1.4 + tier * 2.25;

      const step = new THREE.Mesh(wedgeGeom, tier % 2 === 0 ? seatMatA : (tier === 3 ? seatMatB : concreteMat));
      step.position.set(sx, sy, sz);
      step.lookAt(0, sy, centerZ);
      step.castShadow = true;
      step.receiveShadow = true;
      group.add(step);
    }

    // Exterior concrete stadium facade columns every 2nd wedge
    if (i % 2 === 0) {
      const outerX = dirX * (rxBase + 16.5);
      const outerZ = centerZ + dirZ * (rzBase + 16.5);
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.55, 19.5, 10)), concreteMat);
      col.position.set(outerX, pitchY + 9.5, outerZ);
      col.castShadow = true;
      group.add(col);

      // Sweeping cantilevered steel roof truss curving up and inward over the stands
      const trussCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(outerX, pitchY + 17.5, outerZ),
        new THREE.Vector3(dirX * (rxBase + 12.5), pitchY + 23.2, centerZ + dirZ * (rzBase + 12.5)),
        new THREE.Vector3(dirX * (rxBase + 1.5), pitchY + 24.4, centerZ + dirZ * (rzBase + 1.5)),
      ]);
      const truss = new THREE.Mesh(track(new THREE.TubeGeometry(trussCurve, 12, 0.34, 8, false)), roofCurveMat);
      truss.castShadow = true;
      group.add(truss);
    }
  }

  // Stadium Roof Tension Halo Ring (leaves huge sky oculus for VIJAY ascent!)
  const roofRing = new THREE.Mesh(track(new THREE.TorusGeometry(31.5, 0.52, 10, 64)), whiteTrussMat);
  roofRing.rotation.x = Math.PI / 2;
  roofRing.scale.set(0.95, 1.15, 1);
  roofRing.position.set(0, pitchY + 24.2, centerZ);
  group.add(roofRing);

  // 5. Four Towering Steel Floodlight Masts + Custom GLSL Volumetric Light Cones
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
    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.85, 32, 10)), darkSteelMat);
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

    // Real PointLight illuminating twilight turf
    const floodLight = new THREE.PointLight('#d9ebff', 140, 85, 1.5);
    floodLight.position.set(tx * 0.72, pitchY + 25, centerZ + (tz - centerZ) * 0.72);
    group.add(floodLight);
  }

  // 6. Crowd Camera-Flash Sparkles across the Twilight Stands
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
  const crowdFlashes = new THREE.Points(flashGeom, flashMat);
  group.add(crowdFlashes);

  // 7. Two Illuminated Broadcast Camera Drones hovering inside upper stadium rim
  const drones: THREE.Group[] = [];
  for (let d = 0; d < 2; d++) {
    const drone = new THREE.Group();
    const body = new THREE.Mesh(track(new THREE.SphereGeometry(0.45, 12, 12)), darkSteelMat);
    drone.add(body);
    const ring = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.75, 0.06, 8, 24)),
      d === 0 ? cyanStripMat : stripMat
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
      drone.position.set(Math.cos(a) * 19, pitchY + 19.5 + Math.sin(elapsed * 1.4 + i) * 0.8, centerZ + Math.sin(a) * 23);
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
