import * as THREE from 'three';
import { createBasaltTitaniumPBR, HologramDisplay } from '../pbrTextures';

export interface VijayRealmHandle {
  group: THREE.Group;
  updateHolograms: (
    leaders: Array<{ name: string; college: string; points: number }>,
    featuredScore: string,
    userStats: { points: number; rank: number; passId: string | null }
  ) => void;
  update: (elapsed: number) => void;
  dispose: () => void;
}

function createSkyBeamMaterial(colorHex: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(colorHex) } },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(abs(dot(normalize(vNormalView), normalize(vViewDir))), 1.8);
        float vertical = smoothstep(0.0, 0.08, vUv.y) * pow(1.0 - vUv.y, 1.35);
        gl_FragColor = vec4(uColor * 1.6, fresnel * vertical * 0.24);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/**
 * Builds REALM 04 — VIJAY:
 * Floating/cliff-crowned Obsidian & Brushed-Titanium Sky-Arena above the clouds (`y = 32.0`),
 * reflective dark infinity terrace, stepped Champions Podium, rotating Optical Glass & Titanium
 * Trophy Sculpture with orbital javelin arc, 3 dynamic Holographic Monoliths, and Sky-Beams.
 */
export function buildVijayRealm(): VijayRealmHandle {
  const group = new THREE.Group();
  group.name = 'Realm_VIJAY';

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends THREE.BufferGeometry | THREE.Material | THREE.Texture>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const basalt = createBasaltTitaniumPBR(512, 4, 4);
  disposables.push(basalt.map, basalt.bumpMap, basalt.roughnessMap);

  const basaltMat = track(
    new THREE.MeshStandardMaterial({
      map: basalt.map,
      bumpMap: basalt.bumpMap,
      bumpScale: 0.05,
      roughnessMap: basalt.roughnessMap,
      roughness: 0.44,
      metalness: 0.65,
    })
  );
  const obsidianMat = track(
    new THREE.MeshStandardMaterial({
      color: '#0b111c',
      roughness: 0.22,
      metalness: 0.78,
    })
  );
  const mirrorWaterMat = track(
    new THREE.MeshStandardMaterial({
      color: '#061221',
      roughness: 0.06,
      metalness: 0.88,
    })
  );
  const titaniumMat = track(
    new THREE.MeshStandardMaterial({
      color: '#d4dce8',
      roughness: 0.22,
      metalness: 0.92,
    })
  );
  const goldTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: '#f5ca69',
      emissive: '#e8b954',
      emissiveIntensity: 1.65,
      roughness: 0.2,
      metalness: 0.7,
    })
  );
  const cyanTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: '#7dd3fc',
      emissive: '#38bdf8',
      emissiveIntensity: 1.8,
      roughness: 0.2,
      metalness: 0.6,
    })
  );

  const arena = new THREE.Group();
  arena.position.set(0, 32.0, -315);
  group.add(arena);

  // 1. Structural Sky-Platform & Mirror Infinity Water Terrace
  const baseCylinder = new THREE.Mesh(track(new THREE.CylinderGeometry(27.5, 23.0, 2.6, 8)), basaltMat);
  baseCylinder.position.y = -1.1;
  baseCylinder.receiveShadow = true;
  baseCylinder.castShadow = true;
  arena.add(baseCylinder);

  // Mirror-like dark reflective infinity water ring
  const infinityPool = new THREE.Mesh(track(new THREE.CylinderGeometry(25.2, 25.2, 0.14, 48)), mirrorWaterMat);
  infinityPool.position.y = 0.22;
  infinityPool.receiveShadow = true;
  arena.add(infinityPool);

  // Championship Gold & Electric Cyan concentric edge light strips
  const outerCyanRing = new THREE.Mesh(track(new THREE.TorusGeometry(26.4, 0.12, 10, 64)), cyanTrimMat);
  outerCyanRing.rotation.x = Math.PI / 2;
  outerCyanRing.position.y = 0.34;
  arena.add(outerCyanRing);

  const innerGoldRing = new THREE.Mesh(track(new THREE.TorusGeometry(16.8, 0.09, 10, 56)), goldTrimMat);
  innerGoldRing.rotation.x = Math.PI / 2;
  innerGoldRing.position.y = 0.34;
  arena.add(innerGoldRing);

  // 2. Stepped Matte-Obsidian Future Champions Podium
  const tiers = [
    { r: 8.6, h: 0.45, y: 0.48 },
    { r: 6.2, h: 0.45, y: 0.92 },
    { r: 4.0, h: 0.5, y: 1.38 },
  ];
  for (const t of tiers) {
    const tierMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(t.r, t.r + 0.35, t.h, 32)), obsidianMat);
    tierMesh.position.y = t.y;
    tierMesh.receiveShadow = true;
    tierMesh.castShadow = true;
    arena.add(tierMesh);

    const trim = new THREE.Mesh(track(new THREE.TorusGeometry(t.r, 0.055, 8, 48)), goldTrimMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = t.y + t.h * 0.5;
    arena.add(trim);
  }

  // 3. Sculpted Championship Gold, Titanium & Crystal Trophy Sculpture
  const trophyGroup = new THREE.Group();
  trophyGroup.position.set(0, 4.15, 0);
  arena.add(trophyGroup);

  const brushedGoldMat = track(
    new THREE.MeshStandardMaterial({
      color: '#eab95a',
      roughness: 0.18,
      metalness: 0.94,
      emissive: '#6e4c12',
      emissiveIntensity: 0.25,
    })
  );

  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#7dd3fc',
      roughness: 0.06,
      metalness: 0.15,
      transmission: 0.65,
      ior: 1.52,
      thickness: 1.1,
      emissive: '#0284c7',
      emissiveIntensity: 0.6,
    })
  );

  // Obsidian & Gold stepped trophy plinth
  const plinthBase = new THREE.Mesh(track(new THREE.CylinderGeometry(1.15, 1.35, 0.55, 8)), obsidianMat);
  plinthBase.position.y = -2.25;
  trophyGroup.add(plinthBase);

  const plinthCollar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.9, 1.05, 0.22, 24)), brushedGoldMat);
  plinthCollar.position.y = -1.86;
  trophyGroup.add(plinthCollar);

  // Gleaming Brushed-Gold Championship Chalice Body
  const chalicePts = [
    new THREE.Vector2(0.0, -1.75),
    new THREE.Vector2(0.68, -1.75),
    new THREE.Vector2(0.38, -1.35),
    new THREE.Vector2(0.24, -0.75),
    new THREE.Vector2(0.32, -0.25),
    new THREE.Vector2(0.95, 0.55),
    new THREE.Vector2(1.22, 1.48),
    new THREE.Vector2(1.06, 1.62),
    new THREE.Vector2(0.86, 1.42),
    new THREE.Vector2(0.55, 0.65),
    new THREE.Vector2(0.0, 0.45),
  ];
  const chalice = new THREE.Mesh(track(new THREE.LatheGeometry(chalicePts, 36)), brushedGoldMat);
  chalice.castShadow = true;
  trophyGroup.add(chalice);

  // Twin Sweeping Sculpted Trophy Handles
  for (const side of [-1, 1]) {
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.92, 1.32, 0),
      new THREE.Vector3(side * 1.68, 1.42, 0),
      new THREE.Vector3(side * 1.56, 0.52, 0),
      new THREE.Vector3(side * 0.62, 0.12, 0),
    ]);
    const handle = new THREE.Mesh(track(new THREE.TubeGeometry(handleCurve, 24, 0.085, 10, false)), brushedGoldMat);
    handle.castShadow = true;
    trophyGroup.add(handle);
  }

  // Faceted Crystal Crown & Glowing Core Spire floating inside the chalice rim
  const crystalCrown = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.58, 0)), glassMat);
  crystalCrown.position.y = 1.65;
  crystalCrown.scale.set(1, 1.45, 1);
  trophyGroup.add(crystalCrown);

  const coreSpire = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.28, 0)), goldTrimMat);
  coreSpire.position.y = 1.65;
  trophyGroup.add(coreSpire);

  // Two sleek tilted orbital gyroscope rings framing the trophy
  const ringA = new THREE.Mesh(track(new THREE.TorusGeometry(2.35, 0.065, 12, 56)), titaniumMat);
  const ringB = new THREE.Mesh(track(new THREE.TorusGeometry(2.8, 0.05, 12, 56)), goldTrimMat);
  const ringC = new THREE.Mesh(track(new THREE.TorusGeometry(3.2, 0.045, 12, 56)), cyanTrimMat);
  ringB.rotation.x = Math.PI / 3;
  ringC.rotation.y = Math.PI / 3;
  trophyGroup.add(ringA, ringB, ringC);

  // Orbital Javelin Trajectory Arc & Suspended Titanium Javelin
  const javelinArcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-9.5, 0.2, 5.5),
    new THREE.Vector3(-4.2, 5.6, 1.5),
    new THREE.Vector3(3.5, 6.4, -2.5),
    new THREE.Vector3(9.8, 1.2, -5.2),
  ]);
  const javelinTrail = new THREE.Mesh(
    track(new THREE.TubeGeometry(javelinArcCurve, 44, 0.065, 8, false)),
    goldTrimMat
  );
  arena.add(javelinTrail);

  const javelinGroup = new THREE.Group();
  const javShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.05, 3.6, 10)), titaniumMat);
  javShaft.rotation.z = Math.PI / 2;
  const javTip = new THREE.Mesh(track(new THREE.ConeGeometry(0.075, 0.55, 10)), goldTrimMat);
  javTip.rotation.z = -Math.PI / 2;
  javTip.position.x = 2.05;
  javelinGroup.add(javShaft, javTip);
  arena.add(javelinGroup);

  // 4. Three Floating Diegetic 3D Holographic Glass Monoliths
  const holoLeaders = new HologramDisplay(
    'TOP CONTENDERS',
    ['#1  Aarav M. · 345 PTS', '#2  Ishaan K. · 310 PTS', '#3  Meera S. · 275 PTS', 'YOU · SYNCING...'],
    '#E8B954'
  );
  const holoMatch = new HologramDisplay(
    'PREDICTION PULSE',
    ['TIET vs IIT ROORKEE', 'FOOTBALL SEMI-FINAL', 'PICK WINNER +50 PTS', 'BONUS PICKS +70 PTS'],
    '#38BDF8'
  );
  const holoTelemetry = new HologramDisplay(
    'SANCTUM TELEMETRY',
    ['PASS: UNCLAIMED', 'CHECK-INS: +75 PTS/VENUE', 'VAULT: 4 REWARDS READY', 'TIET PATIALA · 30.35°N'],
    '#38BDF8'
  );
  disposables.push(holoLeaders, holoMatch, holoTelemetry);

  const holoSpecs: Array<{
    display: HologramDisplay;
    pos: [number, number, number];
    rotY: number;
    pulseMat: THREE.Material;
  }> = [
    { display: holoLeaders, pos: [-11.5, 4.2, -4.5], rotY: 0.38, pulseMat: goldTrimMat },
    { display: holoMatch, pos: [11.5, 4.2, -4.5], rotY: -0.38, pulseMat: cyanTrimMat },
    { display: holoTelemetry, pos: [0, 5.8, -13.5], rotY: 0.0, pulseMat: cyanTrimMat },
  ];

  const holoMeshes: THREE.Group[] = [];
  for (const spec of holoSpecs) {
    const hg = new THREE.Group();
    hg.position.set(...spec.pos);
    hg.rotation.y = spec.rotY;

    const screenMat = track(
      new THREE.MeshBasicMaterial({
        map: spec.display.texture,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
      })
    );
    const panel = new THREE.Mesh(track(new THREE.PlaneGeometry(5.2, 6.4)), screenMat);
    hg.add(panel);

    const frameRim = new THREE.Mesh(track(new THREE.BoxGeometry(5.4, 6.6, 0.08)), obsidianMat);
    frameRim.position.z = -0.06;
    hg.add(frameRim);

    const baseRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.2, 0.05, 8, 36)), spec.pulseMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = -3.7;
    hg.add(baseRing);

    arena.add(hg);
    holoMeshes.push(hg);
  }

  // 5. Four Towering Vertical Volumetric Sky-Beams piercing the night dome
  const skyBeamGeom = track(new THREE.CylinderGeometry(0.9, 2.2, 68, 20, 1, true));
  skyBeamGeom.translate(0, 34, 0);
  const cyanBeamMat = track(createSkyBeamMaterial('#38bdf8'));
  const goldBeamMat = track(createSkyBeamMaterial('#f5ca69'));

  const beamCoords: Array<[number, number, boolean]> = [
    [-18, -18, true],
    [18, -18, false],
    [-18, 18, false],
    [18, 18, true],
  ];
  for (const [bx, bz, isCyan] of beamCoords) {
    const emitter = new THREE.Mesh(track(new THREE.CylinderGeometry(1.1, 1.4, 0.6, 16)), obsidianMat);
    emitter.position.set(bx, 0.4, bz);
    arena.add(emitter);

    const beam = new THREE.Mesh(skyBeamGeom, isCyan ? cyanBeamMat : goldBeamMat);
    beam.position.set(bx, 0.6, bz);
    arena.add(beam);
  }

  // Dedicated starlit sanctuary accent lights
  const centerLight = new THREE.PointLight('#38bdf8', 48, 34, 1.5);
  centerLight.position.set(0, 8.5, 0);
  arena.add(centerLight);

  const goldRimLight = new THREE.PointLight('#f5ca69', 36, 26, 1.5);
  goldRimLight.position.set(0, 3.8, 6);
  arena.add(goldRimLight);

  const updateHolograms = (
    leaders: Array<{ name: string; college: string; points: number }>,
    featuredScore: string,
    userStats: { points: number; rank: number; passId: string | null }
  ): void => {
    const topLines = leaders
      .slice(0, 3)
      .map((l, idx) => `#${idx + 1} ${l.name.split(' ')[0]} · ${l.points} PTS`);
    topLines.push(`YOU · RANK #${userStats.rank} · ${userStats.points} PTS`);
    holoLeaders.renderContent('TOP CONTENDERS', topLines, '#E8B954');

    holoMatch.renderContent(
      'PREDICTION PULSE',
      [featuredScore, 'PICK WINNER +50 PTS', 'BONUS PICKS +70 PTS', 'LIVE LEADERBOARD SYNC'],
      '#38BDF8'
    );

    holoTelemetry.renderContent(
      'SANCTUM TELEMETRY',
      [
        userStats.passId ? `PASS: ${userStats.passId}` : 'PASS: CLAIM AT AADI',
        `BALANCE: ${userStats.points} PTS`,
        'CHECK-IN: +75 PTS/VENUE',
        'TIET PATIALA · 30.35°N',
      ],
      '#38BDF8'
    );
  };

  const update = (elapsed: number): void => {
    trophyGroup.position.y = 4.25 + Math.sin(elapsed * 1.4) * 0.22;
    chalice.rotation.y = elapsed * 0.35;
    coreSpire.rotation.y = -elapsed * 0.7;
    ringA.rotation.y = elapsed * 0.55;
    ringA.rotation.x = Math.sin(elapsed * 0.4) * 0.45;
    ringB.rotation.z = elapsed * 0.42;
    ringC.rotation.x = -elapsed * 0.48;

    // Animate javelin along orbital trajectory arc
    const jt = (elapsed * 0.16) % 1;
    const jPos = javelinArcCurve.getPointAt(jt);
    const jTan = javelinArcCurve.getTangentAt(jt);
    javelinGroup.position.copy(jPos);
    javelinGroup.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), jTan);

    holoMeshes.forEach((hm, idx) => {
      hm.position.y = (idx === 2 ? 5.8 : 4.2) + Math.sin(elapsed * 1.1 + idx * 1.3) * 0.16;
    });
  };

  const dispose = (): void => {
    for (const d of disposables) d.dispose();
  };

  return { group, updateHolograms, update, dispose };
}
