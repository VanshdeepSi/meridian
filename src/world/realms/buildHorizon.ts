import * as THREE from 'three';
import { createBasaltTitaniumPBR, HologramDisplay } from '../pbrTextures';

export interface HorizonTelemetrySnapshot {
  accuracy: number;
  correct: number;
  exact: number;
  settled: number;
  streak: number;
  lockedCount: number;
  liveCount: number;
  featuredLine: string;
  featuredSubline: string;
  bracketSummary: string;
}

export interface HorizonRealmHandle {
  group: THREE.Group;
  updateHolograms: (telemetry: HorizonTelemetrySnapshot) => void;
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
 * Builds ZONE 04 — HORIZON:
 * Starlit Floating Observatory Deck (`y = 32.0`), reflective dark infinity deck,
 * custom animated 3D Meridian Astrolabe / Prism Core (nested counter-rotating gold &
 * electric-cyan gimbal rings surrounding a faceted hovering crystal), 3 dynamic
 * Holographic Monoliths (TOP CONTENDERS, PREDICTION PULSE, HORIZON TELEMETRY),
 * and towering atmospheric sky-beams.
 */
export function buildHorizonRealm(): HorizonRealmHandle {
  const group = new THREE.Group();
  group.name = 'Realm_HORIZON';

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
  const mirrorPoolMat = track(
    new THREE.MeshStandardMaterial({
      color: '#061221',
      roughness: 0.06,
      metalness: 0.88,
    })
  );
  const brushedSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.22,
      metalness: 0.92,
    })
  );
  const goldTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      emissive: '#f59e0b',
      emissiveIntensity: 1.65,
      roughness: 0.2,
      metalness: 0.7,
    })
  );
  const cyanTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: '#7dd3fc',
      emissive: '#38bdf8',
      emissiveIntensity: 1.85,
      roughness: 0.2,
      metalness: 0.6,
    })
  );
  const brushedBronzeMat = track(
    new THREE.MeshStandardMaterial({
      color: '#e5a93c',
      roughness: 0.18,
      metalness: 0.94,
      emissive: '#6e4c12',
      emissiveIntensity: 0.28,
    })
  );

  const deck = new THREE.Group();
  deck.position.set(0, 32.0, -315);
  group.add(deck);

  // 1. Floating Observatory Platform & Concentric Deck Rings
  const baseCylinder = new THREE.Mesh(track(new THREE.CylinderGeometry(27.5, 23.0, 2.6, 8)), basaltMat);
  baseCylinder.position.y = -1.1;
  baseCylinder.receiveShadow = true;
  baseCylinder.castShadow = true;
  deck.add(baseCylinder);

  const infinityPool = new THREE.Mesh(track(new THREE.CylinderGeometry(25.2, 25.2, 0.14, 48)), mirrorPoolMat);
  infinityPool.position.y = 0.22;
  infinityPool.receiveShadow = true;
  deck.add(infinityPool);

  const outerCyanRing = new THREE.Mesh(track(new THREE.TorusGeometry(26.4, 0.12, 10, 64)), cyanTrimMat);
  outerCyanRing.rotation.x = Math.PI / 2;
  outerCyanRing.position.y = 0.34;
  deck.add(outerCyanRing);

  const midCyanRing = new THREE.Mesh(track(new THREE.TorusGeometry(21.2, 0.08, 10, 64)), cyanTrimMat);
  midCyanRing.rotation.x = Math.PI / 2;
  midCyanRing.position.y = 0.34;
  deck.add(midCyanRing);

  const innerGoldRing = new THREE.Mesh(track(new THREE.TorusGeometry(16.8, 0.09, 10, 56)), goldTrimMat);
  innerGoldRing.rotation.x = Math.PI / 2;
  innerGoldRing.position.y = 0.34;
  deck.add(innerGoldRing);

  // 2. Stepped Matte-Obsidian Observatory Plinth Tiers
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
    deck.add(tierMesh);

    const trim = new THREE.Mesh(track(new THREE.TorusGeometry(t.r, 0.055, 8, 48)), goldTrimMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = t.y + t.h * 0.5;
    deck.add(trim);
  }

  // 3. Hero Artifact: Custom Animated 3D Meridian Astrolabe & Faceted Prism Core
  const astrolabeGroup = new THREE.Group();
  astrolabeGroup.position.set(0, 4.75, 0);
  deck.add(astrolabeGroup);

  // Collimator Base Pedestal below floating core
  const pedestal = new THREE.Mesh(track(new THREE.CylinderGeometry(1.4, 1.85, 0.7, 16)), obsidianMat);
  pedestal.position.y = -2.9;
  astrolabeGroup.add(pedestal);

  const emitterRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.5, 0.06, 10, 36)), cyanTrimMat);
  emitterRing.rotation.x = Math.PI / 2;
  emitterRing.position.y = -2.52;
  astrolabeGroup.add(emitterRing);

  // Sculpted Crystal Material
  const prismGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#bae6fd',
      roughness: 0.05,
      metalness: 0.15,
      transmission: 0.68,
      ior: 1.54,
      thickness: 1.2,
      emissive: '#0284c7',
      emissiveIntensity: 0.75,
    })
  );

  // Central Faceted Meridian Prism Crystal + Inner Amber Lattice Core
  const crystalCore = new THREE.Mesh(track(new THREE.OctahedronGeometry(1.05, 0)), prismGlassMat);
  crystalCore.scale.set(0.92, 1.55, 0.92);
  astrolabeGroup.add(crystalCore);

  const innerCrystalHeart = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.45, 0)), goldTrimMat);
  innerCrystalHeart.scale.set(0.85, 1.4, 0.85);
  astrolabeGroup.add(innerCrystalHeart);

  // Nested Counter-Rotating Astrolabe Gimbal Rings (Bronze / Gold / Electric Cyan)
  const gimbalOuter = new THREE.Group();
  const outerTor = new THREE.Mesh(track(new THREE.TorusGeometry(2.95, 0.075, 12, 64)), brushedBronzeMat);
  gimbalOuter.add(outerTor);
  // Subtle meridian degree studs along outer ring
  const studGeom = track(new THREE.BoxGeometry(0.12, 0.22, 0.12));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const stud = new THREE.Mesh(studGeom, i % 3 === 0 ? cyanTrimMat : goldTrimMat);
    stud.position.set(Math.cos(a) * 2.95, Math.sin(a) * 2.95, 0);
    stud.rotation.z = a + Math.PI / 2;
    gimbalOuter.add(stud);
  }
  astrolabeGroup.add(gimbalOuter);

  const gimbalMid = new THREE.Mesh(track(new THREE.TorusGeometry(2.38, 0.055, 12, 56)), goldTrimMat);
  gimbalMid.rotation.x = Math.PI / 3;
  astrolabeGroup.add(gimbalMid);

  const gimbalInner = new THREE.Mesh(track(new THREE.TorusGeometry(1.82, 0.048, 12, 48)), cyanTrimMat);
  gimbalInner.rotation.y = Math.PI / 3;
  astrolabeGroup.add(gimbalInner);

  const meridianArc = new THREE.Mesh(track(new THREE.TorusGeometry(3.45, 0.035, 10, 64)), brushedSteelMat);
  meridianArc.rotation.y = Math.PI / 2;
  astrolabeGroup.add(meridianArc);

  // Sweeping Orbital Trajectory Arc & Gliding Titanium Telemetry Probe
  const probeArcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-9.5, 0.4, 5.5),
    new THREE.Vector3(-4.2, 6.0, 1.5),
    new THREE.Vector3(3.5, 6.8, -2.5),
    new THREE.Vector3(9.8, 1.4, -5.2),
  ]);
  const probeTrail = new THREE.Mesh(
    track(new THREE.TubeGeometry(probeArcCurve, 44, 0.055, 8, false)),
    goldTrimMat
  );
  deck.add(probeTrail);

  const probeGroup = new THREE.Group();
  const probeBody = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.24, 0)), brushedSteelMat);
  probeBody.scale.set(2.2, 0.7, 0.7);
  const probeHalo = new THREE.Mesh(track(new THREE.TorusGeometry(0.36, 0.04, 8, 24)), cyanTrimMat);
  probeHalo.rotation.y = Math.PI / 2;
  probeGroup.add(probeBody, probeHalo);
  deck.add(probeGroup);

  // 4. Three Floating Diegetic 3D Holographic Glass Panels
  const holoLeaders = new HologramDisplay(
    'MATCHDAY ACCURACY',
    ['ACCURACY: --%', 'EXACT SCORES: 0', 'STREAK: 0', 'LOCKED PICKS: 0'],
    '#F59E0B'
  );
  const holoMatch = new HologramDisplay(
    'LIVE FIXTURE SYNC',
    ['MERIDIAN ARENA', 'FOOTBALL · CRICKET · NBA', 'CLICK FIXTURE TO PROJECT', '60S EDGE REFRESH'],
    '#38BDF8'
  );
  const holoTelemetry = new HologramDisplay(
    'HORIZON TELEMETRY',
    ['LIVE MATCHES: SYNCING', 'BRACKET: TURF CUP', 'PICKS: READY', 'MERIDIAN · 32.24°N'],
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

    deck.add(hg);
    holoMeshes.push(hg);
  }

  // 5. Four Towering Vertical Volumetric Sky-Beams
  const skyBeamGeom = track(new THREE.CylinderGeometry(0.9, 2.2, 68, 20, 1, true));
  skyBeamGeom.translate(0, 34, 0);
  const cyanBeamMat = track(createSkyBeamMaterial('#38bdf8'));
  const goldBeamMat = track(createSkyBeamMaterial('#f59e0b'));

  const beamCoords: Array<[number, number, boolean]> = [
    [-18, -18, true],
    [18, -18, false],
    [-18, 18, false],
    [18, 18, true],
  ];
  for (const [bx, bz, isCyan] of beamCoords) {
    const emitter = new THREE.Mesh(track(new THREE.CylinderGeometry(1.1, 1.4, 0.6, 16)), obsidianMat);
    emitter.position.set(bx, 0.4, bz);
    deck.add(emitter);

    const beam = new THREE.Mesh(skyBeamGeom, isCyan ? cyanBeamMat : goldBeamMat);
    beam.position.set(bx, 0.6, bz);
    deck.add(beam);
  }

  const centerLight = new THREE.PointLight('#38bdf8', 50, 36, 1.5);
  centerLight.position.set(0, 8.8, 0);
  deck.add(centerLight);

  const amberRimLight = new THREE.PointLight('#f59e0b', 38, 28, 1.5);
  amberRimLight.position.set(0, 3.8, 6);
  deck.add(amberRimLight);

  const updateHolograms = (telemetry: HorizonTelemetrySnapshot): void => {
    const accLabel =
      telemetry.settled > 0
        ? `ACCURACY: ${telemetry.accuracy}% (${telemetry.correct}/${telemetry.settled})`
        : 'ACCURACY: AWAITING RESULTS';
    holoLeaders.renderContent(
      'MATCHDAY ACCURACY',
      [
        accLabel,
        `EXACT SCORES: ${telemetry.exact}`,
        `CURRENT STREAK: ${telemetry.streak}`,
        `LOCKED PICKS: ${telemetry.lockedCount}`,
      ],
      '#F59E0B'
    );

    holoMatch.renderContent(
      'LIVE FIXTURE SYNC',
      [
        telemetry.featuredLine,
        telemetry.featuredSubline.toUpperCase(),
        '3D BOWL LED CONNECTED',
        '60S EDGE REFRESH ACTIVE',
      ],
      '#38BDF8'
    );

    holoTelemetry.renderContent(
      'HORIZON TELEMETRY',
      [
        `LIVE FIXTURES: ${telemetry.liveCount}`,
        telemetry.bracketSummary.slice(0, 26),
        `PICKS LOGGED: ${telemetry.lockedCount}`,
        'MERIDIAN · 32.24°N · 77.18°E',
      ],
      '#38BDF8'
    );
  };

  const update = (elapsed: number): void => {
    crystalCore.position.y = Math.sin(elapsed * 1.4) * 0.2;
    crystalCore.rotation.y = elapsed * 0.45;
    innerCrystalHeart.position.y = crystalCore.position.y;
    innerCrystalHeart.rotation.y = -elapsed * 0.85;

    gimbalOuter.rotation.y = elapsed * 0.34;
    gimbalOuter.rotation.x = Math.sin(elapsed * 0.28) * 0.25;
    gimbalMid.rotation.z = elapsed * 0.48;
    gimbalMid.rotation.y = -elapsed * 0.22;
    gimbalInner.rotation.x = -elapsed * 0.56;
    meridianArc.rotation.y = elapsed * 0.18;

    const pt = (elapsed * 0.16) % 1;
    const pPos = probeArcCurve.getPointAt(pt);
    const pTan = probeArcCurve.getTangentAt(pt);
    probeGroup.position.copy(pPos);
    probeGroup.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), pTan);

    holoMeshes.forEach((hm, idx) => {
      hm.position.y = (idx === 2 ? 5.8 : 4.2) + Math.sin(elapsed * 1.1 + idx * 1.3) * 0.16;
    });
  };

  const dispose = (): void => {
    for (const d of disposables) d.dispose();
  };

  return { group, updateHolograms, update, dispose };
}
