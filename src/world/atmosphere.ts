import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { Water } from 'three/addons/objects/Water.js';
import { createWaterNormalsTexture } from './pbrTextures';

interface EraAtmosphereKey {
  t: number;
  sunElevation: number;
  sunAzimuth: number;
  turbidity: number;
  rayleigh: number;
  mieCoeff: number;
  mieG: number;
  fogColor: THREE.Color;
  fogDensity: number;
  sunColor: THREE.Color;
  sunIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  waterColor: THREE.Color;
  waterSunColor: THREE.Color;
  starAlpha: number;
}

const ERA_KEYS: EraAtmosphereKey[] = [
  {
    t: 0.0, // ORIGINS — Warm Sandstone & Copper Alpine Dawn
    sunElevation: 7.5,
    sunAzimuth: 178.0,
    turbidity: 7.4,
    rayleigh: 2.5,
    mieCoeff: 0.0055,
    mieG: 0.82,
    fogColor: new THREE.Color('#DFB287'),
    fogDensity: 0.0040,
    sunColor: new THREE.Color('#FFCF8C'),
    sunIntensity: 3.15,
    hemiSky: new THREE.Color('#FFE4C2'),
    hemiGround: new THREE.Color('#613B24'),
    hemiIntensity: 1.08,
    waterColor: new THREE.Color('#163C3E'),
    waterSunColor: new THREE.Color('#FFE0A8'),
    starAlpha: 0.0,
  },
  {
    t: 0.33, // GROUNDS — Sage Mist & Late Afternoon Sun
    sunElevation: 24.0,
    sunAzimuth: 146.0,
    turbidity: 4.5,
    rayleigh: 1.5,
    mieCoeff: 0.004,
    mieG: 0.78,
    fogColor: new THREE.Color('#C8BFA8'),
    fogDensity: 0.0029,
    sunColor: new THREE.Color('#FFF0D4'),
    sunIntensity: 3.4,
    hemiSky: new THREE.Color('#CBE2FF'),
    hemiGround: new THREE.Color('#524A38'),
    hemiIntensity: 1.15,
    waterColor: new THREE.Color('#15464F'),
    waterSunColor: new THREE.Color('#FFF1D6'),
    starAlpha: 0.0,
  },
  {
    t: 0.66, // ARENA — Deep Obsidian Slate, Amber & Electric Cyan Twilight
    sunElevation: 2.5,
    sunAzimuth: 194.0,
    turbidity: 9.2,
    rayleigh: 3.1,
    mieCoeff: 0.0085,
    mieG: 0.85,
    fogColor: new THREE.Color('#0F1A2E'),
    fogDensity: 0.0042,
    sunColor: new THREE.Color('#F59E0B'),
    sunIntensity: 1.55,
    hemiSky: new THREE.Color('#385780'),
    hemiGround: new THREE.Color('#101622'),
    hemiIntensity: 0.85,
    waterColor: new THREE.Color('#091322'),
    waterSunColor: new THREE.Color('#38BDF8'),
    starAlpha: 0.34,
  },
  {
    t: 1.0, // HORIZON — Starlit Obsidian Observatory Dome
    sunElevation: -6.0,
    sunAzimuth: 180.0,
    turbidity: 2.0,
    rayleigh: 0.65,
    mieCoeff: 0.0028,
    mieG: 0.75,
    fogColor: new THREE.Color('#050912'),
    fogDensity: 0.0030,
    sunColor: new THREE.Color('#8FB8FF'),
    sunIntensity: 1.38,
    hemiSky: new THREE.Color('#1E3459'),
    hemiGround: new THREE.Color('#090D16'),
    hemiIntensity: 0.78,
    waterColor: new THREE.Color('#050A14'),
    waterSunColor: new THREE.Color('#38BDF8'),
    starAlpha: 1.0,
  },
];

