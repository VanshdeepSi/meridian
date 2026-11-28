import * as THREE from 'three';
import { Tree } from '@dgreenheck/ez-tree';
import { createSandstonePBR } from './pbrTextures';
import { getPromenadeX, getRiverCenterX, getTerrainHeight, isBuildableGrass } from './terrain';

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function createFallbackBarkTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4e3827';
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 6) {
    ctx.fillStyle = x % 12 === 0 ? 'rgba(32, 20, 12, 0.42)' : 'rgba(92, 68, 48, 0.3)';
    ctx.fillRect(x, 0, 3, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFallbackLeafTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(128, 128, 62, 108, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,235,210,0.6)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 226);
  ctx.lineTo(128, 30);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface PrototypeSpec {
  preset: string;
  tintHex: string;
  leafCount: number;
  baseScale: number;
}

const TREE_SPECS: PrototypeSpec[] = [
  { preset: 'Oak Medium', tintHex: '#4D6B3C', leafCount: 78, baseScale: 0.24 },
  { preset: 'Ash Medium', tintHex: '#5E7B48', leafCount: 72, baseScale: 0.23 },
  { preset: 'Pine Medium', tintHex: '#2C4634', leafCount: 84, baseScale: 0.25 },
  { preset: 'Bush 2', tintHex: '#3B5830', leafCount: 68, baseScale: 0.14 },
];

interface SwayEntry {
  node: THREE.Object3D;
  baseRotX: number;
  baseRotZ: number;
  phase: number;
  amp: number;
}

export class VegetationSystem {
  public readonly group = new THREE.Group();
  private readonly swayEntries: SwayEntry[] = [];
  private readonly bollardMats: THREE.MeshStandardMaterial[] = [];
  private readonly bollardLights: THREE.PointLight[] = [];
  private readonly disposables: Array<{ dispose: () => void }> = [];

  constructor() {
    this.group.name = 'BotanicalVegetationAndDetails';
    const rand = mulberry32(202744);

    // 1. Build 4 Botanical Prototypes once using @dgreenheck/ez-tree
    const fallbackBark = createFallbackBarkTexture();
    const fallbackLeaf = createFallbackLeafTexture();
    this.disposables.push(fallbackBark, fallbackLeaf);

    const prototypes = TREE_SPECS.map((spec) => {
      const tree = new Tree();
      tree.loadPreset(spec.preset);
      tree.options.branch.levels = 3;
      tree.options.leaves.count = spec.leafCount;
      tree.options.leaves.alphaTest = 0.45;
      tree.options.leaves.tint = new THREE.Color(spec.tintHex).getHex();
      tree.generate();

      const branchMat = tree.branchesMesh.material as THREE.MeshStandardMaterial;
      if (!branchMat.map) {
        branchMat.map = fallbackBark;
        branchMat.needsUpdate = true;
      }
      branchMat.roughness = 0.92;
      tree.branchesMesh.castShadow = true;
      tree.branchesMesh.receiveShadow = true;

      const leafMat = tree.leavesMesh.material as THREE.MeshStandardMaterial;
      if (!leafMat.map) {
        leafMat.map = fallbackLeaf;
        leafMat.needsUpdate = true;
      }
      leafMat.side = THREE.DoubleSide;
      leafMat.alphaTest = 0.45;
      leafMat.roughness = 0.78;
      leafMat.color.set(spec.tintHex);
      tree.leavesMesh.castShadow = false;
      tree.leavesMesh.receiveShadow = true;

      this.disposables.push(
        tree.branchesMesh.geometry,
        tree.leavesMesh.geometry,
        branchMat,
        leafMat
      );

      return { tree, spec };
    });

    // Place 56 varied-scale, varied-rotation botanical instances across valley banks & ridges
    let placedTrees = 0;
    let attempts = 0;
    const targetTrees = 56;

    while (placedTrees < targetTrees && attempts < 2400) {
      attempts++;
      const z = -265 + rand() * 298; // +33 down to -265
      const side = rand() > 0.5 ? 1 : -1;
      const x = side * (17 + rand() * 72);

      if (!isBuildableGrass(x, z)) continue;
      // Keep central flight corridor open
      if (Math.abs(x) < 18 && z > -172) continue;

      const y = getTerrainHeight(x, z);
      // Pick prototype biased by elevation (Pines higher up, Oaks/Ash on terraces, Bushes near banks)
      let protoIdx = 0;
      if (y > 8.5) {
        protoIdx = 2; // Pine Medium on ridges
      } else if (rand() < 0.24) {
        protoIdx = 3; // Bush 2
      } else {
        protoIdx = rand() < 0.52 ? 0 : 1; // Oak Medium or Ash Medium
      }

      const { tree, spec } = prototypes[protoIdx];
      const holder = new THREE.Group();
      const branches = new THREE.Mesh(tree.branchesMesh.geometry, tree.branchesMesh.material);
      branches.castShadow = true;
      branches.receiveShadow = true;
      const leaves = new THREE.Mesh(tree.leavesMesh.geometry, tree.leavesMesh.material);
      leaves.receiveShadow = true;
      holder.add(branches, leaves);

      const scale = spec.baseScale * (0.82 + rand() * 0.55);
      holder.position.set(x, y - 0.35, z);
      const rx = (rand() - 0.5) * 0.05;
      const rz = (rand() - 0.5) * 0.05;
      holder.rotation.set(rx, rand() * Math.PI * 2, rz);
      holder.scale.setScalar(scale);
      this.group.add(holder);

      this.swayEntries.push({
        node: holder,
        baseRotX: rx,
        baseRotZ: rz,
        phase: rand() * Math.PI * 2,
        amp: protoIdx === 3 ? 0.008 : 0.015,
      });
      placedTrees++;
    }

    // 2. Natural Stratified Boulders & Rock Outcrops (InstancedMesh)
    const boulderGeom = new THREE.IcosahedronGeometry(1, 2);
    const posAttr = boulderGeom.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      const n =
        1 +
        0.18 * Math.sin(vx * 3.2 + vy * 2.1) +
        0.12 * Math.cos(vz * 4.1 - vx * 1.7);
      posAttr.setXYZ(i, vx * n, vy * n * 0.72, vz * n);
    }
    boulderGeom.computeVertexNormals();
    this.disposables.push(boulderGeom);

    const rockTex = createSandstonePBR(256, 1, 1);
    this.disposables.push(rockTex.map, rockTex.bumpMap, rockTex.roughnessMap);
    const boulderMat = new THREE.MeshStandardMaterial({
      map: rockTex.map,
      bumpMap: rockTex.bumpMap,
      bumpScale: 0.09,
      roughnessMap: rockTex.roughnessMap,
      roughness: 0.88,
      metalness: 0.04,
      color: '#9b8672',
    });
    this.disposables.push(boulderMat);

    const maxBoulders = 64;
    const boulders = new THREE.InstancedMesh(boulderGeom, boulderMat, maxBoulders);
    boulders.castShadow = true;
    boulders.receiveShadow = true;

    const dummy = new THREE.Object3D();
    let bCount = 0;
    for (let i = 0; i < maxBoulders; i++) {
      const z = -160 + rand() * 190;
      const rcx = getRiverCenterX(z);
      const side = rand() > 0.5 ? 1 : -1;
      const x = rcx + side * (7.5 + rand() * 16);
      const y = getTerrainHeight(x, z);
      if (y < 0.05) continue;

      dummy.position.set(x, y - 0.28, z);
      dummy.rotation.set(rand() * 0.6, rand() * Math.PI * 2, rand() * 0.6);
      const sx = 0.65 + rand() * 1.65;
      const sy = 0.55 + rand() * 1.1;
      const sz = 0.65 + rand() * 1.5;
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      boulders.setMatrixAt(bCount, dummy.matrix);
      bCount++;
    }
    boulders.count = bCount;
    boulders.instanceMatrix.needsUpdate = true;
    this.group.add(boulders);

    // 3. Architectural Walkway Bollards along the stone promenade (illuminate in UDAAN twilight)
    const postGeom = new THREE.CylinderGeometry(0.11, 0.14, 0.92, 8);
    const capGeom = new THREE.CylinderGeometry(0.14, 0.14, 0.14, 8);
    const lensGeom = new THREE.CylinderGeometry(0.115, 0.115, 0.12, 8);
    const postMat = new THREE.MeshStandardMaterial({
      color: '#252b36',
      roughness: 0.45,
      metalness: 0.72,
    });
    this.disposables.push(postGeom, capGeom, lensGeom, postMat);

    for (let z = -14; z >= -156; z -= 14) {
      if (z < -76 && z > -96) continue; // skip bridge span
      const px = getPromenadeX(z);
      const side = z % 28 === 0 ? 1 : -1;
      const bx = px + side * 2.55;
      const by = getTerrainHeight(bx, z);

      const bollard = new THREE.Group();
      bollard.position.set(bx, by, z);

      const stem = new THREE.Mesh(postGeom, postMat);
      stem.position.y = 0.46;
      stem.castShadow = true;
      bollard.add(stem);

      const lensMat = new THREE.MeshStandardMaterial({
        color: '#ffe5ad',
        emissive: '#ffaa3b',
        emissiveIntensity: 0.15,
        roughness: 0.25,
      });
      this.disposables.push(lensMat);
      this.bollardMats.push(lensMat);

      const lens = new THREE.Mesh(lensGeom, lensMat);
      lens.position.y = 0.86;
      bollard.add(lens);

      const cap = new THREE.Mesh(capGeom, postMat);
      cap.position.y = 0.98;
      bollard.add(cap);

      if (z <= -112) {
        const pt = new THREE.PointLight('#ffb65c', 0, 9, 2);
        pt.position.set(0, 1.0, 0);
        bollard.add(pt);
        this.bollardLights.push(pt);
      }

      this.group.add(bollard);
    }
  }

  public update(elapsed: number, progress: number): void {
    for (const s of this.swayEntries) {
      s.node.rotation.x = s.baseRotX + Math.sin(elapsed * 1.15 + s.phase) * s.amp;
      s.node.rotation.z = s.baseRotZ + Math.cos(elapsed * 0.92 + s.phase * 1.3) * s.amp;
    }

    // Smoothly ignite walkway bollards as sky transitions to twilight/night
    const duskWeight = THREE.MathUtils.smoothstep(progress, 0.36, 0.64);
    const emissiveVal = THREE.MathUtils.lerp(0.15, 2.2, duskWeight);
    for (const mat of this.bollardMats) {
      mat.emissiveIntensity = emissiveVal;
    }
    const lightIntensity = THREE.MathUtils.lerp(0, 2.4, duskWeight);
    for (const pt of this.bollardLights) {
      pt.intensity = lightIntensity;
    }
  }

  public dispose(): void {
    for (const item of this.disposables) {
      item.dispose();
    }
  }
}
