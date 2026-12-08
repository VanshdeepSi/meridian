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
import { WatchPartyModal } from './components/WatchPartyModal';

const LivingValleyExperience: React.FC = () => {
  const {
    ledHeadline,
    horizonTelemetry,
    loadedFromHash,
    watchPartyOpen,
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
  const [focusMode, setFocusMode] = useState(false);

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

  useEffect(() => {
    audioEngine.setRealm(activeRealm.id);
  }, [activeRealm.id]);

  // Bias 3D camera left ONLY when spatial overlay is active
  useEffect(() => {
    const updateOffset = () => {
      const isMobile = window.innerWidth < 1024;
      const shouldBiasCamera = !hideText && !isValleyMap && !focusMode && activeChapterId !== null;
      engineRef.current?.setEditorialMode(shouldBiasCamera, isMobile);
    };
    updateOffset();
    window.addEventListener('resize', updateOffset);
    return () => window.removeEventListener('resize', updateOffset);
  }, [hideText, isValleyMap, focusMode, activeChapterId]);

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

    // If visitor opened a #bracket=... link, jump directly to Zone 02 Bracket Builder
    if (loadedFromHash) {
      window.setTimeout(() => {
        lenis.dimensions.resize();
        const limit = Math.max(1, lenis.limit);
        lenis.scrollTo(0.36 * limit, { immediate: true, force: true });
      }, 120);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      lenis.destroy();
      engine.dispose();
      lenisRef.current = null;
      engineRef.current = null;
    };
  }, [handleAnchorsUpdate, loadedFromHash]);

  // Sync real live scores + Matchday telemetry onto 3D Stadium LED ribbon + Observatory Holograms
  useEffect(() => {
    engineRef.current?.syncScoreboard(ledHeadline, horizonTelemetry);
  }, [ledHeadline, horizonTelemetry]);

  useEffect(() => {
    engineRef.current?.setValleyMap(isValleyMap);
  }, [isValleyMap]);

  // Pause 3D flight scroll whenever orbiting Valley Map, Watch-Party TV Mode, or Focus Tool Mode is active
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isValleyMap || focusMode || watchPartyOpen) lenis.stop();
    else lenis.start();
  }, [isValleyMap, focusMode, watchPartyOpen]);

  // Guided Auto-Flight Tour
  useEffect(() => {
    if (!isAutoFlight) return;
    if (isValleyMap) setIsValleyMap(false);
    if (focusMode) setFocusMode(false);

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
  }, [isAutoFlight, isValleyMap, focusMode]);

  const jumpToRealm = useCallback((realmId: RealmId) => {
    audioEngine.playClick(520);
    setIsValleyMap(false);
    setIsAutoFlight(false);
    setHideText(false);

    const meta = REALMS.find((r) => r.id === realmId);
    const lenis = lenisRef.current;
    if (meta && lenis) {
      lenis.dimensions.resize();
      const limit = Math.max(1, lenis.limit);
      lenis.start();
      lenis.scrollTo(meta.progress * limit, { duration: 1.15, force: true });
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

      {/* Frameless Monumental Cinema Opening with Direct Tool Shortcuts */}
      {!focusMode && (
        <LandingStage
          progress={progress}
          isValleyMap={isValleyMap}
          onJumpToRealm={jumpToRealm}
          onStartAutoFlight={() => {
            audioEngine.playClick(540);
            setIsValleyMap(false);
            setIsAutoFlight(true);
          }}
        />
      )}

      {/* Valley Map Beacons */}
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
        focusMode={focusMode}
        onToggleHideText={() => {
          audioEngine.playClick(480);
          setFocusMode(false);
          setHideText((v) => !v);
        }}
        onToggleValleyMap={() => {
          audioEngine.playClick(500);
          setIsAutoFlight(false);
          setFocusMode(false);
          setIsValleyMap((v) => !v);
        }}
        onToggleAutoFlight={() => {
          audioEngine.playClick(540);
          setIsValleyMap(false);
          setFocusMode(false);
          setIsAutoFlight((v) => !v);
        }}
        onJumpToRealm={jumpToRealm}
      />

      {/* Fixed Spatial Editorial Stage / Focus Workspace */}
      <EditorialColumn
        activeChapterId={activeChapterId}
        progress={progress}
        visible={showEditorialStage}
        focusMode={focusMode}
        onToggleFocusMode={() => {
          audioEngine.playClick(520);
          setFocusMode((f) => !f);
        }}
      />

      {/* Fullscreen Watch-Party Broadcast TV Display */}
      <WatchPartyModal />

      {/* Subtle Photographic Film Grain */}
      <div className="film-grain pointer-events-none fixed inset-0 z-40" aria-hidden="true" />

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
