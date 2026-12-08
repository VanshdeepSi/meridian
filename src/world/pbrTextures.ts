import * as THREE from 'three';

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Seamless tileable water normal map computed via periodic integer-harmonic
 * heightfields and finite-difference gradients packed into RGB normals.
 */
export function createWaterNormalsTexture(size = 512): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(size, size);
  const img = ctx.createImageData(size, size);
  const heights = new Float32Array(size * size);

  const waves = [
    { fx: 2, fy: 3, amp: 0.42, phase: 0.4 },
    { fx: -4, fy: 2, amp: 0.28, phase: 1.7 },
    { fx: 6, fy: -5, amp: 0.16, phase: 2.3 },
    { fx: -9, fy: 7, amp: 0.11, phase: 0.9 },
    { fx: 13, fy: 11, amp: 0.07, phase: 4.1 },
    { fx: -17, fy: 14, amp: 0.045, phase: 3.3 },
    { fx: 23, fy: -19, amp: 0.025, phase: 5.2 },
  ];

  const tau = Math.PI * 2;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      let h = 0;
      for (let i = 0; i < waves.length; i++) {
        const w = waves[i];
        h += Math.sin(tau * (w.fx * u + w.fy * v) + w.phase) * w.amp;
      }
      heights[y * size + x] = h;
    }
  }

  const strength = 2.6;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;

      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);

      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return configureTexture(canvas, 1, 1, false);
}

/**
 * Carved Red Sandstone PBR set: geological strata, masonry joints, mineral speckles.
 */
