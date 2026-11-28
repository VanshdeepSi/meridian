import * as THREE from 'three';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise2(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);

  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function ridgeFbm(x: number, z: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    const n = noise2(x * freq, z * freq) * 2 - 1;
    sum += (1 - Math.abs(n)) * amp;
    freq *= 2.05;
    amp *= 0.5;
  }
  return sum;
}

/**
 * Center X coordinate of the winding river channel along Z.
 * Connects the AADI stepwell basin, curves west of AADI courtyard, crosses
 * under the VIRASAT sandstone bridge at z = -86, and runs between Kabaddi & Hockey.
 */
export function getRiverCenterX(z: number): number {
  if (z >= 2) {
    return 0;
  }
  if (z >= -86) {
    const u = (2 - z) / 88; // 0 at z=+2 -> 1 at z=-86
    return -31 * Math.pow(Math.sin(u * Math.PI), 0.72);
  }
  return Math.sin((z + 86) * 0.055) * 3.4;
}

/**
 * Center X coordinate of the winding carved-stone -> athletic promenade path.
 */
export function getPromenadeX(z: number): number {
  if (z > -8) return 0;
  if (z >= -68) {
    return Math.sin(((z + 8) / 60) * Math.PI) * 5.0;
  }
  if (z >= -92) {
    // Straighten across arched bridge at z = -86
    const u = (z + 68) / -24;
    return (1 - smoothstep(0.3, 0.85, u)) * 1.5;
  }
  if (z >= -154) {
    // Runs along eastern riverbank beside Legends Boulevard
    const u = (-92 - z) / 62;
    return Math.sin(u * Math.PI) * 8.2;
  }
  return 0;
}

function boxMask(
  x: number,
  z: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number,
  feather: number
): number {
  const mx =
    smoothstep(minX - feather, minX, x) * (1 - smoothstep(maxX, maxX + feather, x));
  const mz =
    smoothstep(minZ - feather, minZ, z) * (1 - smoothstep(maxZ, maxZ + feather, z));
  return mx * mz;
}

/**
 * Deterministic terrain height function shared across terrain mesh, structures,
 * GPU-instanced grass placement, trees, and camera collision clearances.
 */
export function getTerrainHeight(x: number, z: number): number {
  // Base valley rolling ground + left/right sculpted mountain walls
  const absX = Math.abs(x);
  const valleyWidth = z < -158 && z > -288 ? 86 : 36;
  const flankFactor = smoothstep(valleyWidth, valleyWidth + 68, absX);

  const rollingHills = (noise2(x * 0.025 + 11.2, z * 0.025 - 4.7) - 0.35) * 3.6;
  const ridgeVal = ridgeFbm(x * 0.018 + 3.1, z * 0.018 + 7.4, 4);
  const mountainHeight = flankFactor * (14 + ridgeVal * 34);

  // Far front & back valley closure mountains so horizon is fully enclosed
  const southRidge = smoothstep(36, 65, z) * (12 + ridgeFbm(x * 0.02, z * 0.02, 3) * 26);
  const northRidge = smoothstep(-340, -375, z) * (24 + ridgeFbm(x * 0.022, z * 0.022, 4) * 34);

  let h = 1.6 + rollingHills * (1 - flankFactor * 0.4) + mountainHeight + southRidge + northRidge;

  // 1. AADI Stepwell Water Basin (z: +2..+34, x: -16..+16)
  const stepwellMask = boxMask(x, z, -15, 15, 2, 33, 6.5);
  h = THREE.MathUtils.lerp(h, -1.75, stepwellMask);

  // 2. AADI Sandstone Courtyard Plateau (z: -62..-8, x: -15..+23)
  const aadiCourtMask = boxMask(x, z, -14, 22, -62, -7, 6.0);
  h = THREE.MathUtils.lerp(h, 1.6, aadiCourtMask);

  // Gentle ghat step transition between courtyard (-7) and stepwell (+2)
  const ghatMask = boxMask(x, z, -11, 11, -7, 3, 2.5);
  const ghatT = smoothstep(-7, 3, z);
  h = THREE.MathUtils.lerp(h, THREE.MathUtils.lerp(1.6, -1.5, ghatT), ghatMask * 0.9);

  // 3. Winding River Channel from z = +4 to z = -168
  if (z < 6 && z > -172) {
    const rcx = getRiverCenterX(z);
    const halfW = z > -8 ? 10 : 5.6;
    const distRiver = Math.abs(x - rcx);
    const riverCarve = 1 - smoothstep(halfW - 1.5, halfW + 5.5, distRiver);
    const zFade = smoothstep(-172, -162, z) * (1 - smoothstep(1, 6, z));
    h = THREE.MathUtils.lerp(h, -1.35, riverCarve * zFade);
  }

  // 4. VIRASAT West Kabaddi, Mallakhamb & Outdoor Volleyball Terrace (x: -46..-13, z: -160..-86)
  const virasatWestMask = boxMask(x, z, -46, -13, -160, -86, 5.5);
  h = THREE.MathUtils.lerp(h, 2.0, virasatWestMask);

  // 5. VIRASAT East Field Hockey & Pavilion Lawn (x: +12..+52, z: -152..-88)
  const virasatEastMask = boxMask(x, z, 13, 52, -152, -88, 5.5);
  h = THREE.MathUtils.lerp(h, 2.0, virasatEastMask);

  // 6. UDAAN Multi-Sport Championship Complex Plateau (y = 4.2)
  const udaanMask = boxMask(x, z, -92, 92, -278, -162, 12.0);
  h = THREE.MathUtils.lerp(h, 4.2, udaanMask);

  // 7. VIJAY Sheer Basalt Sky-Peak (rises up to y = 30.8 beneath the y = 32 sky-arena)
  const vijayBaseMask = boxMask(x, z, -30, 30, -345, -285, 22.0);
  const peakCoreMask = boxMask(x, z, -24, 24, -338, -292, 14.0);
  h = THREE.MathUtils.lerp(h, 24.0 + ridgeVal * 5.0, vijayBaseMask * 0.92);
  h = THREE.MathUtils.lerp(h, 30.8, peakCoreMask);

  // 8. Promenade path flattening in AADI & VIRASAT (stop before/after arched river bridge at z=-86)
  if ((z < -6 && z > -78) || (z < -94 && z > -162)) {
    const px = getPromenadeX(z);
    const distP = Math.abs(x - px);
    const pMask = 1 - smoothstep(2.4, 5.2, distP);
    const targetP =
      z > -78 ? 1.65 : z > -148 ? 2.05 : THREE.MathUtils.lerp(2.05, 4.2, smoothstep(-148, -162, z));
    h = THREE.MathUtils.lerp(h, targetP, pMask * 0.85);
  }

  return h;
}

