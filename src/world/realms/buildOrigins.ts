import * as THREE from 'three';
import { createRakedEarthPBR, createSandstonePBR } from '../pbrTextures';
import { getPromenadeX, getTerrainHeight } from '../terrain';

export interface OriginsRealmHandle {
  group: THREE.Group;
  update: (elapsed: number) => void;
  dispose: () => void;
}

function createStrategyPieceGeometry(kind: 'king' | 'queen' | 'rook' | 'knight'): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  if (kind === 'king') {
    pts.push(
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.42, 0.0),
      new THREE.Vector2(0.4, 0.16),
      new THREE.Vector2(0.28, 0.28),
      new THREE.Vector2(0.2, 0.85),
      new THREE.Vector2(0.32, 1.12),
      new THREE.Vector2(0.18, 1.24),
      new THREE.Vector2(0.26, 1.48),
      new THREE.Vector2(0.08, 1.72),
      new THREE.Vector2(0.0, 1.76)
    );
  } else if (kind === 'queen') {
    pts.push(
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.39, 0.0),
      new THREE.Vector2(0.36, 0.14),
      new THREE.Vector2(0.22, 0.3),
      new THREE.Vector2(0.18, 0.92),
      new THREE.Vector2(0.28, 1.16),
      new THREE.Vector2(0.33, 1.38),
      new THREE.Vector2(0.14, 1.48),
      new THREE.Vector2(0.0, 1.62)
    );
  } else if (kind === 'rook') {
    pts.push(
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.38, 0.0),
      new THREE.Vector2(0.35, 0.15),
      new THREE.Vector2(0.24, 0.28),
      new THREE.Vector2(0.22, 0.95),
      new THREE.Vector2(0.31, 1.1),
      new THREE.Vector2(0.31, 1.3),
      new THREE.Vector2(0.22, 1.3),
      new THREE.Vector2(0.22, 1.18),
      new THREE.Vector2(0.0, 1.18)
    );
  } else {
    pts.push(
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.36, 0.0),
      new THREE.Vector2(0.34, 0.14),
      new THREE.Vector2(0.21, 0.3),
      new THREE.Vector2(0.24, 0.72),
      new THREE.Vector2(0.18, 1.12),
      new THREE.Vector2(0.28, 1.3),
      new THREE.Vector2(0.12, 1.46),
      new THREE.Vector2(0.0, 1.48)
    );
  }
  return new THREE.LatheGeometry(pts, 20);
}

/**
 * Builds ZONE 01 — ORIGINS:
 * Sandstone Stepwell reflecting pool, floating Bronze & Gold Meridian Compass Ring
 * framed between the columns, copper braziers, circular raked clay grappling ring,
 * 8x8 stone tactical courtyard, precision archery monolith, and carved stone route markers.
 */