export function createSandstonePBR(size = 512, repeatX = 2, repeatY = 2): PBRTextureSet {
  const rand = mulberry32(202701);
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);

  aCtx.fillStyle = '#a85a3a';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#8a8a8a';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#d8d8d8'; // ~0.85 roughness
  rCtx.fillRect(0, 0, size, size);

  // Horizontal sedimentary strata
  for (let y = 0; y < size; y += 3) {
    const wave = Math.sin(y * 0.045) * 14 + (rand() - 0.5) * 18;
    const r = Math.min(255, Math.max(0, 174 + wave));
    const g = Math.min(255, Math.max(0, 94 + wave * 0.65));
    const b = Math.min(255, Math.max(0, 62 + wave * 0.4));
    aCtx.fillStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, 0.42)`;
    aCtx.fillRect(0, y, size, 3);

    const bv = Math.min(255, Math.max(0, 136 + wave * 1.4)) | 0;
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, size, 3);
  }

  // Masonry stone block courses
  const rows = 6;
  const rowH = size / rows;
  for (let row = 0; row < rows; row++) {
    const y = row * rowH;
    const cols = 3;
    const colW = size / cols;
    const offset = row % 2 === 0 ? 0 : colW * 0.5;

    for (let col = -1; col <= cols; col++) {
      const x = col * colW + offset;
      const tint = (rand() - 0.5) * 20;
      aCtx.fillStyle = `rgba(${(180 + tint) | 0}, ${(100 + tint * 0.6) | 0}, ${(65 + tint * 0.4) | 0}, 0.22)`;
      aCtx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      // Chiseled mortar grooves
      aCtx.strokeStyle = 'rgba(64, 30, 18, 0.55)';
      aCtx.lineWidth = 3;
      aCtx.strokeRect(x, y, colW, rowH);

      bCtx.strokeStyle = 'rgb(42, 42, 42)';
      bCtx.lineWidth = 4;
      bCtx.strokeRect(x, y, colW, rowH);

      rCtx.strokeStyle = 'rgb(245, 245, 245)';
      rCtx.lineWidth = 4;
      rCtx.strokeRect(x, y, colW, rowH);
    }
  }

  // Mineral grain speckles
  for (let i = 0; i < 9000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1 + rand() * 2.5;
    const light = rand() > 0.5;
    aCtx.fillStyle = light ? 'rgba(232, 185, 118, 0.16)' : 'rgba(72, 32, 20, 0.18)';
    aCtx.fillRect(x, y, w, w);
    bCtx.fillStyle = light ? 'rgba(200,200,200,0.22)' : 'rgba(70,70,70,0.22)';
    bCtx.fillRect(x, y, w, w);
  }

  return {
    map: configureTexture(albedoC, repeatX, repeatY, true),
    bumpMap: configureTexture(bumpC, repeatX, repeatY, false),
    roughnessMap: configureTexture(roughC, repeatX, repeatY, false),
  };
}

/**
 * Raked Terracotta Earth Ring PBR set with concentric rake grooves.
 */
export function createRakedEarthPBR(size = 512): PBRTextureSet {
  const rand = mulberry32(202702);
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);

  aCtx.fillStyle = '#9c4b2c';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#dedede';
  rCtx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;

  for (let r = 8; r < size * 0.72; r += 5) {
    const shade = Math.sin(r * 0.45) * 14;
    aCtx.strokeStyle = `rgba(${(152 + shade) | 0}, ${(72 + shade * 0.5) | 0}, ${(42 + shade * 0.3) | 0}, 0.45)`;
    aCtx.lineWidth = 2.5;
    aCtx.beginPath();
    aCtx.arc(cx, cy, r, 0, Math.PI * 2);
    aCtx.stroke();

    const bv = (130 + shade * 2.5) | 0;
    bCtx.strokeStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.lineWidth = 2.5;
    bCtx.beginPath();
    bCtx.arc(cx, cy, r, 0, Math.PI * 2);
    bCtx.stroke();
  }

  for (let i = 0; i < 8000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 2;
    aCtx.fillStyle = rand() > 0.45 ? 'rgba(210, 128, 72, 0.22)' : 'rgba(65, 28, 16, 0.22)';
    aCtx.fillRect(x, y, s, s);
  }

  return {
    map: configureTexture(albedoC, 1, 1, true),
    bumpMap: configureTexture(bumpC, 1, 1, false),
    roughnessMap: configureTexture(roughC, 1, 1, false),
  };
}



/**
 * High-res Tamped Clay Contact Court with chalk-white baulk, bonus, mid-line & lobbies.
 */
export function createTampedClayCourtTexture(size = 1024): PBRTextureSet {
  const rand = mulberry32(202703);
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);

  aCtx.fillStyle = '#a34d2c';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e0e0e0';
  rCtx.fillRect(0, 0, size, size);

  // Subtle tamped clay variations
  for (let i = 0; i < 14000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1.5 + rand() * 3.5;
    aCtx.fillStyle = rand() > 0.5 ? 'rgba(186, 102, 58, 0.20)' : 'rgba(92, 40, 20, 0.20)';
    aCtx.fillRect(x, y, w, w);
    bCtx.fillStyle = rand() > 0.5 ? 'rgba(155,155,155,0.2)' : 'rgba(105,105,105,0.2)';
    bCtx.fillRect(x, y, w, w);
  }

  const m = size * 0.08;
  const w = size - m * 2;
  const h = size - m * 2;
  const lobbyW = w * 0.11;

  aCtx.strokeStyle = '#f6efe4';
  aCtx.lineWidth = 7;
  aCtx.strokeRect(m, m, w, h);

  // Lobby side strips
  aCtx.beginPath();
  aCtx.moveTo(m + lobbyW, m);
  aCtx.lineTo(m + lobbyW, m + h);
  aCtx.moveTo(m + w - lobbyW, m);
  aCtx.lineTo(m + w - lobbyW, m + h);
  aCtx.stroke();

  // Mid-line
  const midY = size * 0.5;
  aCtx.lineWidth = 8;
  aCtx.beginPath();
  aCtx.moveTo(m, midY);
  aCtx.lineTo(m + w, midY);
  aCtx.stroke();

  // Baulk & Bonus lines (both halves)
  const baulkOffset = h * 0.24;
  const bonusOffset = h * 0.34;
  aCtx.lineWidth = 6;
  for (const dir of [-1, 1]) {
    const by = midY + dir * baulkOffset;
    const bny = midY + dir * bonusOffset;
    aCtx.beginPath();
    aCtx.moveTo(m + lobbyW, by);
    aCtx.lineTo(m + w - lobbyW, by);
    aCtx.moveTo(m + lobbyW, bny);
    aCtx.lineTo(m + w - lobbyW, bny);
    aCtx.stroke();
  }

  // Soft chalk dust near lines
  for (let i = 0; i < 600; i++) {
    const x = m + rand() * w;
    const y = m + rand() * h;
    aCtx.fillStyle = 'rgba(246, 239, 228, 0.10)';
    aCtx.fillRect(x, y, 2, 2);
  }

  return {
    map: configureTexture(albedoC, 1, 1, true),
    bumpMap: configureTexture(bumpC, 1, 1, false),
    roughnessMap: configureTexture(roughC, 1, 1, false),
  };
}



/**
 * Classic Field Hockey Astro-Emerald Turf with crisp D-circle markings.
 */
export function createHockeyPitchTexture(size = 1024): PBRTextureSet {
  const rand = mulberry32(202704);
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);

  const stripes = 14;
  const stripeH = size / stripes;
  for (let i = 0; i < stripes; i++) {
    aCtx.fillStyle = i % 2 === 0 ? '#1b663f' : '#217549';
    aCtx.fillRect(0, i * stripeH, size, stripeH + 1);
  }

  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#c4c4c4';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 12000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    aCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(10,35,20,0.08)';
    aCtx.fillRect(x, y, 2, 2);
  }

  const m = size * 0.06;
  const pw = size - m * 2;
  const ph = size - m * 2;

  aCtx.strokeStyle = '#f7fafc';
  aCtx.lineWidth = 6;
  aCtx.strokeRect(m, m, pw, ph);

  // Center line & 23m lines
  aCtx.beginPath();
  aCtx.moveTo(m, size * 0.5);
  aCtx.lineTo(m + pw, size * 0.5);
  aCtx.moveTo(m, m + ph * 0.25);
  aCtx.lineTo(m + pw, m + ph * 0.25);
  aCtx.moveTo(m, m + ph * 0.75);
  aCtx.lineTo(m + pw, m + ph * 0.75);
  aCtx.stroke();

  // Shooting D-circles
  const dRad = pw * 0.26;
  aCtx.beginPath();
  aCtx.arc(size * 0.5, m, dRad, 0, Math.PI, false);
  aCtx.stroke();
  aCtx.beginPath();
  aCtx.arc(size * 0.5, m + ph, dRad, Math.PI, Math.PI * 2, false);
  aCtx.stroke();

  return {
    map: configureTexture(albedoC, 1, 1, true),
    bumpMap: configureTexture(bumpC, 1, 1, false),
    roughnessMap: configureTexture(roughC, 1, 1, false),
  };
}



/**
 * Broadcast Stadium Mowed Emerald Turf PBR set with full Football markings.
 */
export function createStadiumTurfPBR(size = 1024): PBRTextureSet {
  const rand = mulberry32(202705);
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);

  const stripes = 18;
  const stripeH = size / stripes;
  for (let i = 0; i < stripes; i++) {
    aCtx.fillStyle = i % 2 === 0 ? '#185b33' : '#206f3e';
    aCtx.fillRect(0, i * stripeH, size, stripeH + 1);
    rCtx.fillStyle = i % 2 === 0 ? '#d2d2d2' : '#bcbcbc';
    rCtx.fillRect(0, i * stripeH, size, stripeH + 1);
  }

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 16000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    aCtx.fillStyle = rand() > 0.5 ? 'rgba(130, 215, 130, 0.06)' : 'rgba(8, 28, 15, 0.10)';
    aCtx.fillRect(x, y, 1.5, 3);
    bCtx.fillStyle = rand() > 0.5 ? 'rgba(175,175,175,0.22)' : 'rgba(85,85,85,0.22)';
    bCtx.fillRect(x, y, 2, 2);
  }

  const m = size * 0.055;
  const pw = size - m * 2;
  const ph = size - m * 2;

  aCtx.strokeStyle = 'rgba(248, 252, 255, 0.94)';
  aCtx.lineWidth = 6;
  aCtx.strokeRect(m, m, pw, ph);

  // Halfway line & center circle
  aCtx.beginPath();
  aCtx.moveTo(m, size * 0.5);
  aCtx.lineTo(m + pw, size * 0.5);
  aCtx.stroke();

  aCtx.beginPath();
  aCtx.arc(size * 0.5, size * 0.5, pw * 0.145, 0, Math.PI * 2);
  aCtx.stroke();

  aCtx.fillStyle = '#ffffff';
  aCtx.beginPath();
  aCtx.arc(size * 0.5, size * 0.5, 6, 0, Math.PI * 2);
  aCtx.fill();

  // Penalty boxes & 6-yard boxes
  const boxW = pw * 0.54;
  const boxH = ph * 0.165;
  const smallW = pw * 0.26;
  const smallH = ph * 0.062;

  aCtx.strokeRect(size * 0.5 - boxW * 0.5, m, boxW, boxH);
  aCtx.strokeRect(size * 0.5 - smallW * 0.5, m, smallW, smallH);
  aCtx.strokeRect(size * 0.5 - boxW * 0.5, m + ph - boxH, boxW, boxH);
  aCtx.strokeRect(size * 0.5 - smallW * 0.5, m + ph - smallH, smallW, smallH);

  // Penalty arcs
  aCtx.beginPath();
  aCtx.arc(size * 0.5, m + ph * 0.115, pw * 0.11, 0.62, Math.PI - 0.62);
  aCtx.stroke();
  aCtx.beginPath();
  aCtx.arc(size * 0.5, m + ph - ph * 0.115, pw * 0.11, Math.PI + 0.62, Math.PI * 2 - 0.62);
  aCtx.stroke();

  return {
    map: configureTexture(albedoC, 1, 1, true),
    bumpMap: configureTexture(bumpC, 1, 1, false),
    roughnessMap: configureTexture(roughC, 1, 1, false),
  };
}



/**
 * Brushed Dark Basalt & Titanium PBR set for the HORIZON Observatory.
 */
export function createBasaltTitaniumPBR(size = 512, repeatX = 3, repeatY = 3): PBRTextureSet {
  const rand = mulberry32(202706);
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);

  aCtx.fillStyle = '#151b26';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#828282';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#686868'; // Semi-polished titanium/basalt ~0.4 roughness
  rCtx.fillRect(0, 0, size, size);

  // Fine directional brushed metallic micro-streaks
  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 18 + rand() * 72;
    const bright = rand() > 0.5;
    aCtx.fillStyle = bright ? 'rgba(95, 118, 152, 0.12)' : 'rgba(8, 12, 18, 0.24)';
    aCtx.fillRect(x, y, len, 1);
    rCtx.fillStyle = bright ? 'rgba(80,80,80,0.2)' : 'rgba(130,130,130,0.2)';
    rCtx.fillRect(x, y, len, 1);
  }

  // Architectural hexagonal/grid seam lines
  const step = size / 4;
  aCtx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  aCtx.lineWidth = 2;
  bCtx.strokeStyle = 'rgb(42, 42, 42)';
  bCtx.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    const p = i * step;
    aCtx.beginPath();
    aCtx.moveTo(p, 0);
    aCtx.lineTo(p, size);
    aCtx.moveTo(0, p);
    aCtx.lineTo(size, p);
    aCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(p, 0);
    bCtx.lineTo(p, size);
    bCtx.moveTo(0, p);
    bCtx.lineTo(size, p);
    bCtx.stroke();
  }

  return {
    map: configureTexture(albedoC, repeatX, repeatY, true),
    bumpMap: configureTexture(bumpC, repeatX, repeatY, false),
    roughnessMap: configureTexture(roughC, repeatX, repeatY, false),
  };
}

/**
 * Soft multi-lobed radial volumetric cloud sprite texture.
 */
export function createCloudBillboardTexture(size = 256): THREE.CanvasTexture {
  const rand = mulberry32(202707);
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.clearRect(0, 0, size, size);

  const puffs = [
    { x: 0.5, y: 0.52, r: 0.34, a: 0.45 },
    { x: 0.32, y: 0.56, r: 0.24, a: 0.38 },
    { x: 0.68, y: 0.56, r: 0.25, a: 0.38 },
    { x: 0.44, y: 0.40, r: 0.23, a: 0.34 },
    { x: 0.60, y: 0.44, r: 0.21, a: 0.34 },
  ];

  for (let i = 0; i < 6; i++) {
    puffs.push({
      x: 0.28 + rand() * 0.44,
      y: 0.38 + rand() * 0.26,
      r: 0.14 + rand() * 0.14,
      a: 0.24,
    });
  }

  for (const puff of puffs) {
    const cx = puff.x * size;
    const cy = puff.y * size;
    const r = puff.r * size;
    const grad = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
    grad.addColorStop(0, `rgba(255, 250, 244, ${puff.a})`);
    grad.addColorStop(0.55, `rgba(235, 240, 250, ${puff.a * 0.45})`);
    grad.addColorStop(1, 'rgba(235, 240, 250, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Dynamic 3D Stadium LED Perimeter Ribbon CanvasTexture.
 * Updates live with MERIDIAN scores and scrolls across the 360-deg stadium board.
 */
export class LiveLedRibbon {
  public readonly texture: THREE.CanvasTexture;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private tickerText =
    "NORTHSTAR FC 2 - 1 IRONVALE · LIVE 74'   ◆   MERIDIAN LIVE · ELEV. 1,420M   ◆   SOLARIS BC 68 - 64 HIGHLAND · Q4   ◆   CRESTLINE 1 - 1 VANGUARD   ◆   ";
  private scrollX = 0;
  private accumulator = 0;

  constructor() {
    const [canvas, ctx] = makeCanvas(2048, 128);
    this.canvas = canvas;
    this.ctx = ctx;
    this.texture = new THREE.CanvasTexture(canvas);
    this.texture.wrapS = THREE.RepeatWrapping;
    this.texture.wrapT = THREE.ClampToEdgeWrapping;
    this.texture.repeat.set(4, 1);
    this.texture.anisotropy = 8;
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.redraw(0);
  }

  public setHeadline(headline: string): void {
    if (this.tickerText !== headline) {
      this.tickerText = headline;
      this.redraw(this.scrollX);
    }
  }

  public update(delta: number): void {
    this.accumulator += delta;
    if (this.accumulator < 1 / 24) return;
    this.scrollX = (this.scrollX + this.accumulator * 150) % 2048;
    this.accumulator = 0;
    this.redraw(this.scrollX);
  }

  private redraw(offset: number): void {
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;

    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#09111E');
    grad.addColorStop(0.5, '#132036');
    grad.addColorStop(1, '#09111E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Top & bottom warm-amber & electric-cyan stadium borders
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(0, 0, w, 8);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(0, h - 8, w, 8);

    ctx.font = '700 54px "Clash Display", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F8FAFC';
    const textWidth = Math.max(1100, ctx.measureText(this.tickerText).width);
    const shift = offset % textWidth;

    for (let x = -shift; x < w + textWidth; x += textWidth) {
      ctx.fillText(this.tickerText, x, h * 0.52);
    }

    this.texture.needsUpdate = true;
  }

  public dispose(): void {
    this.texture.dispose();
  }
}

/**
/**
 * Dynamic CanvasTexture for HORIZON Floating 3D Holographic Glass Monoliths.
 */
export class HologramDisplay {
  public readonly texture: THREE.CanvasTexture;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;

  constructor(title: string, lines: string[], accentHex = '#38BDF8') {
    const [canvas, ctx] = makeCanvas(512, 640);
    this.canvas = canvas;
    this.ctx = ctx;
    this.texture = new THREE.CanvasTexture(canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.renderContent(title, lines, accentHex);
  }

  public renderContent(title: string, lines: string[], accentHex = '#38BDF8'): void {
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(7, 15, 30, 0.84)';
    ctx.fillRect(10, 10, w - 20, h - 20);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    // Scanline texture
    ctx.fillStyle = 'rgba(56, 189, 248, 0.05)';
    for (let y = 20; y < h - 20; y += 10) {
      ctx.fillRect(16, y, w - 32, 2);
    }

    ctx.fillStyle = accentHex;
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText('MERIDIAN · HORIZON TELEMETRY', 38, 64);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 34px "Clash Display", sans-serif';
    ctx.fillText(title, 38, 120);

    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(38, 146);
    ctx.lineTo(w - 38, 146);
    ctx.stroke();

    lines.forEach((line, idx) => {
      const y = 210 + idx * 72;
      ctx.fillStyle = idx === 0 ? '#E8B954' : '#E2E8F0';
      ctx.font = idx === 0 ? '700 28px "JetBrains Mono", monospace' : '500 25px "JetBrains Mono", monospace';
      ctx.fillText(line, 38, y);

      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(38, y + 18, w - 76, 1.5);
    });

    ctx.fillStyle = '#38BDF8';
    ctx.font = '500 19px "JetBrains Mono", monospace';
    ctx.fillText('LIVE SYNCED · MERIDIAN VALLEY', 38, h - 46);

    this.texture.needsUpdate = true;
  }

  public dispose(): void {
    this.texture.dispose();
  }
}

/**
 * Radial-mowed Cricket Oval PBR set: alternating concentric turf rings, 30-yard fielding oval,
 * white boundary line, and 22-yard rolled terracotta-clay center pitch with crisp white creases.
 */
export function createCricketOvalPBR(size = 1024): PBRTextureSet {
  const rand = mulberry32(202788);
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);

  const cx = size * 0.5;
  const cy = size * 0.5;

  aCtx.fillStyle = '#1b5e34';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e0e0e0';
  rCtx.fillRect(0, 0, size, size);

  // Concentric radial mowed grass rings
  const ringCount = 14;
  const maxR = size * 0.49;
  for (let i = ringCount; i >= 1; i--) {
    const r = (i / ringCount) * maxR;
    aCtx.fillStyle = i % 2 === 0 ? '#1f6a3b' : '#185730';
    aCtx.beginPath();
    aCtx.arc(cx, cy, r, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Subtle turf grain
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    aCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
    aCtx.fillRect(x, y, 2, 2);
  }

  // Outer boundary rope line
  aCtx.strokeStyle = 'rgba(248, 250, 252, 0.94)';
  aCtx.lineWidth = 6;
  aCtx.beginPath();
  aCtx.arc(cx, cy, size * 0.455, 0, Math.PI * 2);
  aCtx.stroke();

  // 30-yard fielding circle (dashed oval around pitch)
  aCtx.save();
  aCtx.strokeStyle = 'rgba(248, 250, 252, 0.86)';
  aCtx.lineWidth = 4;
  aCtx.setLineDash([12, 10]);
  aCtx.beginPath();
  aCtx.ellipse(cx, cy, size * 0.24, size * 0.29, 0, 0, Math.PI * 2);
  aCtx.stroke();
  aCtx.restore();

  // Central 22-yard rolled terracotta-clay pitch square
  const pitchW = size * 0.052;
  const pitchH = size * 0.25;
  const px = cx - pitchW * 0.5;
  const py = cy - pitchH * 0.5;

  aCtx.fillStyle = '#c59b6d';
  aCtx.fillRect(px - 22, py - 8, pitchW + 44, pitchH + 16);
  aCtx.fillStyle = '#d3aa7a';
  aCtx.fillRect(px, py, pitchW, pitchH);
  rCtx.fillStyle = '#c2c2c2';
  rCtx.fillRect(px, py, pitchW, pitchH);

  // Crisp white bowling, popping, and return creases
  aCtx.strokeStyle = '#ffffff';
  aCtx.lineWidth = 2.6;
  const topStumpY = py + pitchH * 0.14;
  const botStumpY = py + pitchH * 0.86;
  const topPopY = topStumpY + pitchH * 0.075;
  const botPopY = botStumpY - pitchH * 0.075;

  // Bowling creases
  aCtx.beginPath();
  aCtx.moveTo(px + 4, topStumpY);
  aCtx.lineTo(px + pitchW - 4, topStumpY);
  aCtx.moveTo(px + 4, botStumpY);
  aCtx.lineTo(px + pitchW - 4, botStumpY);
  // Popping creases
  aCtx.moveTo(px - 6, topPopY);
  aCtx.lineTo(px + pitchW + 6, topPopY);
  aCtx.moveTo(px - 6, botPopY);
  aCtx.lineTo(px + pitchW + 6, botPopY);
  // Return creases
  aCtx.moveTo(px + 8, py + 4);
  aCtx.lineTo(px + 8, topPopY);
  aCtx.moveTo(px + pitchW - 8, py + 4);
  aCtx.lineTo(px + pitchW - 8, topPopY);
  aCtx.moveTo(px + 8, botPopY);
  aCtx.lineTo(px + 8, py + pitchH - 4);
  aCtx.moveTo(px + pitchW - 8, botPopY);
  aCtx.lineTo(px + pitchW - 8, py + pitchH - 4);
  aCtx.stroke();

  return {
    map: configureTexture(albedoC, 1, 1, true),
    bumpMap: configureTexture(bumpC, 1, 1, false),
    roughnessMap: configureTexture(roughC, 1, 1, false),
  };
}



/**
 * Floodlit Championship Basketball Court PBR:
 * Two-tone Olympic Cobalt & Terracotta-Slate acrylic surface with 3-point arcs, keys, and center mark.
 */
export function createBasketballCourtPBR(size = 1024): PBRTextureSet {
  const rand = mulberry32(202791);
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);

  // Outer Olympic Cobalt apron
  aCtx.fillStyle = '#153a75';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#929292'; // satin acrylic sheen
  rCtx.fillRect(0, 0, size, size);

  const padX = size * 0.1;
  const padY = size * 0.08;
  const cw = size - padX * 2;
  const ch = size - padY * 2;

  // Terracotta-Slate main court interior
  aCtx.fillStyle = '#9e472d';
  aCtx.fillRect(padX, padY, cw, ch);

  // Subtle acrylic micro-texture
  for (let i = 0; i < 4500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    aCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.03)';
    aCtx.fillRect(x, y, 2, 2);
  }

  // Painted keys (Olympic Cobalt)
  const keyW = cw * 0.3;
  const keyH = ch * 0.19;
  aCtx.fillStyle = '#19458c';
  aCtx.fillRect(size * 0.5 - keyW * 0.5, padY, keyW, keyH);
  aCtx.fillRect(size * 0.5 - keyW * 0.5, padY + ch - keyH, keyW, keyH);

  // Crisp white FIBA lines
  aCtx.strokeStyle = '#f8fafc';
  aCtx.lineWidth = 6;
  aCtx.strokeRect(padX, padY, cw, ch);

  // Half-court line & center circle
  aCtx.beginPath();
  aCtx.moveTo(padX, size * 0.5);
  aCtx.lineTo(padX + cw, size * 0.5);
  aCtx.stroke();

  aCtx.fillStyle = '#19458c';
  aCtx.beginPath();
  aCtx.arc(size * 0.5, size * 0.5, cw * 0.14, 0, Math.PI * 2);
  aCtx.fill();
  aCtx.stroke();

  // Key outlines & free-throw circles
  aCtx.strokeRect(size * 0.5 - keyW * 0.5, padY, keyW, keyH);
  aCtx.strokeRect(size * 0.5 - keyW * 0.5, padY + ch - keyH, keyW, keyH);
  aCtx.beginPath();
  aCtx.arc(size * 0.5, padY + keyH, keyW * 0.5, 0, Math.PI * 2);
  aCtx.stroke();
  aCtx.beginPath();
  aCtx.arc(size * 0.5, padY + ch - keyH, keyW * 0.5, 0, Math.PI * 2);
  aCtx.stroke();

  // 3-point arcs
  const arcR = cw * 0.42;
  aCtx.beginPath();
  aCtx.arc(size * 0.5, padY + ch * 0.06, arcR, 0.14 * Math.PI, 0.86 * Math.PI);
  aCtx.stroke();
  aCtx.beginPath();
  aCtx.arc(size * 0.5, padY + ch * 0.94, arcR, 1.14 * Math.PI, 1.86 * Math.PI);
  aCtx.stroke();

  // Center court monogram
  aCtx.fillStyle = '#f59e0b';
  aCtx.font = '700 26px "Clash Display", sans-serif';
  aCtx.textAlign = 'center';
  aCtx.fillText('MERIDIAN', size * 0.5, size * 0.5 + 9);

  return {
    map: configureTexture(albedoC, 1, 1, true),
    bumpMap: configureTexture(bumpC, 1, 1, false),
    roughnessMap: configureTexture(roughC, 1, 1, false),
  };
}



/**
 * Volleyball Court PBR: 'sand' (GROUNDS slate-teal & warm terracotta) or 'synthetic' (ARENA obsidian-steel).
 */
export function createVolleyballCourtPBR(
  size = 512,
  variant: 'sand' | 'synthetic' = 'synthetic'
): PBRTextureSet {
  const rand = mulberry32(variant === 'sand' ? 202751 : 202752);
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);

  aCtx.fillStyle = variant === 'sand' ? '#1c4d57' : '#142238';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = variant === 'sand' ? '#eaeaea' : '#a4a4a4';
  rCtx.fillRect(0, 0, size, size);

  const padX = size * 0.14;
  const padY = size * 0.1;
  const cw = size - padX * 2;
  const ch = size - padY * 2;

  aCtx.fillStyle = variant === 'sand' ? '#c26d47' : '#254e70';
  aCtx.fillRect(padX, padY, cw, ch);

  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    aCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.055)';
    aCtx.fillRect(x, y, 2, 2);
    const bv = (118 + rand() * 32) | 0;
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // Crisp boundary, center line, and 3m attack lines
  aCtx.strokeStyle = '#ffffff';
  aCtx.lineWidth = 4.5;
  aCtx.strokeRect(padX, padY, cw, ch);

  const midY = size * 0.5;
  const attackOff = ch * 0.167;
  aCtx.beginPath();
  aCtx.moveTo(padX, midY);
  aCtx.lineTo(padX + cw, midY);
  aCtx.moveTo(padX, midY - attackOff);
  aCtx.lineTo(padX + cw, midY - attackOff);
  aCtx.moveTo(padX, midY + attackOff);
  aCtx.lineTo(padX + cw, midY + attackOff);
  aCtx.stroke();

  return {
    map: configureTexture(albedoC, 1, 1, true),
    bumpMap: configureTexture(bumpC, 1, 1, false),
    roughnessMap: configureTexture(roughC, 1, 1, false),
  };
}

/**
 * Hybrid Cricket + Football Championship Stadium Turf PBR:
 * Mowed emerald grass with Cricket circular boundary, 30-yard oval, 22-yard clay pitch + creases,
 * AND overlaid Football touchlines, halfway line, center circle, penalty boxes & 6-yard goal boxes.
 */
export function createHybridStadiumTurfPBR(size = 1024): PBRTextureSet {
  const rand = mulberry32(202799);
  const [albedoC, aCtx] = makeCanvas(size, size);
  const [bumpC, bCtx] = makeCanvas(size, size);
  const [roughC, rCtx] = makeCanvas(size, size);

  const cx = size * 0.5;
  const cy = size * 0.5;

  aCtx.fillStyle = '#1b5e34';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e0e0e0';
  rCtx.fillRect(0, 0, size, size);

  // Alternating mowed grass stripes
  const stripeCount = 16;
  const stripeH = size / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    aCtx.fillStyle = i % 2 === 0 ? '#1f6b3c' : '#185730';
    aCtx.fillRect(0, i * stripeH, size, stripeH);
  }

  for (let i = 0; i < 6000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    aCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
    aCtx.fillRect(x, y, 2, 2);
  }

  // 1. Cricket Outer Boundary Circle & 30-yard dashed oval
  aCtx.strokeStyle = 'rgba(248, 250, 252, 0.92)';
  aCtx.lineWidth = 5;
  aCtx.beginPath();
  aCtx.ellipse(cx, cy, size * 0.45, size * 0.46, 0, 0, Math.PI * 2);
  aCtx.stroke();

  aCtx.save();
  aCtx.strokeStyle = 'rgba(248, 250, 252, 0.75)';
  aCtx.lineWidth = 3;
  aCtx.setLineDash([12, 10]);
  aCtx.beginPath();
  aCtx.ellipse(cx, cy, size * 0.25, size * 0.29, 0, 0, Math.PI * 2);
  aCtx.stroke();
  aCtx.restore();

  // 2. Football Pitch Overlay (touchlines, halfway line, center circle, penalty boxes)
  const fbW = size * 0.66;
  const fbH = size * 0.82;
  const fbX = cx - fbW * 0.5;
  const fbY = cy - fbH * 0.5;

  aCtx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  aCtx.lineWidth = 4;
  aCtx.strokeRect(fbX, fbY, fbW, fbH);

  // Halfway line & center circle
  aCtx.beginPath();
  aCtx.moveTo(fbX, cy);
  aCtx.lineTo(fbX + fbW, cy);
  aCtx.stroke();
  aCtx.beginPath();
  aCtx.arc(cx, cy, fbW * 0.16, 0, Math.PI * 2);
  aCtx.stroke();

  // Penalty boxes & 6-yard goal boxes
  const penW = fbW * 0.54;
  const penH = fbH * 0.16;
  const goalW = fbW * 0.26;
  const goalH = fbH * 0.06;

  aCtx.strokeRect(cx - penW * 0.5, fbY, penW, penH);
  aCtx.strokeRect(cx - penW * 0.5, fbY + fbH - penH, penW, penH);
  aCtx.strokeRect(cx - goalW * 0.5, fbY, goalW, goalH);
  aCtx.strokeRect(cx - goalW * 0.5, fbY + fbH - goalH, goalW, goalH);

  // Penalty arcs & spots
  aCtx.fillStyle = '#ffffff';
  aCtx.beginPath();
  aCtx.arc(cx, fbY + penH * 0.68, 4, 0, Math.PI * 2);
  aCtx.arc(cx, fbY + fbH - penH * 0.68, 4, 0, Math.PI * 2);
  aCtx.fill();

  // 3. Central 22-yard Rolled Terracotta-Clay Cricket Pitch
  const pitchW = size * 0.054;
  const pitchH = size * 0.24;
  const px = cx - pitchW * 0.5;
  const py = cy - pitchH * 0.5;

  aCtx.fillStyle = '#c59b6d';
  aCtx.fillRect(px - 16, py - 6, pitchW + 32, pitchH + 12);
  aCtx.fillStyle = '#d3aa7a';
  aCtx.fillRect(px, py, pitchW, pitchH);
  rCtx.fillStyle = '#c2c2c2';
  rCtx.fillRect(px, py, pitchW, pitchH);

  aCtx.strokeStyle = '#ffffff';
  aCtx.lineWidth = 2.4;
  const topStumpY = py + pitchH * 0.14;
  const botStumpY = py + pitchH * 0.86;
  const topPopY = topStumpY + pitchH * 0.075;
  const botPopY = botStumpY - pitchH * 0.075;

  aCtx.beginPath();
  aCtx.moveTo(px + 3, topStumpY);
  aCtx.lineTo(px + pitchW - 3, topStumpY);
  aCtx.moveTo(px + 3, botStumpY);
  aCtx.lineTo(px + pitchW - 3, botStumpY);
  aCtx.moveTo(px - 5, topPopY);
  aCtx.lineTo(px + pitchW + 5, topPopY);
  aCtx.moveTo(px - 5, botPopY);
  aCtx.lineTo(px + pitchW + 5, botPopY);
  aCtx.stroke();

  return {
    map: configureTexture(albedoC, 1, 1, true),
    bumpMap: configureTexture(bumpC, 1, 1, false),
    roughnessMap: configureTexture(roughC, 1, 1, false),
  };
}

/**
 * Woven Volleyball Net Texture with white top/bottom tape bands & dark mesh grid.
 */
export function createVolleyballNetTexture(size = 256): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(size, size);
  ctx.clearRect(0, 0, size, size);

  // Top & bottom white canvas tape bands
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, size, 26);
  ctx.fillRect(0, size - 16, size, 16);

  // Woven nylon mesh
  ctx.strokeStyle = 'rgba(235, 240, 248, 0.85)';
  ctx.lineWidth = 3;
  const step = 16;
  for (let x = 0; x <= size; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 26);
    ctx.lineTo(x, size - 16);
    ctx.stroke();
  }
  for (let y = 26; y <= size - 16; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
