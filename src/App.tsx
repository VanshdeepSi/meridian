import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { REALMS, RealmId } from './data/meridianData';
import { audioEngine } from './lib/audioEngine';
import { ProjectedAnchor } from './world/cameraRig';
import { WorldEngine } from './world/WorldEngine';
import { MeridianProvider, useMeridian } from './context/ArenaStore';
import { CinemaHud } from './components/CinemaHud';
import { EditorialColumn } from './components/EditorialColumn';
import { HotspotLayer } from './components/HotspotLayer';
import { LandingStage } from './components/LandingStage';
import { ToastBar } from './components/ToastBar';

const LivingValleyExperience: React.FC = () => {
  const {
    pass,
    points,
    leaderboard,
    userRank,
    ledHeadline,
    featuredScoreSummary,
  } = useMeridian();

  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<WorldEngine | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const pinRefs = useRef<Record<RealmId, HTMLButtonElement | null>>({
    origins: null,
    grounds: null,
    arena: null,
    horizon: null,
  });

  const [progress, setProgress] = useState(0);
  const [isValleyMap, setIsValleyMap] = useState(false);
  const [isAutoFlight, setIsAutoFlight] = useState(false);
  const [hideText, setHideText] = useState(false);
  const [originsTab, setOriginsTab] = useState<'disciplines' | 'pass' | undefined>(undefined);
  const [horizonTab, setHorizonTab] = useState<
    'predict' | 'checkin' | 'leaderboard' | 'vault' | 'pass' | undefined
  >(undefined);

  const dragStateRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  // Strict single-chapter activation with uninterrupted 3D travel windows between zones
  const activeChapterId = useMemo<RealmId | null>(() => {
    for (const r of REALMS) {
      if (progress >= r.range[0] && progress <= r.range[1]) {
        return r.id;
      }
    }
    return null;
  }, [progress]);

  // Nearest realm context for progress indicator & ambient audio
  const activeRealm = useMemo(() => {
    if (activeChapterId) {
      return REALMS.find((r) => r.id === activeChapterId) ?? REALMS[0];
    }
    let closest = REALMS[0];
    let bestDist = Infinity;
    for (const r of REALMS) {
      const dist = Math.abs(progress - r.progress);
      if (dist < bestDist) {
        bestDist = dist;
        closest = r;
      }
    }
    return closest;
  }, [activeChapterId, progress]);

  // Ambient WebAudio morphs gently between valley realms
  useEffect(() => {
    audioEngine.setRealm(activeRealm.id);
  }, [activeRealm.id]);

  // Bias 3D camera target to left 60% ONLY when a chapter overlay is visible;
  // re-center automatically during pure 3D travel beats or Hide UI mode.
  useEffect(() => {
    const updateOffset = () => {
      const isMobile = window.innerWidth < 1024;
      const shouldBiasCamera = !hideText && !isValleyMap && activeChapterId !== null;
      engineRef.current?.setEditorialMode(shouldBiasCamera, isMobile);
    };
    updateOffset();
    window.addEventListener('resize', updateOffset);
    return () => window.removeEventListener('resize', updateOffset);
  }, [hideText, isValleyMap, activeChapterId]);

  // Project Valley Map beacons to DOM elements at 60fps
  const handleAnchorsUpdate = useCallback((anchors: ProjectedAnchor[]) => {
    for (const a of anchors) {
      const btn = pinRefs.current[a.id];
      if (!btn) continue;
      if (a.visible) {
        btn.style.transform = `translate3d(${a.x}px, ${a.y}px, 0) translate(-50%, -50%)`;
        btn.style.opacity = a.opacity.toFixed(3);
        btn.style.pointerEvents = a.opacity > 0.12 ? 'auto' : 'none';
      } else {
        btn.style.opacity = '0';
        btn.style.pointerEvents = 'none';
      }
    }
  }, []);

  // Mount Three.js WorldEngine + Lenis Smooth Virtual Scroll
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const engine = new WorldEngine(host, {
      onProgress: (p) => {
        setProgress((prev) => (Math.abs(prev - p) > 0.002 ? p : prev));
      },
      onAnchors: handleAnchorsUpdate,
    });
    engineRef.current = engine;

    const lenis = new Lenis({
      smoothWheel: true,
      lerp: 0.085,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.35,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ({ progress: scrollP, velocity }) => {
      engine.setTargetProgress(scrollP);
      engine.setScrollVelocity(velocity);
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const onResize = () => {
      lenis.dimensions.resize();
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      lenis.destroy();
      engine.dispose();
      lenisRef.current = null;
      engineRef.current = null;
    };
  }, [handleAnchorsUpdate]);

  // Sync live ArenaStore scores, active pitch feed & standings into 3D LED ribbon + Horizon holograms
  useEffect(() => {
    engineRef.current?.syncScoreboard(ledHeadline, leaderboard, featuredScoreSummary, {
      points,
      rank: userRank,
      passId: pass?.id ?? null,
    });
  }, [ledHeadline, leaderboard, featuredScoreSummary, points, userRank, pass]);

  // Sync Valley Map toggle
  useEffect(() => {
    engineRef.current?.setValleyMap(isValleyMap);
  }, [isValleyMap]);

  // Lock page scroll while orbiting Valley Map
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isValleyMap) lenis.stop();
    else lenis.start();
  }, [isValleyMap]);

  // Guided Auto-Flight Documentary Mode
  useEffect(() => {
    if (!isAutoFlight) return;
    if (isValleyMap) setIsValleyMap(false);

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const lenis = lenisRef.current;
      const limit = Math.max(
        1,
        lenis?.limit || document.documentElement.scrollHeight - window.innerHeight
      );
      const currentScroll = lenis?.targetScroll ?? window.scrollY;
      const nextY = currentScroll + limit * 0.03 * dt;

      if (nextY >= limit - 2) {
        if (lenis) lenis.scrollTo(limit, { immediate: true });
        else window.scrollTo({ top: limit });
        setIsAutoFlight(false);
        return;
      }
      if (lenis) lenis.scrollTo(nextY, { immediate: true });
      else window.scrollTo({ top: nextY });
      rafId = requestAnimationFrame(step);
    };

    const stopOnUserInput = () => setIsAutoFlight(false);
    window.addEventListener('wheel', stopOnUserInput, { passive: true });
    window.addEventListener('touchstart', stopOnUserInput, { passive: true });
    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', stopOnUserInput);
      window.removeEventListener('touchstart', stopOnUserInput);
    };
  }, [isAutoFlight, isValleyMap]);

  const jumpToRealm = useCallback((realmId: RealmId, subTarget?: string) => {
    audioEngine.playClick(520);
    setIsValleyMap(false);
    setIsAutoFlight(false);
    setHideText(false);

    if (realmId === 'origins' && subTarget === 'pass') {
      setOriginsTab('pass');
    } else if (realmId === 'origins') {
      setOriginsTab('disciplines');
    }

    if (realmId === 'horizon' && subTarget === 'points') {
      setHorizonTab('leaderboard');
    } else if (realmId === 'horizon' && subTarget === 'vault') {
      setHorizonTab('vault');
    } else if (realmId === 'horizon') {
      setHorizonTab('predict');
    }

    const meta = REALMS.find((r) => r.id === realmId);
    const lenis = lenisRef.current;
    if (meta && lenis) {
      lenis.dimensions.resize();
      const limit = Math.max(1, lenis.limit);
      lenis.start();
      lenis.scrollTo(meta.progress * limit, { duration: 1.25, force: true });
    }
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    engineRef.current?.setMouseParallax(nx, ny);

    if (isValleyMap && dragStateRef.current.active) {
      const dx = e.clientX - dragStateRef.current.lastX;
      const dy = e.clientY - dragStateRef.current.lastY;
      dragStateRef.current.lastX = e.clientX;
      dragStateRef.current.lastY = e.clientY;
      engineRef.current?.orbitValleyMap(dx, dy);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isValleyMap) return;
    dragStateRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  const showEditorialStage = !hideText && !isValleyMap;

  return (
    <div
      className="relative w-full"
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Virtual Scroll Runway Driving Camera Spline Progress (0.0 -> 1.0) */}
      <div className="pointer-events-none h-[560vh] w-full" aria-hidden="true" />

      {/* Fixed Real-Time 3D Living Valley Viewport */}
      <div
        ref={canvasHostRef}
        className={`fixed inset-0 z-0 ${isValleyMap ? 'cursor-grab active:cursor-grabbing' : ''}`}
      />

      {/* Frameless Monumental Cinema Opening */}
      <LandingStage
        progress={progress}
        isValleyMap={isValleyMap}
        onStartAutoFlight={() => {
          audioEngine.playClick(540);
          setIsValleyMap(false);
          setIsAutoFlight(true);
        }}
      />

      {/* Valley Map Beacons Only */}
      <HotspotLayer
        isValleyMap={isValleyMap}
        pinRefs={pinRefs}
        onSelectRealm={(realmId) => jumpToRealm(realmId)}
      />

      {/* Weightless Floating Top Bar */}
      <CinemaHud
        activeRealm={activeRealm}
        activeChapterId={activeChapterId}
        progress={progress}
        isValleyMap={isValleyMap}
        isAutoFlight={isAutoFlight}
        hideText={hideText}
        onToggleHideText={() => {
          audioEngine.playClick(480);
          setHideText((v) => !v);
        }}
        onToggleValleyMap={() => {
          audioEngine.playClick(500);
          setIsAutoFlight(false);
          setIsValleyMap((v) => !v);
        }}
        onToggleAutoFlight={() => {
          audioEngine.playClick(540);
          setIsValleyMap(false);
          setIsAutoFlight((v) => !v);
        }}
        onJumpToRealm={jumpToRealm}
      />

      {/* Fixed Spatial Editorial Stage — Single Chapter Crossfade */}
      <EditorialColumn
        activeChapterId={activeChapterId}
        progress={progress}
        visible={showEditorialStage}
        originsRequestedTab={originsTab}
        horizonRequestedTab={horizonTab}
      />

      {/* Subtle Photographic Film Grain Blending Scene & DOM */}
      <div className="film-grain pointer-events-none fixed inset-0 z-40" aria-hidden="true" />

      {/* Hairline Spatial Toasts */}
      <ToastBar />
    </div>
  );
};

export function App() {
  return (
    <MeridianProvider>
      <LivingValleyExperience />
    </MeridianProvider>
  );
}

export default App;