export function buildOriginsRealm(): OriginsRealmHandle {
  const group = new THREE.Group();
  group.name = 'Realm_ORIGINS';

  const disposables: Array<{ dispose: () => void }> = [];
  const fireLights: Array<{ light: THREE.PointLight; flame: THREE.Mesh; phase: number; baseY: number }> = [];

  const sandstone = createSandstonePBR(512, 2, 2);
  const sandstoneFine = createSandstonePBR(512, 1, 1);
  const rakedClay = createRakedEarthPBR(512);
  disposables.push(
    sandstone.map,
    sandstone.bumpMap,
    sandstone.roughnessMap,
    sandstoneFine.map,
    sandstoneFine.bumpMap,
    sandstoneFine.roughnessMap,
    rakedClay.map,
    rakedClay.bumpMap,
    rakedClay.roughnessMap
  );

  const stoneMat = new THREE.MeshStandardMaterial({
    map: sandstone.map,
    bumpMap: sandstone.bumpMap,
    bumpScale: 0.06,
    roughnessMap: sandstone.roughnessMap,
    roughness: 0.86,
    metalness: 0.04,
  });
  const carvedStoneMat = new THREE.MeshStandardMaterial({
    map: sandstoneFine.map,
    bumpMap: sandstoneFine.bumpMap,
    bumpScale: 0.08,
    roughness: 0.8,
    metalness: 0.05,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: '#c9883b',
    roughness: 0.28,
    metalness: 0.88,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#f5b041',
    emissive: '#d97706',
    emissiveIntensity: 0.45,
    roughness: 0.22,
    metalness: 0.9,
  });
  const darkStoneMat = new THREE.MeshStandardMaterial({
    color: '#463327',
    roughness: 0.82,
    metalness: 0.08,
  });
  const paleStoneMat = new THREE.MeshStandardMaterial({
    color: '#dcc5a1',
    roughness: 0.74,
    metalness: 0.05,
  });
  const terracottaTrimMat = new THREE.MeshStandardMaterial({
    color: '#b85432',
    roughness: 0.72,
    metalness: 0.08,
  });
  disposables.push(
    stoneMat,
    carvedStoneMat,
    bronzeMat,
    goldMat,
    darkStoneMat,
    paleStoneMat,
    terracottaTrimMat
  );

  const track = <T extends THREE.BufferGeometry | THREE.Material>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // 1. Stepwell Terraced Ghats descending into reflecting pool
  for (let i = 0; i < 6; i++) {
    const stepW = 22 + i * 1.4;
    const stepD = 2.4;
    const stepY = 1.45 - i * 0.38;
    const stepZ = -6.5 + i * 2.1;
    const stepMesh = new THREE.Mesh(track(new THREE.BoxGeometry(stepW, 0.45, stepD)), stoneMat);
    stepMesh.position.set(0, stepY, stepZ);
    stepMesh.receiveShadow = true;
    stepMesh.castShadow = true;
    group.add(stepMesh);
  }

  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 1.8, 30)), stoneMat);
    wall.position.set(side * 12.6, 0.55, 11);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);

    const coping = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, 0.3, 30.4)), carvedStoneMat);
    coping.position.set(side * 12.6, 1.55, 11);
    coping.castShadow = true;
    coping.receiveShadow = true;
    group.add(coping);
  }

  // 2. Monumental Carved Sandstone Sanctuary Portal + Floating Meridian Compass Ring (z = +2)
  const portalArch = new THREE.Group();
  portalArch.position.set(0, 0.25, 2.0);
  group.add(portalArch);

  const pedestalPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.45, 0.0),
    new THREE.Vector2(1.42, 0.55),
    new THREE.Vector2(1.18, 0.85),
    new THREE.Vector2(1.12, 1.55),
    new THREE.Vector2(0.86, 1.85),
    new THREE.Vector2(0.0, 1.85),
  ];
  const pedGeom = track(new THREE.LatheGeometry(pedestalPts, 16));
  const shaftGeom = track(new THREE.CylinderGeometry(0.64, 0.78, 7.2, 20));
  const capitalGeom = track(new THREE.CylinderGeometry(1.15, 0.72, 0.9, 16));

  for (const side of [-1, 1]) {
    const px = side * 5.6;
    const ped = new THREE.Mesh(pedGeom, carvedStoneMat);
    ped.position.set(px, -0.4, 0);
    ped.castShadow = true;
    ped.receiveShadow = true;
    portalArch.add(ped);

    const shaft = new THREE.Mesh(shaftGeom, stoneMat);
    shaft.position.set(px, 5.0, 0);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    portalArch.add(shaft);

    for (const ringY of [2.4, 5.0, 7.6]) {
      const collar = new THREE.Mesh(track(new THREE.TorusGeometry(0.75, 0.07, 10, 24)), bronzeMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(px, ringY, 0);
      portalArch.add(collar);
    }

    const cap = new THREE.Mesh(capitalGeom, carvedStoneMat);
    cap.position.set(px, 9.0, 0);
    cap.castShadow = true;
    portalArch.add(cap);

    for (let c = 0; c < 3; c++) {
      const corbel = new THREE.Mesh(
        track(new THREE.BoxGeometry(1.4 + c * 0.5, 0.42, 1.5)),
        carvedStoneMat
      );
      corbel.position.set(px - side * (0.4 + c * 0.35), 9.55 + c * 0.42, 0);
      corbel.castShadow = true;
      portalArch.add(corbel);
    }
  }

  const lowerLintel = new THREE.Mesh(track(new THREE.BoxGeometry(14.8, 0.95, 1.85)), carvedStoneMat);
  lowerLintel.position.set(0, 10.65, 0);
  lowerLintel.castShadow = true;
  lowerLintel.receiveShadow = true;
  portalArch.add(lowerLintel);

  const upperLintel = new THREE.Mesh(track(new THREE.BoxGeometry(16.2, 0.8, 1.65)), stoneMat);
  upperLintel.position.set(0, 11.75, 0);
  upperLintel.castShadow = true;
  portalArch.add(upperLintel);

  for (let mx = -6; mx <= 6; mx += 2) {
    const med = new THREE.Mesh(track(new THREE.CylinderGeometry(0.3, 0.3, 1.92, 14)), bronzeMat);
    med.rotation.x = Math.PI / 2;
    med.position.set(mx, 10.65, 0);
    portalArch.add(med);
  }

  // Hero Sculpture: Floating Bronze & Gold Meridian Compass Ring above reflecting pool framed by columns
  const heroCompass = new THREE.Group();
  heroCompass.position.set(0, 6.1, 2.0);
  group.add(heroCompass);

  const compassOuter = new THREE.Mesh(track(new THREE.TorusGeometry(2.35, 0.085, 14, 64)), bronzeMat);
  const compassInner = new THREE.Mesh(track(new THREE.TorusGeometry(1.72, 0.065, 12, 56)), goldMat);
  compassInner.rotation.y = Math.PI / 3;
  const compassTilt = new THREE.Mesh(track(new THREE.TorusGeometry(1.25, 0.045, 10, 48)), bronzeMat);
  compassTilt.rotation.x = Math.PI / 3;

  // Cardinal bronze spire needles
  const needleVertical = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 4.9, 6)), goldMat);
  const needleSouth = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 2.4, 6)), bronzeMat);
  needleSouth.rotation.z = Math.PI;
  needleSouth.position.y = -1.2;
  needleVertical.position.y = 0.0;

  const corePrism = new THREE.Mesh(
    track(new THREE.OctahedronGeometry(0.42, 0)),
    track(
      new THREE.MeshStandardMaterial({
        color: '#fde68a',
        emissive: '#f59e0b',
        emissiveIntensity: 1.5,
        roughness: 0.15,
        metalness: 0.75,
      })
    )
  );
  corePrism.scale.set(0.85, 1.4, 0.85);
  heroCompass.add(compassOuter, compassInner, compassTilt, needleVertical, corePrism);

  // Subtle brass apex pinnacle on top of lintel
  const apexSpire = new THREE.Mesh(track(new THREE.ConeGeometry(0.55, 1.9, 8)), bronzeMat);
  apexSpire.position.set(0, 13.0, 0);
  apexSpire.castShadow = true;
  portalArch.add(apexSpire);

  // 3. Four Sculpted Stone & Burnished-Copper Fire Braziers flanking the ghats
  const brazierPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.72, 0.0),
    new THREE.Vector2(0.62, 0.25),
    new THREE.Vector2(0.35, 0.45),
    new THREE.Vector2(0.32, 1.25),
    new THREE.Vector2(0.88, 1.75),
    new THREE.Vector2(0.75, 1.85),
    new THREE.Vector2(0.2, 1.55),
    new THREE.Vector2(0.0, 1.55),
  ];
  const brazierGeom = track(new THREE.LatheGeometry(brazierPts, 16));

  const flamePlaneA = new THREE.PlaneGeometry(1.15, 1.65, 1, 1);
  const flamePlaneB = new THREE.PlaneGeometry(1.15, 1.65, 1, 1);
  flamePlaneB.rotateY(Math.PI / 2);
  const flameGeom = track(new THREE.BufferGeometry());
  const posA = flamePlaneA.attributes.position.array as Float32Array;
  const posB = flamePlaneB.attributes.position.array as Float32Array;
  const uvA = flamePlaneA.attributes.uv.array as Float32Array;
  const uvB = flamePlaneB.attributes.uv.array as Float32Array;
  const idxA = Array.from(flamePlaneA.index!.array);
  const idxB = Array.from(flamePlaneB.index!.array).map((v) => v + 4);
  flameGeom.setAttribute('position', new THREE.Float32BufferAttribute([...posA, ...posB], 3));
  flameGeom.setAttribute('uv', new THREE.Float32BufferAttribute([...uvA, ...uvB], 2));
  flameGeom.setIndex([...idxA, ...idxB]);
  flamePlaneA.dispose();
  flamePlaneB.dispose();

  const flameMat = track(
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          float sway = sin(uTime * 5.2 + uv.y * 4.5) * 0.08 * uv.y;
          p.x += sway;
          p.z += cos(uTime * 4.1 + uv.y * 3.8) * 0.06 * uv.y;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          float x = (vUv.x - 0.5) * 2.0;
          float y = vUv.y;
          float ripple = sin(y * 9.0 - uTime * 8.5) * 0.12 + sin(y * 15.0 - uTime * 13.0) * 0.06;
          float width = mix(0.68, 0.04, pow(y, 0.72));
          float dist = abs(x - ripple * y) / max(0.05, width);
          float shape = smoothstep(1.0, 0.18, dist) * smoothstep(0.0, 0.12, y) * smoothstep(1.0, 0.55, y);
          if (shape < 0.02) discard;

          float core = smoothstep(0.65, 0.0, dist) * (1.0 - y * 0.85);
          vec3 tipCol = vec3(0.84, 0.34, 0.12);
          vec3 midCol = vec3(0.98, 0.62, 0.18);
          vec3 coreCol = vec3(1.0, 0.94, 0.72);
          vec3 col = mix(tipCol, midCol, smoothstep(0.0, 0.45, shape));
          col = mix(col, coreCol, core);
          gl_FragColor = vec4(col * 1.42, shape * 0.92);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  const brazierCoords: Array<[number, number, number]> = [
    [-11.8, 1.7, 9.5],
    [11.8, 1.7, 9.5],
    [-11.8, 1.7, -3.5],
    [11.8, 1.7, -3.5],
  ];

  brazierCoords.forEach(([bx, by, bz], idx) => {
    const brazier = new THREE.Mesh(brazierGeom, carvedStoneMat);
    brazier.position.set(bx, by, bz);
    brazier.castShadow = true;
    brazier.receiveShadow = true;
    group.add(brazier);

    const emberCore = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.38, 12, 8)),
      track(new THREE.MeshBasicMaterial({ color: '#e67e22' }))
    );
    emberCore.scale.set(1, 0.45, 1);
    emberCore.position.set(bx, by + 1.56, bz);
    group.add(emberCore);

    const flame = new THREE.Mesh(flameGeom, flameMat);
    flame.position.set(bx, by + 2.28, bz);
    group.add(flame);

    const pLight = new THREE.PointLight('#f59e0b', 18, 22, 1.7);
    pLight.position.set(bx, by + 2.4, bz);
    group.add(pLight);

    fireLights.push({ light: pLight, flame, phase: idx * 1.6, baseY: by + 2.28 });
  });

  // 4. Courtyard Stone Paving Slab
  const courtSlab = new THREE.Mesh(track(new THREE.BoxGeometry(34, 0.35, 52)), stoneMat);
  courtSlab.position.set(3, 1.48, -34);
  courtSlab.receiveShadow = true;
  group.add(courtSlab);

  // 5. Circular Terracotta Grappling Ring (x = -6.2, z = -26)
  const ringArena = new THREE.Group();
  ringArena.position.set(-6.2, 1.66, -26);
  group.add(ringArena);

  const rim = new THREE.Mesh(track(new THREE.TorusGeometry(6.2, 0.48, 12, 40)), terracottaTrimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.22;
  rim.castShadow = true;
  rim.receiveShadow = true;
  ringArena.add(rim);

  const outerBench = new THREE.Mesh(track(new THREE.TorusGeometry(7.2, 0.55, 10, 40)), stoneMat);
  outerBench.rotation.x = Math.PI / 2;
  outerBench.position.y = 0.38;
  outerBench.castShadow = true;
  outerBench.receiveShadow = true;
  ringArena.add(outerBench);

  const clayDiscMat = track(
    new THREE.MeshStandardMaterial({
      map: rakedClay.map,
      bumpMap: rakedClay.bumpMap,
      bumpScale: 0.08,
      roughnessMap: rakedClay.roughnessMap,
      roughness: 0.9,
    })
  );
  const clayDisc = new THREE.Mesh(track(new THREE.CylinderGeometry(5.85, 5.85, 0.14, 36)), clayDiscMat);
  clayDisc.position.y = 0.04;
  clayDisc.receiveShadow = true;
  ringArena.add(clayDisc);

  // 6. Inlaid Sandstone Strategy Courtyard (8x8 Tactical Grid at x = +8.8, z = -34)
  const boardGroup = new THREE.Group();
  boardGroup.position.set(8.8, 1.68, -34);
  group.add(boardGroup);

  const boardBase = new THREE.Mesh(track(new THREE.BoxGeometry(11.6, 0.3, 11.6)), carvedStoneMat);
  boardBase.receiveShadow = true;
  boardBase.castShadow = true;
  boardGroup.add(boardBase);

  const sqGeom = track(new THREE.BoxGeometry(1.28, 0.08, 1.28));
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = new THREE.Mesh(sqGeom, (r + c) % 2 === 0 ? paleStoneMat : darkStoneMat);
      sq.position.set((c - 3.5) * 1.3, 0.16, (r - 3.5) * 1.3);
      sq.receiveShadow = true;
      boardGroup.add(sq);
    }
  }

  const kingG = track(createStrategyPieceGeometry('king'));
  const queenG = track(createStrategyPieceGeometry('queen'));
  const rookG = track(createStrategyPieceGeometry('rook'));
  const knightG = track(createStrategyPieceGeometry('knight'));

  const piecePlacements = [
    { geom: kingG, mat: bronzeMat, r: 1, c: 4, s: 1.35 },
    { geom: queenG, mat: bronzeMat, r: 2, c: 2, s: 1.25 },
    { geom: rookG, mat: paleStoneMat, r: 0, c: 0, s: 1.2 },
    { geom: knightG, mat: bronzeMat, r: 3, c: 5, s: 1.2 },
    { geom: kingG, mat: darkStoneMat, r: 6, c: 3, s: 1.35 },
    { geom: queenG, mat: darkStoneMat, r: 5, c: 5, s: 1.25 },
    { geom: rookG, mat: darkStoneMat, r: 7, c: 7, s: 1.2 },
    { geom: knightG, mat: paleStoneMat, r: 4, c: 2, s: 1.2 },
  ];

  for (const p of piecePlacements) {
    const piece = new THREE.Mesh(p.geom, p.mat);
    piece.position.set((p.c - 3.5) * 1.3, 0.2, (p.r - 3.5) * 1.3);
    piece.scale.setScalar(p.s);
    piece.castShadow = true;
    piece.receiveShadow = true;
    boardGroup.add(piece);
  }

  // 7. Precision Bronze Sight-Ring Monolith (x = 0, z = -54)
  const archeryGroup = new THREE.Group();
  archeryGroup.position.set(0, 1.65, -54);
  group.add(archeryGroup);

  const archPlinth = new THREE.Mesh(track(new THREE.CylinderGeometry(3.2, 3.8, 0.55, 24)), carvedStoneMat);
  archPlinth.position.y = 0.28;
  archPlinth.castShadow = true;
  archPlinth.receiveShadow = true;
  archeryGroup.add(archPlinth);

  for (const s of [-1, 1]) {
    const pillar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.42, 6.2, 16)), stoneMat);
    pillar.position.set(s * 2.3, 3.3, 0);
    pillar.rotation.z = s * 0.11;
    pillar.castShadow = true;
    archeryGroup.add(pillar);
  }

  const sightRingGroup = new THREE.Group();
  sightRingGroup.position.set(0, 4.7, 0);
  archeryGroup.add(sightRingGroup);

  const outerBronzeRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.75, 0.14, 14, 42)), bronzeMat);
  outerBronzeRing.castShadow = true;
  sightRingGroup.add(outerBronzeRing);

  const innerBronzeRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.95, 0.08, 12, 36)), goldMat);
  sightRingGroup.add(innerBronzeRing);

  const bullseye = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.24, 16, 16)),
    goldMat
  );
  sightRingGroup.add(bullseye);

  // Carved Route Monoliths framing walkway from Origins toward Grounds
  const markerGeom = track(new THREE.BoxGeometry(0.85, 2.5, 0.85));
  const capGeom = track(new THREE.BoxGeometry(1.05, 0.2, 1.05));
  for (const mz of [-18, -32, -46]) {
    for (const side of [-1, 1]) {
      const mx = getPromenadeX(mz) + side * 4.2;
      const my = getTerrainHeight(mx, mz);
      const monolith = new THREE.Group();
      monolith.position.set(mx, my, mz);

      const shaft = new THREE.Mesh(markerGeom, stoneMat);
      shaft.position.y = 1.25;
      shaft.castShadow = true;
      monolith.add(shaft);

      const bronzeCap = new THREE.Mesh(capGeom, bronzeMat);
      bronzeCap.position.y = 2.55;
      monolith.add(bronzeCap);

      group.add(monolith);
    }
  }

  // 8. Winding Carved Stone Promenade Path (Origins -> Grounds -> Arena)
  const pathPoints: THREE.Vector3[] = [];
  for (let z = -8; z >= -160; z -= 2.5) {
    const px = getPromenadeX(z);
    let py = getTerrainHeight(px, z) + 0.08;
    if (z <= -75 && z >= -97) {
      const bridgeMid = Math.max(0, 1 - Math.abs(z + 86) / 11);
      const smoothRamp = bridgeMid * bridgeMid * (3 - 2 * bridgeMid);
      py = THREE.MathUtils.lerp(getTerrainHeight(px, z) + 0.08, 3.3, smoothRamp);
    }
    pathPoints.push(new THREE.Vector3(px, py, z));
  }
  const pathCurve = new THREE.CatmullRomCurve3(pathPoints);
  const pathSamples = pathCurve.getPoints(90);
  const pPositions: number[] = [];
  const pNormals: number[] = [];
  const pUvs: number[] = [];
  const pIndices: number[] = [];
  const halfW = 1.9;

  for (let i = 0; i < pathSamples.length; i++) {
    const pt = pathSamples[i];
    const next = pathSamples[Math.min(pathSamples.length - 1, i + 1)];
    const prev = pathSamples[Math.max(0, i - 1)];
    const tangent = new THREE.Vector3().subVectors(next, prev).normalize();
    const right = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

    const L = pt.clone().addScaledVector(right, -halfW);
    const R = pt.clone().addScaledVector(right, halfW);
    pPositions.push(L.x, L.y, L.z, R.x, R.y, R.z);
    pNormals.push(0, 1, 0, 0, 1, 0);
    pUvs.push(0, i * 0.4, 1, i * 0.4);

    if (i < pathSamples.length - 1) {
      const a = i * 2;
      pIndices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const pathGeom = track(new THREE.BufferGeometry());
  pathGeom.setAttribute('position', new THREE.Float32BufferAttribute(pPositions, 3));
  pathGeom.setAttribute('normal', new THREE.Float32BufferAttribute(pNormals, 3));
  pathGeom.setAttribute('uv', new THREE.Float32BufferAttribute(pUvs, 2));
  pathGeom.setIndex(pIndices);

  const promenade = new THREE.Mesh(pathGeom, stoneMat);
  promenade.receiveShadow = true;
  group.add(promenade);

  const update = (elapsed: number): void => {
    flameMat.uniforms.uTime.value = elapsed;

    // Slow kinetic rotation of floating Hero Compass Ring
    heroCompass.position.y = 6.1 + Math.sin(elapsed * 1.1) * 0.16;
    compassOuter.rotation.y = elapsed * 0.25;
    compassInner.rotation.y = -elapsed * 0.42;
    compassTilt.rotation.z = elapsed * 0.3;
    corePrism.rotation.y = elapsed * 0.65;

    sightRingGroup.rotation.y = Math.sin(elapsed * 0.45) * 0.22;

    for (const f of fireLights) {
      const flicker =
        1.0 +
        Math.sin(elapsed * 11.3 + f.phase) * 0.14 +
        Math.cos(elapsed * 17.7 + f.phase) * 0.08;
      f.light.intensity = 18 * flicker;
      f.flame.scale.set(0.95 + flicker * 0.08, 0.85 + flicker * 0.25, 0.95 + flicker * 0.08);
      f.flame.position.y = f.baseY + Math.sin(elapsed * 9.0 + f.phase) * 0.05;
    }
  };

  const dispose = (): void => {
    for (const d of disposables) d.dispose();
  };

  return { group, update, dispose };
}
