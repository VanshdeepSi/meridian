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
  const [isAudioOn, setIsAudioOn] = useState(false);
  const [hideText, setHideText] = useState(false);
  const [horizonTab, setHorizonTab] = useState<
    'predict' | 'checkin' | 'leaderboard' | 'vault' | 'pass' | undefined
  >(undefined);

  const dragStateRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const activeRealm = useMemo(() => {
    for (const r of REALMS) {
      if (progress >= r.range[0] && progress <= r.range[1]) return r;
    }
    return REALMS[REALMS.length - 1];
  }, [progress]);

  // Update audio ambient synthesis smoothly when entering new realm
  useEffect(() => {
    audioEngine.setRealm(activeRealm.id);
  }, [activeRealm.id]);

  // Sync camera frustum offset so 3D focal points center in open left 60% (desktop) or upper 42vh (mobile)
  useEffect(() => {
    const updateOffset = () => {
      const isMobile = window.innerWidth < 1024;
      engineRef.current?.setEditorialMode(!hideText && !isValleyMap, isMobile);
    };
    updateOffset();
    window.addEventListener('resize', updateOffset);
    return () => window.removeEventListener('resize', updateOffset);
  }, [hideText, isValleyMap]);

  // Project 3D anchors directly to DOM element transforms at 60fps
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

  // Sync live ArenaStore scores, leaderboard & pass into 3D Stadium LED + Horizon Holograms
  useEffect(() => {
    engineRef.current?.syncScoreboard(ledHeadline, leaderboard, featuredScoreSummary, {
      points,
      rank: userRank,
      passId: pass?.id ?? null,
    });
  }, [ledHeadline, leaderboard, featuredScoreSummary, points, userRank, pass]);

  // Sync Valley Map to CameraRig
  useEffect(() => {
    engineRef.current?.setValleyMap(isValleyMap);
  }, [isValleyMap]);

  // Stop Lenis background page scroll while Valley Map is active so drag/wheel stays inside map
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (isValleyMap) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isValleyMap]);

  // Auto-Flight Documentary Mode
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
      const nextY = currentScroll + limit * 0.032 * dt;

      if (nextY >= limit - 2) {
        if (lenis) {
          lenis.scrollTo(limit, { immediate: true });
        } else {
          window.scrollTo({ top: limit });
        }
        setIsAutoFlight(false);
        return;
      }
      if (lenis) {
        lenis.scrollTo(nextY, { immediate: true });
      } else {
        window.scrollTo({ top: nextY });
      }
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

    if (realmId === 'horizon' && (subTarget === 'points' || subTarget === 'vault')) {
      setHorizonTab(subTarget === 'vault' ? 'vault' : 'predict');
    }

    const scrollTargetEl =
      subTarget === 'pass'
        ? document.getElementById('section-origins-pass')
        : subTarget === 'points' || subTarget === 'vault'
        ? document.getElementById('section-horizon-points')
        : document.getElementById(`chapter-${realmId}`);

    const lenis = lenisRef.current;
    if (scrollTargetEl && lenis) {
      lenis.dimensions.resize();
      lenis.start();
      const top =
        scrollTargetEl.getBoundingClientRect().top + window.scrollY - (window.innerWidth >= 1024 ? 72 : 420);
      lenis.scrollTo(Math.max(0, top), { duration: 1.25, force: true });
      return;
    }

    const meta = REALMS.find((r) => r.id === realmId);
    if (meta && lenis) {
      lenis.dimensions.resize();
      const limit = Math.max(1, lenis.limit);
      lenis.start();
      lenis.scrollTo(meta.progress * limit, { duration: 1.25, force: true });
    }
  }, []);

  const handleToggleAudio = useCallback(() => {
    const next = audioEngine.toggle();
    setIsAudioOn(next);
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

  const showEditorialColumn = !hideText && !isValleyMap;

  return (
    <div
      className="relative min-h-screen w-full"
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Fixed 100vw x 100vh Real-Time 3D Living Valley Viewport */}
      <div
        ref={canvasHostRef}
        className={`fixed inset-0 z-0 ${isValleyMap ? 'cursor-grab active:cursor-grabbing' : ''}`}
      />

      {/* Stage 0 Front-and-Center MERIDIAN Living Arena Vista */}
      <LandingStage
        progress={progress}
        isValleyMap={isValleyMap}
        onStartAutoFlight={() => {
          audioEngine.playClick(540);
          setIsValleyMap(false);
          setIsAutoFlight(true);
        }}
      />

      {/* 3D Valley Map Beacons / Full-Screen 3D Hotspot Pins */}
      <HotspotLayer
        isValleyMap={isValleyMap}
        drawerOpen={showEditorialColumn && progress >= 0.06}
        showIntroMark={progress < 0.06 && !isValleyMap}
        pinRefs={pinRefs}
        onSelectRealm={(realmId) => jumpToRealm(realmId)}
      />

      {/* Top Architectural Cinema HUD */}
      <CinemaHud
        activeRealm={activeRealm}
        progress={progress}
        isValleyMap={isValleyMap}
        isAutoFlight={isAutoFlight}
        isAudioOn={isAudioOn}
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
        onToggleAudio={handleToggleAudio}
        onJumpToRealm={jumpToRealm}
      />

      {/* Single-Scroll Synchronized Editorial Column (Desktop Right 40%, Mobile Below 42vh) */}
      <EditorialColumn
        visible={showEditorialColumn}
        horizonRequestedTab={horizonTab}
        onToggleFull3D={() => setHideText(true)}
      />

      {/* Floating [ SHOW TEXT ] Pill when in Full-Screen 3D Mode */}
      {hideText && !isValleyMap && (
        <button
          type="button"
          onClick={() => setHideText(false)}
          className="arch-btn font-mono-tabular fixed right-5 bottom-6 z-30 border border-[#E2C074]/60 bg-[#090B10]/85 px-4 py-2 text-[10px] font-semibold tracking-[0.16em] text-[#E2C074] backdrop-blur-md hover:bg-[#E2C074] hover:text-[#090B10]"
        >
          [ SHOW EDITORIAL ]
        </button>
      )}

      {/* Sleek Spatial Toasts */}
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
