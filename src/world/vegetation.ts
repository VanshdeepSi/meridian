import * as THREE from 'three';
import { Tree } from '@dgreenheck/ez-tree';
import { createSandstonePBR } from './pbrTextures';
import { getPromenadeX, getRiverCenterX, getTerrainHeight } from './terrain';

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
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface PrototypeSpec {
  preset: string;
  tintHex: string;
  leafCount: number;
  levels: number;
  billboard: 'single' | 'double';
  leafSize: number;
  baseScale: number;
}

// 0: Medium-quality leafy prototype for 2nd trees on each side in AADI
// 1: Lighter-quality leafy prototype for distant VIRASAT/valley trees
const TREE_SPECS: PrototypeSpec[] = [
  {
    preset: 'Oak Medium',
    tintHex: '#52783E',
    leafCount: 18,
    levels: 3,
    billboard: 'double',
    leafSize: 2.9,
    baseScale: 0.25,
  },
  {
    preset: 'Ash Medium',
    tintHex: '#5F8448',
    leafCount: 10,
    levels: 2,
    billboard: 'single',
    leafSize: 3.3,
    baseScale: 0.24,
  },
];

export class VegetationSystem {
  public readonly group = new THREE.Group();
  private readonly bollardMats: THREE.MeshStandardMaterial[] = [];
  private readonly bollardLights: THREE.PointLight[] = [];
  private readonly disposables: Array<{ dispose: () => void }> = [];

  constructor() {
    this.group.name = 'BotanicalVegetationAndDetails';
    const rand = mulberry32(202744);

    const fallbackBark = createFallbackBarkTexture();
    const fallbackLeaf = createFallbackLeafTexture();
    this.disposables.push(fallbackBark, fallbackLeaf);

    const prototypes = TREE_SPECS.map((spec) => {
      const tree = new Tree();
      tree.loadPreset(spec.preset);
      tree.options.branch.levels = spec.levels;
      tree.options.leaves.count = spec.leafCount;
      tree.options.leaves.billboard = spec.billboard;
      tree.options.leaves.size = spec.leafSize;
      tree.options.leaves.alphaTest = 0.38;
      tree.options.leaves.tint = new THREE.Color(spec.tintHex).getHex();
      tree.generate();

      const ezBranchMat = tree.branchesMesh.material as THREE.MeshStandardMaterial;
      const ezLeafMat = tree.leavesMesh.material as THREE.MeshStandardMaterial;

      // IMPORTANT: Use fresh MeshStandardMaterial without ez-tree's non-instanced onBeforeCompile
      // shader so Three.js InstancedMesh applies instanceMatrix cleanly to every tree's leaves!
      const branchMat = new THREE.MeshStandardMaterial({
        map: ezBranchMat.map ?? fallbackBark,
        roughness: 0.92,
        metalness: 0.02,
      });

      const leafMat = new THREE.MeshStandardMaterial({
        map: ezLeafMat.map ?? fallbackLeaf,
        color: new THREE.Color(spec.tintHex),
        side: THREE.DoubleSide,
        alphaTest: 0.38,
        roughness: 0.78,
        metalness: 0.0,
      });

      ezBranchMat.dispose();
      ezLeafMat.dispose();

      this.disposables.push(
        tree.branchesMesh.geometry,
        tree.leavesMesh.geometry,
        branchMat,
        leafMat
      );

      return {
        branchGeom: tree.branchesMesh.geometry,
        branchMat,
        leafGeom: tree.leavesMesh.geometry,
        leafMat,
        spec,
        matrices: [] as THREE.Matrix4[],
      };
    });

    // 1st foreground trees removed; 2nd trees on each side use medium-quality (proto 0);
    // distant VIRASAT/valley trees use lesser-quality leaves (proto 1)
    const placements: Array<{ x: number; z: number; proto: number; scaleMul: number }> = [
      // 2nd trees on each side (AADI left & right — medium quality leaves)
      { x: -25, z: -32, proto: 0, scaleMul: 1.0 },
      { x: 26, z: -34, proto: 0, scaleMul: 1.0 },
      // Distant trees (VIRASAT & valley — lesser quality leaves)
      { x: -52, z: -96, proto: 1, scaleMul: 1.1 },
      { x: -50, z: -136, proto: 1, scaleMul: 1.0 },
      { x: 56, z: -98, proto: 1, scaleMul: 1.08 },
      { x: 58, z: -138, proto: 1, scaleMul: 1.02 },
      { x: -34, z: -172, proto: 1, scaleMul: 0.95 },
      { x: 34, z: -172, proto: 1, scaleMul: 0.95 },
    ];

    const dummy = new THREE.Object3D();
    for (const p of placements) {
      const y = getTerrainHeight(p.x, p.z);
      const proto = prototypes[p.proto];
      dummy.position.set(p.x, y - 0.35, p.z);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.setScalar(proto.spec.baseScale * p.scaleMul);
      dummy.updateMatrix();
      proto.matrices.push(dummy.matrix.clone());
    }

    for (const proto of prototypes) {
      if (proto.matrices.length === 0) continue;
      const branchesInst = new THREE.InstancedMesh(
        proto.branchGeom,
        proto.branchMat,
        proto.matrices.length
      );
      branchesInst.castShadow = true;
      branchesInst.receiveShadow = true;
      branchesInst.frustumCulled = false;

      const leavesInst = new THREE.InstancedMesh(
        proto.leafGeom,
        proto.leafMat,
        proto.matrices.length
      );
      leavesInst.castShadow = false;
      leavesInst.receiveShadow = true;
      leavesInst.frustumCulled = false;

      for (let i = 0; i < proto.matrices.length; i++) {
        branchesInst.setMatrixAt(i, proto.matrices[i]);
        leavesInst.setMatrixAt(i, proto.matrices[i]);
      }
      branchesInst.instanceMatrix.needsUpdate = true;
      leavesInst.instanceMatrix.needsUpdate = true;
      this.group.add(branchesInst, leavesInst);
    }

    // 2. Lightweight Stratified Boulders along river shorelines
    const boulderGeom = new THREE.IcosahedronGeometry(1, 1);
    const posAttr = boulderGeom.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      const n = 1 + 0.16 * Math.sin(vx * 3.2 + vy * 2.1);
      posAttr.setXYZ(i, vx * n, vy * n * 0.72, vz * n);
    }
    boulderGeom.computeVertexNormals();
    this.disposables.push(boulderGeom);

