import * as THREE from 'three';
import { REALMS, RealmId } from '../data/urjaData';

export interface ProjectedAnchor {
  id: RealmId;
  x: number;
  y: number;
  visible: boolean;
  opacity: number;
}

interface Keyframe {
  t: number;
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
}

const FLIGHT_KEYS: Keyframe[] = [
  { t: 0.0, pos: [0, 3.0, 26], look: [0, 4.0, -16], fov: 46 },
  { t: 0.07, pos: [0, 3.4, 12], look: [0, 4.2, -26], fov: 47 },
  { t: 0.14, pos: [1.4, 4.4, -8], look: [-1.5, 2.5, -36], fov: 48 },
  { t: 0.22, pos: [-5.5, 5.2, -46], look: [0, 3.6, -80], fov: 48 },
  { t: 0.29, pos: [-6.8, 8.4, -72], look: [2.0, 2.8, -108], fov: 49 },
  { t: 0.36, pos: [-7.5, 11.8, -96], look: [2.0, 2.4, -124], fov: 50 },
  { t: 0.44, pos: [7.0, 5.4, -128], look: [1.5, 3.6, -158], fov: 48 },
  { t: 0.52, pos: [0, 6.8, -156], look: [0, 6.6, -195], fov: 50 },
  { t: 0.58, pos: [0, 6.7, -176], look: [0, 6.2, -222], fov: 56 },
  { t: 0.63, pos: [0, 9.5, -196], look: [0, 5.5, -222], fov: 54 },
  { t: 0.68, pos: [0, 29.0, -186], look: [0, 6.5, -224], fov: 52 },
  { t: 0.73, pos: [-16.0, 7.6, -222], look: [-62.0, 6.2, -222], fov: 55 },
  { t: 0.78, pos: [-46.0, 10.5, -222], look: [-70.0, 5.5, -222], fov: 54 },
  { t: 0.82, pos: [-48.0, 24.0, -236], look: [-18.0, 18.0, -256], fov: 52 },
  { t: 0.87, pos: [-8.0, 35.8, -264], look: [0, 35.4, -312], fov: 49 },
  { t: 0.93, pos: [-4.5, 37.0, -286], look: [0, 35.6, -315], fov: 48 },
  { t: 1.0, pos: [0, 37.2, -294], look: [0, 35.6, -315], fov: 47 },
];

const DRAWER_FOCUS_SHOTS: Record<RealmId, { pos: [number, number, number]; look: [number, number, number] }> = {
  aadi: { pos: [8.5, 5.6, -6], look: [4.2, 2.8, -32] },
  virasat: { pos: [12.0, 10.5, -96], look: [9.0, 2.8, -122] },
  udaan: { pos: [21.0, 14.5, -200], look: [7.5, 6.2, -222] },
  vijay: { pos: [11.5, 37.4, -295], look: [5.5, 35.4, -315] },
};

export class CinemaCameraRig {
  public readonly camera: THREE.PerspectiveCamera;
  private readonly posCurve: THREE.CatmullRomCurve3;
  private readonly lookCurve: THREE.CatmullRomCurve3;

  private targetProgress = 0;
  private currentProgress = 0;
  private mouseX = 0;
  private mouseY = 0;
  private smoothMouseX = 0;
  private smoothMouseY = 0;

  private isValleyMap = false;
  private mapBlend = 0;
  private orbitYaw = 0.34;
  private orbitPitch = 0.56;
  private targetOrbitYaw = 0.34;
  private targetOrbitPitch = 0.56;

  private focusedRealm: RealmId | null = null;
  private focusBlend = 0;
  private activeFocusShot = DRAWER_FOCUS_SHOTS.aadi;

  private editorialActive = false;
  private isMobileViewport = false;
  private viewOffsetX = 0;
  private viewOffsetY = 0;
  private viewportWidth = 1440;
  private viewportHeight = 900;

  private readonly tempPos = new THREE.Vector3();
  private readonly tempLook = new THREE.Vector3();
  private readonly mapPos = new THREE.Vector3();
  private readonly mapLook = new THREE.Vector3(0, 8, -155);
  private readonly rightVec = new THREE.Vector3();
  private readonly upVec = new THREE.Vector3(0, 1, 0);
  private readonly projVec = new THREE.Vector3();

