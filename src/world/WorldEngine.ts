import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RealmId } from '../data/urjaData';
import { AtmosphereSystem } from './atmosphere';
import { CinemaCameraRig, ProjectedAnchor } from './cameraRig';
import { NatureSystem } from './nature';
import { createValleyTerrain } from './terrain';
import { VegetationSystem } from './vegetation';
import { buildAadiRealm } from './realms/buildAadi';
import { buildVirasatRealm } from './realms/buildVirasat';
import { buildUdaanRealm } from './realms/buildUdaan';
import { buildVijayRealm } from './realms/buildVijay';

const CinemaLensShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uChromatic: { value: 0.0004 },
    uVignette: { value: 0.18 },
    uGrain: { value: 0.022 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uChromatic;
    uniform float uVignette;
    uniform float uGrain;
    varying vec2 vUv;

    float rand(vec2 co) {
      return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
    }

    void main() {
      vec2 offset = (vUv - 0.5) * uChromatic;
      float r = texture2D(tDiffuse, vUv + offset).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - offset).b;
      vec3 col = vec3(r, g, b);

      float dist = distance(vUv, vec2(0.5));
      float vig = 1.0 - smoothstep(0.32, 0.85, dist) * uVignette;
      col *= vig;

      float grain = (rand(vUv * 400.0 + fract(uTime) * 19.0) - 0.5) * uGrain;
      col += grain;

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

export interface WorldEngineCallbacks {
  onProgress?: (progress: number) => void;
  onAnchors?: (anchors: ProjectedAnchor[]) => void;
}

export class WorldEngine {
  private readonly container: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly composer: EffectComposer;
  private readonly bloomPass: UnrealBloomPass;
  private readonly lensPass: ShaderPass;
  private readonly cameraRig: CinemaCameraRig;
  private readonly atmosphere: AtmosphereSystem;
  private readonly terrain: THREE.Mesh;
  private readonly nature: NatureSystem;
  private readonly vegetation: VegetationSystem;
  private readonly aadi: ReturnType<typeof buildAadiRealm>;
  private readonly virasat: ReturnType<typeof buildVirasatRealm>;
  private readonly udaan: ReturnType<typeof buildUdaanRealm>;
  private readonly vijay: ReturnType<typeof buildVijayRealm>;

  private readonly clock = new THREE.Clock();
  private readonly callbacks: WorldEngineCallbacks;
  private rafId = 0;
  private disposed = false;
  private scrollVelocity = 0;
  private isValleyMap = false;

  constructor(container: HTMLElement, callbacks: WorldEngineCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.cameraRig = new CinemaCameraRig(width / height);
    this.cameraRig.resize(width, height);
    this.atmosphere = new AtmosphereSystem(this.scene, this.renderer);

    this.terrain = createValleyTerrain();
    this.scene.add(this.terrain);

    this.nature = new NatureSystem();
    this.vegetation = new VegetationSystem();
    this.scene.add(this.nature.group, this.vegetation.group);

    this.aadi = buildAadiRealm();
    this.virasat = buildVirasatRealm();
    this.udaan = buildUdaanRealm();
    this.vijay = buildVijayRealm();
    this.scene.add(this.aadi.group, this.virasat.group, this.udaan.group, this.vijay.group);

    // Cinema Post-Processing Stack
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.cameraRig.camera));

    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.32, 0.5, 0.88);
    this.composer.addPass(this.bloomPass);

    this.composer.addPass(new OutputPass());

    this.lensPass = new ShaderPass(CinemaLensShader);
    this.composer.addPass(this.lensPass);

    window.addEventListener('resize', this.handleResize);
    this.animate();
  }

  public setTargetProgress(progress: number): void {
    this.cameraRig.setTargetProgress(progress);
  }

  public setScrollVelocity(velocity: number): void {
    this.scrollVelocity = velocity;
  }

  public setMouseParallax(nx: number, ny: number): void {
    this.cameraRig.setMouseParallax(nx, ny);
  }

  public setValleyMap(active: boolean): void {
    this.isValleyMap = active;
    this.cameraRig.setValleyMap(active);
  }

  public orbitValleyMap(dx: number, dy: number): void {
    this.cameraRig.orbitMap(dx, dy);
  }

  public setFocusedRealm(realm: RealmId | null): void {
    this.cameraRig.setFocusedRealm(realm);
  }

  public setEditorialMode(active: boolean, isMobile: boolean): void {
    this.cameraRig.setEditorialMode(active, isMobile);
  }

  public syncScoreboard(
    ledHeadline: string,
    leaders: Array<{ name: string; college: string; points: number }>,
    featuredScore: string,
    userStats: { points: number; rank: number; passId: string | null }
  ): void {
    this.udaan.setLedHeadline(ledHeadline);
    this.vijay.updateHolograms(leaders, featuredScore, userStats);
  }

  private handleResize = (): void => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    if (width === 0 || height === 0) return;

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
    this.bloomPass.setSize(width, height);
    this.cameraRig.resize(width, height);
  };

  private animate = (): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    const progress = this.cameraRig.update(delta, elapsed);

    // Calibrated ACES Filmic exposure per era (1.06 dawn -> 0.98 afternoon -> 1.12 twilight -> 1.20 night)
    let exposure = 1.06;
    if (progress < 0.33) {
      exposure = THREE.MathUtils.lerp(1.06, 0.98, progress / 0.33);
    } else if (progress < 0.66) {
      exposure = THREE.MathUtils.lerp(0.98, 1.12, (progress - 0.33) / 0.33);
    } else {
      exposure = THREE.MathUtils.lerp(1.12, 1.2, (progress - 0.66) / 0.34);
    }
    this.renderer.toneMappingExposure = exposure;

    // Refined bloom strictly kissing sun water-glints, fire, floodlights, LEDs & VIJAY accents
    const nightWeight = THREE.MathUtils.smoothstep(progress, 0.48, 0.72);
    this.bloomPass.threshold = THREE.MathUtils.lerp(0.92, 0.86, nightWeight);
    this.bloomPass.strength = THREE.MathUtils.lerp(0.28, 0.36, nightWeight);
    this.bloomPass.radius = 0.5;

    // Velocity-sensitive micro-chromatic-aberration <= 0.0018
    const targetChromatic = Math.min(0.0018, 0.00035 + Math.abs(this.scrollVelocity) * 0.00004);
    this.lensPass.uniforms.uChromatic.value = THREE.MathUtils.lerp(
      this.lensPass.uniforms.uChromatic.value,
      targetChromatic,
      0.15
    );
    this.lensPass.uniforms.uTime.value = elapsed;

    this.atmosphere.applyProgress(progress, this.scene);
    this.atmosphere.update(delta, elapsed, this.cameraRig.camera, this.isValleyMap);

    this.nature.update(elapsed, progress);
    this.vegetation.update(elapsed, progress);
    this.aadi.update(elapsed);
    this.virasat.update(elapsed);
    this.udaan.update(delta, elapsed);
    this.vijay.update(elapsed);

    this.composer.render();

    this.callbacks.onProgress?.(progress);
    if (this.callbacks.onAnchors) {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.callbacks.onAnchors(this.cameraRig.projectAnchors(w, h, this.isValleyMap));
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);

    this.aadi.dispose();
    this.virasat.dispose();
    this.udaan.dispose();
    this.vijay.dispose();
    this.vegetation.dispose();
    this.nature.dispose();
    this.atmosphere.dispose();
    this.terrain.geometry.dispose();
    (this.terrain.material as THREE.Material).dispose();
    this.composer.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
