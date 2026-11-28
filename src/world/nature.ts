import * as THREE from 'three';
import { createCloudBillboardTexture } from './pbrTextures';
import { getTerrainHeight, isBuildableGrass } from './terrain';

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Builds a single 3-blade fanned curved grass tuft geometry with `uv.y` encoding root->tip.
 */
function createGrassTuftGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const blades = [
    { angle: 0.0, lean: 0.14, h: 0.62, w: 0.065, ox: 0.0, oz: 0.0 },
    { angle: 2.1, lean: 0.18, h: 0.52, w: 0.055, ox: 0.06, oz: -0.04 },
    { angle: -2.2, lean: 0.16, h: 0.56, w: 0.055, ox: -0.06, oz: 0.04 },
  ];

  let vOffset = 0;
  const segs = 3;

  for (const b of blades) {
    const cosA = Math.cos(b.angle);
    const sinA = Math.sin(b.angle);

    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const halfW = b.w * (1 - t * 0.88);
      const y = t * b.h;
      const curveZ = t * t * b.lean;

      // Local left and right edges rotated around Y
      const lx = -halfW * cosA - curveZ * sinA + b.ox;
      const lz = -halfW * sinA + curveZ * cosA + b.oz;
      const rx = halfW * cosA - curveZ * sinA + b.ox;
      const rz = halfW * sinA + curveZ * cosA + b.oz;

      positions.push(lx, y, lz, rx, y, rz);
      normals.push(-sinA, 0.35, cosA, -sinA, 0.35, cosA);
      uvs.push(0, t, 1, t);
    }

    for (let s = 0; s < segs; s++) {
      const a = vOffset + s * 2;
      const bIdx = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, bIdx, c, bIdx, d, c);
    }
    vOffset += (segs + 1) * 2;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  return geom;
}

export class NatureSystem {
  public readonly group = new THREE.Group();
  private readonly grassMesh: THREE.InstancedMesh;
  private readonly grassUniforms = { uTime: { value: 0 }, uWindStrength: { value: 1.0 } };
  private readonly treeCanopyMat: THREE.MeshStandardMaterial;
  private readonly cloudMeshes: Array<{ sprite: THREE.Sprite; baseX: number; speed: number; amp: number }> = [];
  private readonly cloudTexture: THREE.CanvasTexture;
  private readonly emberPoints: THREE.Points;
  private readonly emberMaterial: THREE.ShaderMaterial;
  private readonly vijaySparks: THREE.Points;
  private readonly vijaySparkMat: THREE.ShaderMaterial;
  private readonly disposables: Array<{ dispose: () => void }> = [];