  constructor(aspect: number) {
    this.camera = new THREE.PerspectiveCamera(46, aspect, 0.25, 1600);
    this.posCurve = new THREE.CatmullRomCurve3(
      FLIGHT_KEYS.map((k) => new THREE.Vector3(...k.pos)),
      false,
      'catmullrom',
      0.45
    );
    this.lookCurve = new THREE.CatmullRomCurve3(
      FLIGHT_KEYS.map((k) => new THREE.Vector3(...k.look)),
      false,
      'catmullrom',
      0.45
    );
    this.camera.position.set(...FLIGHT_KEYS[0].pos);
    this.camera.lookAt(...FLIGHT_KEYS[0].look);
  }

  public setTargetProgress(p: number): void {
    this.targetProgress = THREE.MathUtils.clamp(p, 0, 1);
  }

  public getCurrentProgress(): number {
    return this.currentProgress;
  }

  public setMouseParallax(nx: number, ny: number): void {
    this.mouseX = THREE.MathUtils.clamp(nx, -1, 1);
    this.mouseY = THREE.MathUtils.clamp(ny, -1, 1);
  }

  public setValleyMap(active: boolean): void {
    this.isValleyMap = active;
  }

  public orbitMap(dx: number, dy: number): void {
    if (!this.isValleyMap) return;
    this.targetOrbitYaw -= dx * 0.0045;
    this.targetOrbitPitch = THREE.MathUtils.clamp(this.targetOrbitPitch + dy * 0.0035, 0.34, 1.15);
  }

  public setFocusedRealm(realm: RealmId | null): void {
    this.focusedRealm = realm;
    if (realm) {
      this.activeFocusShot = DRAWER_FOCUS_SHOTS[realm];
    }
  }

  public setEditorialMode(active: boolean, isMobile: boolean): void {
    this.editorialActive = active;
    this.isMobileViewport = isMobile;
  }

  public resize(width: number, height: number): void {
    this.viewportWidth = Math.max(1, width);
    this.viewportHeight = Math.max(1, height);
    this.camera.aspect = this.viewportWidth / this.viewportHeight;
    this.camera.updateProjectionMatrix();
  }

  private sampleFov(t: number): number {
    for (let i = 0; i < FLIGHT_KEYS.length - 1; i++) {
      const a = FLIGHT_KEYS[i];
      const b = FLIGHT_KEYS[i + 1];
      if (t >= a.t && t <= b.t) {
        const local = (t - a.t) / (b.t - a.t);
        return THREE.MathUtils.lerp(a.fov, b.fov, local);
      }
    }
    return 47;
  }

