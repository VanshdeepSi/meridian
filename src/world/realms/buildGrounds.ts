import * as THREE from 'three';
import {
  createHockeyPitchTexture,
  createSandstonePBR,
  createTampedClayCourtTexture,
  createVolleyballCourtPBR,
  createVolleyballNetTexture,
} from '../pbrTextures';
import { getTerrainHeight } from '../terrain';

export interface GroundsRealmHandle {
  group: THREE.Group;
  update: (elapsed: number) => void;
  dispose: () => void;
}

/**
 * Builds ZONE 02 — GROUNDS:
 * Arched sandstone river bridge with animated river shimmer, West Clay Contact Circle
 * & Timber Pillars, Slate-Teal & Terracotta Sand Volleyball Court, East Field Hockey Turf
 * with Pavilion, and 6 illuminated commemorative stone/brass pillars along the clay walk.
 */
export function buildGroundsRealm(): GroundsRealmHandle {
  const group = new THREE.Group();
  group.name = 'Realm_GROUNDS';

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends THREE.BufferGeometry | THREE.Material | THREE.Texture>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const sandstone = createSandstonePBR(512, 2, 2);
  const contactClayTex = createTampedClayCourtTexture(1024);
  const hockeyTex = createHockeyPitchTexture(1024);
  const sandVbTex = createVolleyballCourtPBR(512, 'sand');
  const vbNetTex = createVolleyballNetTexture(256);
  disposables.push(
    sandstone.map,
    sandstone.bumpMap,
    sandstone.roughnessMap,
    contactClayTex.map,
    contactClayTex.bumpMap,
    contactClayTex.roughnessMap,
    hockeyTex.map,
    hockeyTex.bumpMap,
    hockeyTex.roughnessMap,
    sandVbTex.map,
    sandVbTex.bumpMap,
    sandVbTex.roughnessMap,
    vbNetTex
  );

  const stoneMat = track(
    new THREE.MeshStandardMaterial({
      map: sandstone.map,
      bumpMap: sandstone.bumpMap,
      bumpScale: 0.06,
      roughnessMap: sandstone.roughnessMap,
      roughness: 0.85,
      metalness: 0.04,
    })
  );
  const limestoneMat = track(
    new THREE.MeshStandardMaterial({
      color: '#dcd3bf',
      roughness: 0.72,
      metalness: 0.06,
    })
  );
  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: '#d49d42',
      roughness: 0.28,
      metalness: 0.88,
    })
  );
  const timberMat = track(
    new THREE.MeshStandardMaterial({
      color: '#5a341d',
      roughness: 0.45,
      metalness: 0.08,
    })
  );

  // 1. Arched Sandstone Bridge crossing the river at z = -86, x = 0
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(0, 0, -86);
  group.add(bridgeGroup);

  const bridgeShape = new THREE.Shape();
  bridgeShape.moveTo(-7.6, -0.5);
  bridgeShape.lineTo(-7.6, 3.25);
  bridgeShape.lineTo(7.6, 3.25);
  bridgeShape.lineTo(7.6, -0.5);
  bridgeShape.lineTo(4.6, -0.5);
  bridgeShape.absarc(0, 0.2, 4.6, 0, Math.PI, false);
  bridgeShape.lineTo(-7.6, -0.5);

  const archGeom = track(
    new THREE.ExtrudeGeometry(bridgeShape, {
      depth: 6.2,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.14,
      bevelSegments: 2,
    })
  );
  archGeom.translate(0, 0, -3.1);
  archGeom.rotateY(Math.PI / 2);
  const bridgeBody = new THREE.Mesh(archGeom, stoneMat);
  bridgeBody.castShadow = true;
  bridgeBody.receiveShadow = true;
  bridgeGroup.add(bridgeBody);

  for (const side of [-1, 1]) {
    const parapet = new THREE.Mesh(track(new THREE.BoxGeometry(0.45, 0.85, 14.8)), stoneMat);
    parapet.position.set(side * 2.55, 3.65, 0);
    parapet.castShadow = true;
    bridgeGroup.add(parapet);

    for (const lz of [-5.2, 5.2]) {
      const post = new THREE.Mesh(track(new THREE.BoxGeometry(0.7, 1.4, 0.7)), stoneMat);
      post.position.set(side * 2.55, 3.9, lz);
      bridgeGroup.add(post);

      const lantern = new THREE.Mesh(
        track(new THREE.OctahedronGeometry(0.26, 0)),
        track(
          new THREE.MeshStandardMaterial({
            color: '#fde68a',
            emissive: '#f59e0b',
            emissiveIntensity: 1.5,
          })
        )
      );
      lantern.position.set(side * 2.55, 4.82, lz);
      bridgeGroup.add(lantern);
    }
  }

  // Animated River Surface Shimmer ribbon gliding beneath the bridge & along Grounds riverbend
  const riverShimmerMat = track(
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          float waveA = sin(vUv.x * 26.0 - uTime * 1.6 + vUv.y * 8.0);
          float waveB = cos(vUv.y * 34.0 + uTime * 1.1);
          float glint = smoothstep(0.68, 0.98, (waveA + waveB) * 0.5);
          float edgeFade = smoothstep(0.0, 0.25, vUv.x) * (1.0 - smoothstep(0.75, 1.0, vUv.x));
          vec3 col = mix(vec3(0.18, 0.52, 0.58), vec3(0.95, 0.84, 0.58), glint * 0.65);
          gl_FragColor = vec4(col, (0.08 + glint * 0.24) * edgeFade);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const riverShimmer = new THREE.Mesh(track(new THREE.PlaneGeometry(42, 16)), riverShimmerMat);
  riverShimmer.rotation.x = -Math.PI / 2;
  riverShimmer.position.set(0, 0.08, -86);
  group.add(riverShimmer);

  // 2. West Terrace: Tamped Clay Contact Circle & Timber-and-Brass Acrobatic Pillars
  const contactGroup = new THREE.Group();
  contactGroup.position.set(-29, 2.04, -116);
  group.add(contactGroup);

  const kPad = new THREE.Mesh(track(new THREE.BoxGeometry(24, 0.35, 36)), stoneMat);
  kPad.position.y = -0.1;
  kPad.receiveShadow = true;
  contactGroup.add(kPad);

  const contactCourtMat = track(
    new THREE.MeshStandardMaterial({
      map: contactClayTex.map,
      bumpMap: contactClayTex.bumpMap,
      bumpScale: 0.05,
      roughnessMap: contactClayTex.roughnessMap,
      roughness: 0.9,
    })
  );
  const contactFloor = new THREE.Mesh(track(new THREE.PlaneGeometry(18.5, 29.0)), contactCourtMat);
  contactFloor.rotation.x = -Math.PI / 2;
  contactFloor.position.y = 0.09;
  contactFloor.receiveShadow = true;
  contactGroup.add(contactFloor);

  for (const sx of [-11.5, 11.5]) {
    const wall = new THREE.Mesh(track(new THREE.BoxGeometry(0.8, 0.72, 35.6)), stoneMat);
    wall.position.set(sx, 0.36, 0);
    wall.castShadow = true;
    wall.receiveShadow = true;
    contactGroup.add(wall);
  }

  const pillarPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.38, 0.35),
    new THREE.Vector2(0.24, 0.5),
    new THREE.Vector2(0.18, 3.8),
    new THREE.Vector2(0.11, 4.15),
    new THREE.Vector2(0.22, 4.45),
    new THREE.Vector2(0.18, 4.68),
    new THREE.Vector2(0.0, 4.75),
  ];
  const timberGeom = track(new THREE.LatheGeometry(pillarPts, 20));
  for (const mz of [-13, 0, 13]) {
    const plinth = new THREE.Mesh(track(new THREE.CylinderGeometry(1.1, 1.3, 0.4, 16)), stoneMat);
    plinth.position.set(13.8, 0.2, mz);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    contactGroup.add(plinth);

    const pole = new THREE.Mesh(timberGeom, timberMat);
    pole.position.set(13.8, 0.4, mz);
    pole.castShadow = true;
    contactGroup.add(pole);

    const brassBase = new THREE.Mesh(track(new THREE.TorusGeometry(0.32, 0.06, 10, 24)), brassMat);
    brassBase.rotation.x = Math.PI / 2;
    brassBase.position.set(13.8, 0.46, mz);
    contactGroup.add(brassBase);
  }

  // 3. East Lawn: Classic Field Hockey Pitch & Timber Pavilion
  const hockeyGroup = new THREE.Group();
  hockeyGroup.position.set(30, 2.04, -120);
  group.add(hockeyGroup);

  const hBase = new THREE.Mesh(track(new THREE.BoxGeometry(27, 0.28, 45)), stoneMat);
  hBase.position.y = -0.12;
  hBase.receiveShadow = true;
  hockeyGroup.add(hBase);

  const hockeyMat = track(
    new THREE.MeshStandardMaterial({
      map: hockeyTex.map,
      bumpMap: hockeyTex.bumpMap,
      bumpScale: 0.03,
      roughnessMap: hockeyTex.roughnessMap,
      roughness: 0.94,
      metalness: 0.0,
    })
  );
  const hockeyPitch = new THREE.Mesh(track(new THREE.PlaneGeometry(24, 41)), hockeyMat);
  hockeyPitch.rotation.x = -Math.PI / 2;
  hockeyPitch.position.y = 0.04;
  hockeyPitch.receiveShadow = true;
  hockeyGroup.add(hockeyPitch);

  const whiteGoalMat = track(new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 }));
  const netMat = track(
    new THREE.MeshBasicMaterial({
      color: '#e2e8f0',
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    })
  );

  for (const dir of [-1, 1]) {
    const gz = dir * 18.0;
    const goalGroup = new THREE.Group();
    goalGroup.position.set(0, 0.04, gz);
    if (dir === -1) goalGroup.rotation.y = Math.PI;

    const frameCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.1, 0, 0),
      new THREE.Vector3(-2.1, 1.55, 0),
      new THREE.Vector3(2.1, 1.55, 0),
      new THREE.Vector3(2.1, 0, 0),
    ]);
    const frameMesh = new THREE.Mesh(track(new THREE.TubeGeometry(frameCurve, 24, 0.06, 8, false)), whiteGoalMat);
    frameMesh.castShadow = true;
    goalGroup.add(frameMesh);

    const netBox = new THREE.Mesh(track(new THREE.BoxGeometry(4.1, 1.5, 1.15)), netMat);
    netBox.position.set(0, 0.76, 0.6);
    goalGroup.add(netBox);

    hockeyGroup.add(goalGroup);
  }

  const pavGroup = new THREE.Group();
  pavGroup.position.set(17.5, 0.0, 0);
  hockeyGroup.add(pavGroup);

  const pavDeck = new THREE.Mesh(track(new THREE.BoxGeometry(6.8, 0.9, 18.0)), stoneMat);
  pavDeck.position.y = 0.45;
  pavDeck.castShadow = true;
  pavDeck.receiveShadow = true;
  pavGroup.add(pavDeck);

  for (const px of [-2.4, 2.4]) {
    for (let pz = -7.2; pz <= 7.2; pz += 3.6) {
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.22, 4.2, 12)), timberMat);
      col.position.set(px, 3.0, pz);
      col.castShadow = true;
      pavGroup.add(col);
    }
  }

  const roof = new THREE.Mesh(track(new THREE.ConeGeometry(10.6, 2.8, 4)), stoneMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(0.65, 1, 1.48);
  roof.position.y = 6.25;
  roof.castShadow = true;
  pavGroup.add(roof);

  // 4. Commemorative Pioneers Walkway: 6 Stone & Brass Pillars with subtle luminous bands
  const pioneersGroup = new THREE.Group();
  group.add(pioneersGroup);
  const pillarGlowBands: THREE.MeshStandardMaterial[] = [];

  for (let i = 0; i < 6; i++) {
    const lz = -95 - i * 10;
    const lx = 10.6;
    const ly = getTerrainHeight(lx, lz);

    const mono = new THREE.Group();
    mono.position.set(lx, ly, lz);

    const base = new THREE.Mesh(track(new THREE.BoxGeometry(1.8, 0.55, 1.8)), stoneMat);
    base.position.y = 0.27;
    base.castShadow = true;
    base.receiveShadow = true;
    mono.add(base);

    const stele = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 4.2, 0.55)), limestoneMat);
    stele.position.y = 2.65;
    stele.castShadow = true;
    mono.add(stele);

    const brassPlaque = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 1.85, 0.62)), brassMat);
    brassPlaque.position.y = 2.45;
    mono.add(brassPlaque);

    const bandMat = track(
      new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? '#f59e0b' : '#38bdf8',
        emissive: i % 2 === 0 ? '#d97706' : '#0284c7',
        emissiveIntensity: 1.05,
        roughness: 0.2,
      })
    );
    pillarGlowBands.push(bandMat);

    const crownBand = new THREE.Mesh(track(new THREE.BoxGeometry(1.22, 0.16, 0.62)), bandMat);
    crownBand.position.y = 4.65;
    mono.add(crownBand);

    pioneersGroup.add(mono);
  }

  // 5. Outdoor Slate-Teal & Warm Terracotta Sand Volleyball Court (West Terrace North)
  const vbGroup = new THREE.Group();
  vbGroup.position.set(-29, 2.04, -149);
  group.add(vbGroup);

  const vbPad = new THREE.Mesh(track(new THREE.BoxGeometry(15.5, 0.3, 24.5)), stoneMat);
  vbPad.position.y = -0.1;
  vbPad.receiveShadow = true;
  vbGroup.add(vbPad);

  const vbFloorMat = track(
    new THREE.MeshStandardMaterial({
      map: sandVbTex.map,
      bumpMap: sandVbTex.bumpMap,
      bumpScale: 0.04,
      roughnessMap: sandVbTex.roughnessMap,
      roughness: 0.9,
    })
  );
  const vbFloor = new THREE.Mesh(track(new THREE.PlaneGeometry(13.5, 22.0)), vbFloorMat);
  vbFloor.rotation.x = -Math.PI / 2;
  vbFloor.position.y = 0.06;
  vbFloor.receiveShadow = true;
  vbGroup.add(vbFloor);

  const steelPostMat = track(new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.25 }));
  const guardMat = track(new THREE.MeshStandardMaterial({ color: '#1c4d57', roughness: 0.65 }));
  const antennaMat = track(new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.4 }));
  for (const sx of [-5.2, 5.2]) {
    const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.07, 0.07, 2.55, 10)), steelPostMat);
    post.position.set(sx, 1.3, 0);
    post.castShadow = true;
    vbGroup.add(post);

    const guard = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.13, 1.65, 10)), guardMat);
    guard.position.set(sx, 0.9, 0);
    vbGroup.add(guard);

    const ant = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 1.8, 6)), antennaMat);
    ant.position.set(sx * 0.9, 2.35, 0);
    vbGroup.add(ant);
  }

  const vbNetMat = track(
    new THREE.MeshStandardMaterial({
      map: vbNetTex,
      transparent: true,
      alphaTest: 0.2,
      side: THREE.DoubleSide,
      roughness: 0.6,
    })
  );
  const vbNet = new THREE.Mesh(track(new THREE.PlaneGeometry(9.6, 1.05)), vbNetMat);
  vbNet.position.set(0, 2.0, 0);
  vbGroup.add(vbNet);

  const refStand = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 1.9, 0.9)), timberMat);
  refStand.position.set(-6.1, 0.98, 0.6);
  refStand.castShadow = true;
  vbGroup.add(refStand);

  for (const bz of [-5.5, 5.5]) {
    const bench = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.48, 4.6)), timberMat);
    bench.position.set(6.4, 0.28, bz);
    bench.castShadow = true;
    vbGroup.add(bench);
  }

  const update = (elapsed: number): void => {
    riverShimmerMat.uniforms.uTime.value = elapsed;
    pillarGlowBands.forEach((mat, i) => {
      mat.emissiveIntensity = 0.9 + Math.sin(elapsed * 2.2 + i * 0.9) * 0.35;
    });
  };

  const dispose = (): void => {
    for (const d of disposables) d.dispose();
  };

  return { group, update, dispose };
}