  constructor() {
    this.group.name = 'LivingNatureSystem';
    const rand = mulberry32(202799);

    // 1. GPU-Instanced Wind-Swaying Grass (35,000 desktop / 12,000 mobile)
    const targetCount = typeof window !== 'undefined' && window.innerWidth >= 1024 ? 35000 : 12000;
    const tuftGeom = createGrassTuftGeometry();
    this.disposables.push(tuftGeom);

    const grassMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    this.disposables.push(grassMat);

    grassMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.grassUniforms.uTime;
      shader.uniforms.uWindStrength = this.grassUniforms.uWindStrength;

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uTime;
          uniform float uWindStrength;
          varying float vBladeTip;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vBladeTip = uv.y;
          #ifdef USE_INSTANCING
            vec3 instBase = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          #else
            vec3 instBase = vec3(0.0);
          #endif
          float gust = sin(uTime * 1.9 + instBase.x * 0.14 + instBase.z * 0.11)
                     + 0.45 * cos(uTime * 3.1 - instBase.x * 0.25 + instBase.z * 0.19);
          float bend = uv.y * uv.y * 0.22 * uWindStrength;
          transformed.x += gust * bend;
          transformed.z += gust * 0.55 * bend;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          varying float vBladeTip;`
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          vec3 rootCol = vec3(0.14, 0.26, 0.11);
          vec3 tipCol  = vec3(0.56, 0.72, 0.28);
          diffuseColor.rgb *= mix(rootCol, tipCol, smoothstep(0.05, 0.98, vBladeTip));`
        );
    };

    this.grassMesh = new THREE.InstancedMesh(tuftGeom, grassMat, targetCount);
    this.grassMesh.castShadow = false;
    this.grassMesh.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const tintColor = new THREE.Color();
    let placed = 0;
    let attempts = 0;

    while (placed < targetCount && attempts < targetCount * 8) {
      attempts++;
      const z = -255 + rand() * 292; // +37 down to -255
      const x = (rand() - 0.5) * 180;
      if (!isBuildableGrass(x, z)) continue;

      const y = getTerrainHeight(x, z) - 0.04;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      const scaleXZ = 0.75 + rand() * 0.7;
      const scaleY = 0.7 + rand() * 0.95;
      dummy.scale.set(scaleXZ, scaleY, scaleXZ);
      dummy.updateMatrix();
      this.grassMesh.setMatrixAt(placed, dummy.matrix);

      // Subtle warm golden-green variation in AADI vs emerald in VIRASAT
      const warmMix = THREE.MathUtils.clamp((z + 110) / 140, 0, 1);
      tintColor.setRGB(
        0.85 + warmMix * 0.22 + (rand() - 0.5) * 0.14,
        0.92 + (rand() - 0.5) * 0.14,
        0.78 - warmMix * 0.12
      );
      this.grassMesh.setColorAt(placed, tintColor);
      placed++;
    }
    this.grassMesh.count = placed;
    this.grassMesh.instanceMatrix.needsUpdate = true;
    if (this.grassMesh.instanceColor) {
      this.grassMesh.instanceColor.needsUpdate = true;
    }
    this.group.add(this.grassMesh);

    // 2. Sculpted Valley Cypress & Banyan-Inspired Trees (Instanced)
    const trunkGeom = new THREE.CylinderGeometry(0.18, 0.42, 4.4, 7);
    trunkGeom.translate(0, 2.2, 0);
    const trunkMat = new THREE.MeshStandardMaterial({ color: '#4d3525', roughness: 0.92 });
    const canopyGeom = new THREE.IcosahedronGeometry(2.1, 1);
    canopyGeom.scale(1.15, 0.92, 1.15);
    this.treeCanopyMat = new THREE.MeshStandardMaterial({
      color: '#34582a',
      roughness: 0.84,
      flatShading: true,
    });
    this.disposables.push(trunkGeom, trunkMat, canopyGeom, this.treeCanopyMat);

    const maxTrees = 120;
    const trunks = new THREE.InstancedMesh(trunkGeom, trunkMat, maxTrees);
    const canopies = new THREE.InstancedMesh(canopyGeom, this.treeCanopyMat, maxTrees * 2);
    trunks.castShadow = true;
    trunks.receiveShadow = true;
    canopies.castShadow = true;
    canopies.receiveShadow = true;

    let treeIdx = 0;
    let tAttempts = 0;
    while (treeIdx < maxTrees && tAttempts < 3000) {
      tAttempts++;
      const z = -255 + rand() * 290;
      const side = rand() > 0.5 ? 1 : -1;
      const x = side * (22 + rand() * 68);
      if (!isBuildableGrass(x, z)) continue;
      // Keep central flight corridor open for camera sightlines
      if (Math.abs(x) < 19 && z > -170) continue;

      const y = getTerrainHeight(x, z) - 0.15;
      const s = 0.85 + rand() * 1.15;

      dummy.position.set(x, y, z);
      dummy.rotation.set((rand() - 0.5) * 0.08, rand() * Math.PI * 2, (rand() - 0.5) * 0.08);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunks.setMatrixAt(treeIdx, dummy.matrix);

      // Lower wide canopy
      dummy.position.set(x, y + 4.1 * s, z);
      dummy.scale.set(s * 1.15, s * 0.78, s * 1.15);
      dummy.updateMatrix();
      canopies.setMatrixAt(treeIdx * 2, dummy.matrix);

      // Upper crown cluster
      dummy.position.set(x + (rand() - 0.5) * 0.9 * s, y + 5.5 * s, z + (rand() - 0.5) * 0.9 * s);
      dummy.scale.set(s * 0.82, s * 0.95, s * 0.82);
      dummy.updateMatrix();
      canopies.setMatrixAt(treeIdx * 2 + 1, dummy.matrix);

      tintColor.setHSL(0.28 + (rand() - 0.5) * 0.05, 0.42, 0.24 + rand() * 0.1);
      canopies.setColorAt(treeIdx * 2, tintColor);
      canopies.setColorAt(treeIdx * 2 + 1, tintColor.clone().offsetHSL(0, 0, 0.04));

      treeIdx++;
    }
    trunks.count = treeIdx;
    canopies.count = treeIdx * 2;
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
    this.group.add(trunks, canopies);

    // 3. Volumetric Drifting Cloud Layers (Valley peaks + Cloud-Piercing VIJAY Deck)
    this.cloudTexture = createCloudBillboardTexture(256);
    this.disposables.push(this.cloudTexture);

    // High valley rim clouds
    for (let i = 0; i < 28; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.cloudTexture,
        color: '#fff4e6',
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      });
      this.disposables.push(mat);
      const sprite = new THREE.Sprite(mat);
      const baseX = (rand() - 0.5) * 260;
      const y = 34 + rand() * 18;
      const z = -340 + rand() * 380;
      const scale = 32 + rand() * 42;
      sprite.position.set(baseX, y, z);
      sprite.scale.set(scale * 1.9, scale * 0.72, 1);
      this.group.add(sprite);
      this.cloudMeshes.push({ sprite, baseX, speed: 0.15 + rand() * 0.25, amp: 8 + rand() * 12 });
    }

    // Luminous cloud-piercing layer strictly beneath the elevated VIJAY Sky-Arena (y = 21..25)
    for (let i = 0; i < 30; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.cloudTexture,
        color: '#a8c6f0',
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      });
      this.disposables.push(mat);
      const sprite = new THREE.Sprite(mat);
      const angle = (i / 30) * Math.PI * 2;
      const rad = 16 + rand() * 44;
      const baseX = Math.cos(angle) * rad * 1.25;
      const z = -274 + Math.sin(angle) * rad * 0.62;
      const y = 21.0 + rand() * 3.8;
      const scale = 20 + rand() * 20;
      sprite.position.set(baseX, y, z);
      sprite.scale.set(scale * 2.1, scale * 0.65, 1);
      this.group.add(sprite);
      this.cloudMeshes.push({ sprite, baseX, speed: 0.22 + rand() * 0.2, amp: 5 + rand() * 6 });
    }

    // 4. Floating Golden Dawn Embers & Sunlit Dust Motes (AADI + VIRASAT)
    const emberCount = 480;
    const emberPos = new Float32Array(emberCount * 3);
    const emberSeed = new Float32Array(emberCount);
    for (let i = 0; i < emberCount; i++) {
      emberPos[i * 3] = (rand() - 0.5) * 44;
      emberPos[i * 3 + 1] = 1.2 + rand() * 9.5;
      emberPos[i * 3 + 2] = -150 + rand() * 176;
      emberSeed[i] = rand() * 6.283;
    }
    const emberGeom = new THREE.BufferGeometry();
    emberGeom.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    emberGeom.setAttribute('aSeed', new THREE.BufferAttribute(emberSeed, 1));
    this.disposables.push(emberGeom);

    this.emberMaterial = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color('#FFBA66') } },
      vertexShader: `
        attribute float aSeed;
        uniform float uTime;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          p.y += mod(uTime * 0.55 + aSeed * 1.4, 4.5);
          p.x += sin(uTime * 0.9 + aSeed * 3.0) * 0.65;
          p.z += cos(uTime * 0.7 + aSeed * 2.0) * 0.65;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(24.0 / max(1.0, -mv.z), 1.5, 5.5);
          vAlpha = 0.45 + 0.45 * sin(uTime * 2.0 + aSeed * 6.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float g = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(uColor * 1.6, g * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.disposables.push(this.emberMaterial);
    this.emberPoints = new THREE.Points(emberGeom, this.emberMaterial);
    this.group.add(this.emberPoints);

    // 5. Ascending Championship Particles around VIJAY Sky-Arena
    const vCount = 320;
    const vPos = new Float32Array(vCount * 3);
    const vSeed = new Float32Array(vCount);
    for (let i = 0; i < vCount; i++) {
      const ang = rand() * Math.PI * 2;
      const rad = 2 + rand() * 24;
      vPos[i * 3] = Math.cos(ang) * rad;
      vPos[i * 3 + 1] = 32.0 + rand() * 14.0;
      vPos[i * 3 + 2] = -315 + Math.sin(ang) * rad;
      vSeed[i] = rand() * 6.283;
    }
    const vGeom = new THREE.BufferGeometry();
    vGeom.setAttribute('position', new THREE.BufferAttribute(vPos, 3));
    vGeom.setAttribute('aSeed', new THREE.BufferAttribute(vSeed, 1));
    this.disposables.push(vGeom);

    this.vijaySparkMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        attribute float aSeed;
        uniform float uTime;
        varying float vGoldMix;
        varying float vAlpha;
        void main() {
          vec3 p = position;
          p.y = 32.2 + mod((p.y - 32.2) + uTime * 0.9 + aSeed, 15.0);
          p.x += sin(uTime * 0.6 + aSeed * 4.0) * 0.4;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(28.0 / max(1.0, -mv.z), 1.8, 6.0);
          vGoldMix = step(0.5, fract(aSeed * 3.17));
          vAlpha = 0.5 + 0.45 * sin(uTime * 2.5 + aSeed * 5.0);
        }
      `,
      fragmentShader: `
        varying float vGoldMix;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          vec3 col = mix(vec3(0.22, 0.74, 0.98), vec3(0.95, 0.75, 0.32), vGoldMix);
          gl_FragColor = vec4(col * 1.8, smoothstep(0.5, 0.0, d) * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.disposables.push(this.vijaySparkMat);
    this.vijaySparks = new THREE.Points(vGeom, this.vijaySparkMat);
    this.group.add(this.vijaySparks);
  }

  public update(elapsed: number, progress: number): void {
    this.grassUniforms.uTime.value = elapsed;
    this.emberMaterial.uniforms.uTime.value = elapsed;
    this.vijaySparkMat.uniforms.uTime.value = elapsed;

    // Tint clouds subtly as time-of-day shifts from dawn peach to night cyan-silver
    const cloudTint = new THREE.Color('#FFEAD5');
    if (progress < 0.45) {
      cloudTint.lerp(new THREE.Color('#FFF8ED'), progress / 0.45);
    } else if (progress < 0.78) {
      cloudTint.set('#FFF8ED').lerp(new THREE.Color('#6F5D88'), (progress - 0.45) / 0.33);
    } else {
      cloudTint.set('#6F5D88').lerp(new THREE.Color('#4A6D9B'), (progress - 0.78) / 0.22);
    }

    for (const c of this.cloudMeshes) {
      c.sprite.position.x = c.baseX + Math.sin(elapsed * c.speed) * c.amp;
      (c.sprite.material as THREE.SpriteMaterial).color.copy(cloudTint);
    }
  }

  public dispose(): void {
    for (const item of this.disposables) {
      item.dispose();
    }
  }
}