  public update(delta: number, elapsed: number): number {
    const dt = Math.min(delta, 0.05);
    const damp = 1 - Math.exp(-dt * 6.2);

    this.currentProgress = THREE.MathUtils.lerp(this.currentProgress, this.targetProgress, damp);
    this.smoothMouseX = THREE.MathUtils.lerp(this.smoothMouseX, this.mouseX, 1 - Math.exp(-dt * 4.5));
    this.smoothMouseY = THREE.MathUtils.lerp(this.smoothMouseY, this.mouseY, 1 - Math.exp(-dt * 4.5));

    this.mapBlend = THREE.MathUtils.lerp(this.mapBlend, this.isValleyMap ? 1 : 0, 1 - Math.exp(-dt * 3.8));
    this.focusBlend = THREE.MathUtils.lerp(
      this.focusBlend,
      this.focusedRealm && !this.isValleyMap ? 1 : 0,
      1 - Math.exp(-dt * 4.2)
    );

    this.orbitYaw = THREE.MathUtils.lerp(this.orbitYaw, this.targetOrbitYaw, damp);
    this.orbitPitch = THREE.MathUtils.lerp(this.orbitPitch, this.targetOrbitPitch, damp);

    // 1. Base cinema flight spline position & target
    this.posCurve.getPointAt(this.currentProgress, this.tempPos);
    this.lookCurve.getPointAt(this.currentProgress, this.tempLook);

    // Subtle organic cinema drone breath
    this.tempPos.y += Math.sin(elapsed * 0.85) * 0.09;

    // Subtle mouse parallax (±4.5 deg around look vector), reduced inside tight tunnel
    const tunnelSuppress = this.currentProgress > 0.54 && this.currentProgress < 0.63 ? 0.2 : 1.0;
    const forward = new THREE.Vector3().subVectors(this.tempLook, this.tempPos).normalize();
    this.rightVec.crossVectors(forward, this.upVec).normalize();
    const parallaxScale = (1 - this.mapBlend) * (1 - this.focusBlend * 0.65) * tunnelSuppress;
    this.tempLook.addScaledVector(this.rightVec, this.smoothMouseX * 2.2 * parallaxScale);
    this.tempLook.y += -this.smoothMouseY * 1.45 * parallaxScale;

    // 2. Blend toward Landmark Focus shot when a Spatial Drawer is open
    if (this.focusBlend > 0.001) {
      const fPos = new THREE.Vector3(...this.activeFocusShot.pos);
      const fLook = new THREE.Vector3(...this.activeFocusShot.look);
      this.tempPos.lerp(fPos, this.focusBlend);
      this.tempLook.lerp(fLook, this.focusBlend);
    }

    // 3. Blend toward Bird's-Eye Valley Map orbit when active
    if (this.mapBlend > 0.001) {
      const dist = 262;
      this.mapPos.set(
        this.mapLook.x + Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * dist,
        this.mapLook.y + Math.sin(this.orbitPitch) * dist,
        this.mapLook.z + Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * dist
      );
      this.tempPos.lerp(this.mapPos, this.mapBlend);
      this.tempLook.lerp(this.mapLook, this.mapBlend);
    }

    this.camera.position.copy(this.tempPos);
    this.camera.lookAt(this.tempLook);

    // Smoothly shift 3D camera frustum via setViewOffset so landmarks center in the open left 60% viewport
    const showOffset = this.editorialActive && !this.isValleyMap && this.currentProgress >= 0.055;
    const targetOX = showOffset && !this.isMobileViewport ? this.viewportWidth * 0.19 : 0;
    const targetOY = showOffset && this.isMobileViewport ? this.viewportHeight * 0.22 : 0;
    const prevOX = this.viewOffsetX;
    const prevOY = this.viewOffsetY;
    this.viewOffsetX = THREE.MathUtils.lerp(this.viewOffsetX, targetOX, 1 - Math.exp(-dt * 5.0));
    this.viewOffsetY = THREE.MathUtils.lerp(this.viewOffsetY, targetOY, 1 - Math.exp(-dt * 5.0));
    if (
      Math.abs(this.viewOffsetX) > 0.5 ||
      Math.abs(this.viewOffsetY) > 0.5 ||
      Math.abs(prevOX) > 0.5 ||
      Math.abs(prevOY) > 0.5
    ) {
      if (Math.abs(this.viewOffsetX) <= 0.5 && Math.abs(this.viewOffsetY) <= 0.5) {
        this.camera.clearViewOffset();
      } else {
        this.camera.setViewOffset(
          this.viewportWidth,
          this.viewportHeight,
          this.viewOffsetX,
          this.viewOffsetY,
          this.viewportWidth,
          this.viewportHeight
        );
      }
    }

    const targetFov = THREE.MathUtils.lerp(this.sampleFov(this.currentProgress), 52, this.mapBlend);
    if (Math.abs(this.camera.fov - targetFov) > 0.02) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, damp);
      this.camera.updateProjectionMatrix();
    }

    return this.currentProgress;
  }

  public projectAnchors(width: number, height: number, useBeacons: boolean): ProjectedAnchor[] {
    return REALMS.map((realm) => {
      const coords = useBeacons ? realm.beaconPos : realm.hotspotPos;
      this.projVec.set(coords[0], coords[1], coords[2]);
      const dist = this.camera.position.distanceTo(this.projVec);
      this.projVec.project(this.camera);

      const inFront = this.projVec.z > -1 && this.projVec.z < 1;
      const rawX = (this.projVec.x * 0.5 + 0.5) * width;
      const rawY = (-this.projVec.y * 0.5 + 0.5) * height;
      const insideBounds = rawX > -20 && rawX < width + 20 && rawY > 56 && rawY < height - 56;
      const edgePad = Math.min(156, width * 0.42);
      const x = THREE.MathUtils.clamp(rawX, edgePad, width - edgePad);
      const y = THREE.MathUtils.clamp(rawY, 72, height - 76);

      let opacity = 0;
      if (inFront && insideBounds) {
        if (useBeacons) {
          opacity = 1;
        } else {
          const nearFade = THREE.MathUtils.smoothstep(dist, 6, 14);
          const farFade = 1 - THREE.MathUtils.smoothstep(dist, 62, 105);
          opacity = Math.min(nearFade, farFade);
        }
      }

      return {
        id: realm.id,
        x,
        y,
        visible: opacity > 0.04,
        opacity,
      };
    });
  }
}