    const rockTex = createSandstonePBR(256, 1, 1);
    this.disposables.push(rockTex.map, rockTex.bumpMap, rockTex.roughnessMap);
    const boulderMat = new THREE.MeshStandardMaterial({
      map: rockTex.map,
      bumpMap: rockTex.bumpMap,
      bumpScale: 0.08,
      roughnessMap: rockTex.roughnessMap,
      roughness: 0.88,
      metalness: 0.04,
      color: '#9b8672',
    });
    this.disposables.push(boulderMat);

    const maxBoulders = 24;
    const boulders = new THREE.InstancedMesh(boulderGeom, boulderMat, maxBoulders);
    boulders.castShadow = false;
    boulders.receiveShadow = true;

    let bCount = 0;
    for (let i = 0; i < maxBoulders; i++) {
      const z = -155 + rand() * 180;
      const rcx = getRiverCenterX(z);
      const side = rand() > 0.5 ? 1 : -1;
      const x = rcx + side * (8.0 + rand() * 14);
      const y = getTerrainHeight(x, z);
      if (y < 0.05) continue;

      dummy.position.set(x, y - 0.28, z);
      dummy.rotation.set(rand() * 0.5, rand() * Math.PI * 2, rand() * 0.5);
      dummy.scale.set(0.7 + rand() * 1.4, 0.55 + rand() * 0.9, 0.7 + rand() * 1.3);
      dummy.updateMatrix();
      boulders.setMatrixAt(bCount, dummy.matrix);
      bCount++;
    }
    boulders.count = bCount;
    boulders.instanceMatrix.needsUpdate = true;
    this.group.add(boulders);

    // 3. Architectural Walkway Bollards along the stone promenade
    const postGeom = new THREE.CylinderGeometry(0.11, 0.14, 0.92, 8);
    const capGeom = new THREE.CylinderGeometry(0.14, 0.14, 0.14, 8);
    const lensGeom = new THREE.CylinderGeometry(0.115, 0.115, 0.12, 8);
    const postMat = new THREE.MeshStandardMaterial({
      color: '#252b36',
      roughness: 0.45,
      metalness: 0.72,
    });
    this.disposables.push(postGeom, capGeom, lensGeom, postMat);

    for (let z = -14; z >= -156; z -= 16) {
      if (z < -76 && z > -96) continue;
      const px = getPromenadeX(z);
      const side = z % 32 === 0 ? 1 : -1;
      const bx = px + side * 2.55;
      const by = getTerrainHeight(bx, z);

      const bollard = new THREE.Group();
      bollard.position.set(bx, by, z);

      const stem = new THREE.Mesh(postGeom, postMat);
      stem.position.y = 0.46;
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

  public update(_elapsed: number, progress: number): void {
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