export function getTerrainSlope(x: number, z: number): number {
  const eps = 0.6;
  const hx1 = getTerrainHeight(x + eps, z);
  const hx0 = getTerrainHeight(x - eps, z);
  const hz1 = getTerrainHeight(x, z + eps);
  const hz0 = getTerrainHeight(x, z - eps);
  const dx = (hx1 - hx0) / (2 * eps);
  const dz = (hz1 - hz0) / (2 * eps);
  const ny = 1 / Math.sqrt(dx * dx + 1 + dz * dz);
  return 1 - ny;
}

/**
 * Ensures grass tufts never grow underwater, on sheer rock cliffs, inside courtyards,
 * on stone promenades, inside Kabaddi/Hockey pitches, or inside the UDAAN stadium/VIJAY peak.
 */
export function isBuildableGrass(x: number, z: number): boolean {
  if (z > 42 || z < -258) return false;
  if (Math.abs(x) > 105) return false;

  const h = getTerrainHeight(x, z);
  if (h < 0.48) return false;
  if (getTerrainSlope(x, z) > 0.32) return false;

  // Exclude AADI stepwell + sanctuary stone courtyard
  if (z >= -66 && z <= 36 && Math.abs(x) < 25 && x > -18) return false;
  // Exclude promenade walkway
  if (z < -6 && z > -164 && Math.abs(x - getPromenadeX(z)) < 4.2) return false;
  // Exclude VIRASAT West Kabaddi & Outdoor Volleyball terrace interior
  if (z >= -160 && z <= -86 && x >= -45 && x <= -13) return false;
  // Exclude VIRASAT East Hockey pitch interior
  if (z >= -151 && z <= -89 && x >= 14 && x <= 51) return false;
  // Exclude UDAAN Multi-Sport Championship Complex
  if (z <= -164 && z >= -278 && Math.abs(x) <= 90) return false;
  // Exclude Bridge & river bank approaches
  if (z >= -96 && z <= -76 && Math.abs(x) < 12) return false;
  // Exclude UDAAN tunnel + stadium bowl
  if (z <= -156 && Math.abs(x) < 58) return false;

  return true;
}

/**
 * Builds the continuous 260 x 440 sculpted terrain mesh with custom multi-biome
 * GLSL shader injected into MeshStandardMaterial so shadows, lighting, and fog remain native.
 */