export class AtmosphereSystem {
  public readonly sky: Sky;
  public readonly water: Water;
  public readonly sunLight: THREE.DirectionalLight;
  public readonly hemiLight: THREE.HemisphereLight;
  public readonly stars: THREE.Points;
  public readonly fog: THREE.FogExp2;
  public readonly sunDirection = new THREE.Vector3();
  public readonly skyTintColor = new THREE.Color('#FFD296');

  private readonly starMaterial: THREE.ShaderMaterial;
  private readonly envMaps: THREE.Texture[] = [];
  private readonly waterNormals: THREE.CanvasTexture;
  private readonly shadowTarget = new THREE.Object3D();
  private readonly tempSunPos = new THREE.Vector3();
  private readonly tempColor = new THREE.Color();
  private currentEnvIdx = -1;

  constructor(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
    // 1. Exponential atmospheric distance fog
    this.fog = new THREE.FogExp2('#D8A97C', 0.0042);
    scene.fog = this.fog;

    // 2. Physically-based Preetham Sky
    this.sky = new Sky();
    this.sky.scale.setScalar(450000);
    scene.add(this.sky);

    // 3. Reflective Planar Water covering Origins stepwell pool & Grounds river
    this.waterNormals = createWaterNormalsTexture(512);
    const waterGeom = new THREE.PlaneGeometry(150, 230);
    this.water = new Water(waterGeom, {
      textureWidth: 512,
      textureHeight: 512,
      waterNormals: this.waterNormals,
      sunDirection: new THREE.Vector3(0, 0.2, -1),
      sunColor: 0xffe0a8,
      waterColor: 0x163c3e,
      distortionScale: 0.9,
      fog: true,
    });
    this.water.rotation.x = -Math.PI / 2;
    this.water.position.set(0, 0.0, -68);
    scene.add(this.water);

    // 4. Primary Shadow-Casting Directional Light (Sun / Moonlight)
    this.sunLight = new THREE.DirectionalLight('#FFD296', 3.1);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 4;
    this.sunLight.shadow.camera.far = 220;
    const d = 56;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.04;

    scene.add(this.shadowTarget);
    this.sunLight.target = this.shadowTarget;
    scene.add(this.sunLight);

    // 5. Sky/Ground Hemisphere Light
    this.hemiLight = new THREE.HemisphereLight('#FFE4BE', '#5C3A21', 1.05);
    scene.add(this.hemiLight);

    // 6. Twinkling 3,000-Star Night Sky Dome
    const starCount = 3000;
    const starPos = new Float32Array(starCount * 3);
    const starSeed = new Float32Array(starCount);
    const starColor = new Float32Array(starCount * 3);
    const palette = [new THREE.Color('#ffffff'), new THREE.Color('#cde6ff'), new THREE.Color('#ffe5b4')];

    for (let i = 0; i < starCount; i++) {
      const u = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const v = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const theta = Math.abs(u) * Math.PI * 2;
      const phi = Math.acos(0.08 + Math.abs(v) * 0.92); // upper hemisphere
      const r = 820;

      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 160;
      starSeed[i] = Math.abs((Math.sin(i * 45.123) * 9123.4) % 1) * 6.283;

      const c = palette[i % palette.length];
      starColor[i * 3] = c.r;
      starColor[i * 3 + 1] = c.g;
      starColor[i * 3 + 2] = c.b;
    }

    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeom.setAttribute('aSeed', new THREE.BufferAttribute(starSeed, 1));
    starGeom.setAttribute('aColor', new THREE.BufferAttribute(starColor, 3));

    this.starMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: `
        attribute float aSeed;
        attribute vec3 aColor;
        varying float vSeed;
        varying vec3 vColor;
        void main() {
          vSeed = aSeed;
          vColor = aColor;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(2.8 + sin(aSeed) * 1.6, 1.4, 4.6);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uOpacity;
        varying float vSeed;
        varying vec3 vColor;
        void main() {
          vec2 d = gl_PointCoord - vec2(0.5);
          float dist = length(d);
          if (dist > 0.5) discard;
          float twinkle = 0.65 + 0.35 * sin(uTime * 2.1 + vSeed * 5.0);
          float alpha = smoothstep(0.5, 0.05, dist) * twinkle * uOpacity;
          gl_FragColor = vec4(vColor * 1.35, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.stars = new THREE.Points(starGeom, this.starMaterial);
    this.stars.frustumCulled = false;
    scene.add(this.stars);

    // 7. Pre-bake 4 PMREM Sky Environment Maps at startup (zero frame-rate stutter)
    this.prebakeEnvironments(renderer);
    this.applyProgress(0, scene);
  }

  private prebakeEnvironments(renderer: THREE.WebGLRenderer): void {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const bakeScene = new THREE.Scene();
    const bakeSky = new Sky();
    bakeSky.scale.setScalar(10000);
    bakeScene.add(bakeSky);

    for (const key of ERA_KEYS) {
      const uniforms = bakeSky.material.uniforms;
      uniforms.turbidity.value = key.turbidity;
      uniforms.rayleigh.value = key.rayleigh;
      uniforms.mieCoefficient.value = key.mieCoeff;
      uniforms.mieDirectionalG.value = key.mieG;

      const phi = THREE.MathUtils.degToRad(90 - key.sunElevation);
      const theta = THREE.MathUtils.degToRad(key.sunAzimuth);
      this.tempSunPos.setFromSphericalCoords(1, phi, theta);
      uniforms.sunPosition.value.copy(this.tempSunPos);

      const rt = pmrem.fromScene(bakeScene, 0.04);
      this.envMaps.push(rt.texture);
    }

    bakeSky.geometry.dispose();
    bakeSky.material.dispose();
    pmrem.dispose();
  }

  public applyProgress(progress: number, scene: THREE.Scene): void {
    const p = THREE.MathUtils.clamp(progress, 0, 1);

    let k0 = ERA_KEYS[0];
    let k1 = ERA_KEYS[ERA_KEYS.length - 1];
    let localT = 0;

    for (let i = 0; i < ERA_KEYS.length - 1; i++) {
      if (p >= ERA_KEYS[i].t && p <= ERA_KEYS[i + 1].t) {
        k0 = ERA_KEYS[i];
        k1 = ERA_KEYS[i + 1];
        localT = (p - k0.t) / (k1.t - k0.t);
        break;
      }
    }

    const elev = THREE.MathUtils.lerp(k0.sunElevation, k1.sunElevation, localT);
    const azim = THREE.MathUtils.lerp(k0.sunAzimuth, k1.sunAzimuth, localT);
    const turbidity = THREE.MathUtils.lerp(k0.turbidity, k1.turbidity, localT);
    const rayleigh = THREE.MathUtils.lerp(k0.rayleigh, k1.rayleigh, localT);
    const mieCoeff = THREE.MathUtils.lerp(k0.mieCoeff, k1.mieCoeff, localT);
    const mieG = THREE.MathUtils.lerp(k0.mieG, k1.mieG, localT);

    const phi = THREE.MathUtils.degToRad(90 - elev);
    const theta = THREE.MathUtils.degToRad(azim);
    this.sunDirection.setFromSphericalCoords(1, phi, theta).normalize();

    const skyUniforms = this.sky.material.uniforms;
    skyUniforms.turbidity.value = turbidity;
    skyUniforms.rayleigh.value = rayleigh;
    skyUniforms.mieCoefficient.value = mieCoeff;
    skyUniforms.mieDirectionalG.value = mieG;
    skyUniforms.sunPosition.value.copy(this.sunDirection);

    // Fog & Scene Background
    this.fog.color.copy(k0.fogColor).lerp(k1.fogColor, localT);
    this.fog.density = THREE.MathUtils.lerp(k0.fogDensity, k1.fogDensity, localT);
    scene.background = this.fog.color;

    // Directional Sun/Moon Light
    this.sunLight.color.copy(k0.sunColor).lerp(k1.sunColor, localT);
    this.sunLight.intensity = THREE.MathUtils.lerp(k0.sunIntensity, k1.sunIntensity, localT);
    this.skyTintColor.copy(this.sunLight.color);

    // Keep shadow-casting directional light above horizon even when Sky sun dips below -6° in Horizon
    const shadowElev = elev < 6 ? THREE.MathUtils.lerp(18, 6, Math.max(0, elev + 6) / 12) : elev;
    const sPhi = THREE.MathUtils.degToRad(90 - shadowElev);
    this.tempSunPos.setFromSphericalCoords(1, sPhi, theta).normalize();

    // Hemisphere Light
    this.hemiLight.color.copy(k0.hemiSky).lerp(k1.hemiSky, localT);
    this.hemiLight.groundColor.copy(k0.hemiGround).lerp(k1.hemiGround, localT);
    this.hemiLight.intensity = THREE.MathUtils.lerp(k0.hemiIntensity, k1.hemiIntensity, localT);

    // Water shader uniforms
    const wu = this.water.material.uniforms;
    wu.sunDirection.value.copy(this.sunDirection);
    this.tempColor.copy(k0.waterColor).lerp(k1.waterColor, localT);
    wu.waterColor.value.copy(this.tempColor);
    this.tempColor.copy(k0.waterSunColor).lerp(k1.waterSunColor, localT);
    wu.sunColor.value.copy(this.tempColor);

    // Stars visibility
    this.starMaterial.uniforms.uOpacity.value = THREE.MathUtils.lerp(k0.starAlpha, k1.starAlpha, localT);

    // Swap pre-baked PMREM environment map by nearest era
    const nearestIdx = p < 0.18 ? 0 : p < 0.50 ? 1 : p < 0.82 ? 2 : 3;
    if (nearestIdx !== this.currentEnvIdx && this.envMaps[nearestIdx]) {
      this.currentEnvIdx = nearestIdx;
      scene.environment = this.envMaps[nearestIdx];
      scene.environmentIntensity = nearestIdx === 3 ? 0.85 : nearestIdx === 2 ? 0.72 : 0.65;
    }
  }

  public update(
    delta: number,
    elapsed: number,
    camera: THREE.PerspectiveCamera,
    isValleyMap: boolean
  ): void {
    this.water.material.uniforms.time.value += delta * 0.65;
    this.starMaterial.uniforms.uTime.value = elapsed;

    // Cull expensive mirror render pass when deep inside stadium/sky and not in Valley Map
    this.water.visible = isValleyMap || camera.position.z > -186;

    // Smoothly track directional shadow frustum near the camera focus
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    const focusPoint = isValleyMap
      ? new THREE.Vector3(0, 6, -155)
      : camera.position.clone().addScaledVector(forward, 26);

    // Snap target slightly to reduce shadow edge shimmer
    focusPoint.x = Math.round(focusPoint.x * 2) * 0.5;
    focusPoint.y = Math.round(focusPoint.y * 2) * 0.5;
    focusPoint.z = Math.round(focusPoint.z * 2) * 0.5;

    this.shadowTarget.position.copy(focusPoint);
    this.sunLight.position.copy(focusPoint).addScaledVector(this.tempSunPos, 95);
    this.sunLight.updateMatrixWorld();
    this.shadowTarget.updateMatrixWorld();
  }

  public dispose(): void {
    this.sky.geometry.dispose();
    this.sky.material.dispose();
    this.water.geometry.dispose();
    this.water.material.dispose();
    this.waterNormals.dispose();
    this.stars.geometry.dispose();
    this.starMaterial.dispose();
    for (const tex of this.envMaps) {
      tex.dispose();
    }
  }
}