export function createValleyTerrain(): THREE.Mesh {
  const width = 260;
  const depth = 440;
  const segX = 220;
  const segZ = 320;
  const centerZ = -155; // spans z: +65 to -375

  const geom = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geom.rotateX(-Math.PI / 2);

  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const wx = pos.getX(i);
    const wz = pos.getZ(i) + centerZ;
    pos.setZ(i, wz);
    pos.setY(i, getTerrainHeight(wx, wz));
  }
  geom.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.04,
  });

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 urjaWP = modelMatrix * vec4(transformed, 1.0);
        vWorldPos = urjaWP.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;

        float urjaHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float urjaNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(urjaHash(i + vec2(0.0, 0.0)), urjaHash(i + vec2(1.0, 0.0)), u.x),
            mix(urjaHash(i + vec2(0.0, 1.0)), urjaHash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        float urjaFbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * urjaNoise(p);
            p *= 2.07;
            a *= 0.5;
          }
          return v;
        }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float dn = -vWorldPos.z;
        float elev = vWorldPos.y;
        float slope = 1.0 - clamp(vWorldNormal.y, 0.0, 1.0);

        float microA = urjaFbm(vWorldPos.xz * 0.22);
        float microB = urjaNoise(vWorldPos.xz * 1.45);
        float detail = (microA - 0.5) * 0.22 + (microB - 0.5) * 0.09;

        // Zone weights along northward valley distance (dn = -z)
        float wVirasat = smoothstep(58.0, 82.0, dn) * (1.0 - smoothstep(148.0, 172.0, dn));
        float wUdaan   = smoothstep(152.0, 175.0, dn) * (1.0 - smoothstep(248.0, 276.0, dn));
        float wVijay   = smoothstep(255.0, 285.0, dn);
        float wAadi    = clamp(1.0 - wVirasat - wUdaan - wVijay, 0.0, 1.0);

        vec3 colWetSand   = vec3(0.42, 0.31, 0.20) + detail * 0.14;
        vec3 colAadiEarth = mix(vec3(0.56, 0.36, 0.22), vec3(0.71, 0.50, 0.31), microA);
        vec3 colGrass     = mix(vec3(0.18, 0.34, 0.15), vec3(0.32, 0.45, 0.19), microA);
        vec3 colUdaan     = mix(vec3(0.15, 0.19, 0.25), vec3(0.22, 0.26, 0.32), microA);
        vec3 colVijayRock = mix(vec3(0.06, 0.08, 0.12), vec3(0.11, 0.14, 0.20), microA);

        // Strata lines on steep mountain cliff faces
        float strata = sin(elev * 1.35 + microA * 4.0) * 0.5 + 0.5;
        vec3 colCliffDay   = mix(vec3(0.35, 0.24, 0.17), vec3(0.52, 0.36, 0.25), strata);
        vec3 colCliffNight = mix(vec3(0.08, 0.10, 0.14), vec3(0.14, 0.17, 0.23), strata);
        vec3 colCliff      = mix(colCliffDay, colCliffNight, smoothstep(155.0, 250.0, dn));

        vec3 groundCol = colAadiEarth * wAadi
                       + mix(colAadiEarth, colGrass, 0.85) * wVirasat
                       + colUdaan * wUdaan
                       + colVijayRock * wVijay;

        // Soft grass on AADI upper banks
        float bankGrass = smoothstep(1.9, 5.0, elev) * (1.0 - smoothstep(10.0, 18.0, elev)) * wAadi;
        groundCol = mix(groundCol, colGrass * 0.88, bankGrass * 0.55);

        // Blend natural sandy riverbank along water edge y = 0..1.35
        float shoreMask = (1.0 - smoothstep(-0.15, 1.35, elev)) * (1.0 - wUdaan) * (1.0 - wVijay);
        groundCol = mix(groundCol, colWetSand, shoreMask * 0.88);

        // Blend mountain cliffs by slope and high peaks
        float cliffMask = smoothstep(0.18, 0.46, slope) + smoothstep(14.0, 28.0, elev) * (1.0 - wVijay) * 0.45;
        groundCol = mix(groundCol, colCliff, clamp(cliffMask, 0.0, 1.0));

        // Add subtle micro-detail modulation
        groundCol *= (1.0 + detail * 0.55);
        diffuseColor.rgb *= groundCol;`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float wetShore = 1.0 - smoothstep(0.0, 0.65, vWorldPos.y);
        float vijayWet = smoothstep(260.0, 290.0, -vWorldPos.z) * smoothstep(28.0, 31.0, vWorldPos.y);
        roughnessFactor = mix(roughnessFactor, 0.34, clamp(wetShore + vijayWet * 0.65, 0.0, 0.9));`
      );
  };

  const mesh = new THREE.Mesh(geom, mat);
  mesh.name = 'LivingValleyTerrain';
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  return mesh;
}
