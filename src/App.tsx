import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { REALMS, RealmId } from './data/urjaData';
import { audioEngine } from './lib/audioEngine';
import { ProjectedAnchor } from './world/cameraRig';
import { WorldEngine } from './world/WorldEngine';
import { UrjaProvider, useUrja } from './context/UrjaStore';
import { CinemaHud } from './components/CinemaHud';
import { HotspotLayer } from './components/HotspotLayer';
import { SpatialDrawer } from './components/SpatialDrawer';
import { ToastBar } from './components/ToastBar';

const LivingValleyExperience: React.FC = () => {
  const {
    pass,
    points,
    leaderboard,
    userRank,
    ledHeadline,
    featuredScoreSummary,
  } = useUrja();

  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<WorldEngine | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const pinRefs = useRef<Record<RealmId, HTMLButtonElement | null>>({
    aadi: null,
    virasat: null,
    udaan: null,
    vijay: null,
  });

  const [progress, setProgress] = useState(0);
  const [drawerRealm, setDrawerRealm] = useState<RealmId | null>(null);
  const [drawerTab, setDrawerTab] = useState<string | undefined>(undefined);
  const [isValleyMap, setIsValleyMap] = useState(false);
  const [isAutoFlight, setIsAutoFlight] = useState(false);
  const [isAudioOn, setIsAudioOn] = useState(false);
  const [showIntroMark, setShowIntroMark] = useState(true);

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

  // Dissolve opening serif mark smoothly after 0.65s
  useEffect(() => {
    const timer = window.setTimeout(() => setShowIntroMark(false), 650);
    return () => window.clearTimeout(timer);
  }, []);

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
      touchMultiplier: 1.4,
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

  // Sync live UrjaStore scores, leaderboard & pass into 3D Stadium LED + VIJAY Holograms
  useEffect(() => {
    engineRef.current?.syncScoreboard(ledHeadline, leaderboard, featuredScoreSummary, {
      points,
      rank: userRank,
      passId: pass?.id ?? null,
    });
  }, [ledHeadline, leaderboard, featuredScoreSummary, points, userRank, pass]);

  // Sync Valley Map & Drawer Dolly Focus to CameraRig
  useEffect(() => {
    engineRef.current?.setValleyMap(isValleyMap);
  }, [isValleyMap]);

  useEffect(() => {
    engineRef.current?.setFocusedRealm(drawerRealm);
  }, [drawerRealm]);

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
      const limit = Math.max(1, lenis?.limit || document.documentElement.scrollHeight - window.innerHeight);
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

  const jumpToRealm = useCallback((realmId: RealmId) => {
    const meta = REALMS.find((r) => r.id === realmId);
    if (!meta) return;
    audioEngine.playClick(520);
    setIsValleyMap(false);
    setIsAutoFlight(false);

    const lenis = lenisRef.current;
    if (lenis) {
      lenis.dimensions.resize();
      const limit = Math.max(1, lenis.limit);
      lenis.start();
      lenis.scrollTo(meta.progress * limit, { duration: 1.3, force: true });
    } else {
      const limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({ top: meta.progress * limit, behavior: 'smooth' });
    }
  }, []);

  const openDrawer = useCallback(
    (realmId: RealmId, tab?: string) => {
      audioEngine.playClick(580);
      setIsAutoFlight(false);
      setIsValleyMap(false);
      setDrawerTab(tab);
      setDrawerRealm(realmId);
      const meta = REALMS.find((r) => r.id === realmId);
      const lenis = lenisRef.current;
      if (meta && lenis) {
        lenis.dimensions.resize();
        const limit = Math.max(1, lenis.limit);
        lenis.start();
        lenis.scrollTo(meta.progress * limit, { duration: 1.1, force: true });
      }
    },
    []
  );

  const handleHotspotOrBeaconClick = useCallback(
    (realmId: RealmId) => {
      if (isValleyMap) {
        jumpToRealm(realmId);
      } else {
        openDrawer(realmId);
      }
    },
    [isValleyMap, jumpToRealm, openDrawer]
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    engineRef.current?.setMouseParallax(nx, ny);

    if (dragStateRef.current.active && isValleyMap) {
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

  return (
    <div className="relative bg-[#060A14]">
      {/* Invisible Virtual Scroll Spacer feeding Lenis 0.0 -> 1.0 flight timeline */}
      <div className="pointer-events-none h-[700vh] w-full" aria-hidden="true" />

      {/* Fixed Full-Screen 100vw x 100vh Real-Time 3D Living Valley World */}
      <div
        ref={canvasHostRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`fixed inset-0 z-10 h-screen w-screen overflow-hidden ${
          isValleyMap ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        }`}
      />

      {/* Projected 3D Landmark Hotspots & Valley Map Beacons */}
      <HotspotLayer
        pinRefs={pinRefs}
        isValleyMap={isValleyMap}
        drawerOpen={Boolean(drawerRealm)}
        showIntroMark={showIntroMark}
        onSelectRealm={handleHotspotOrBeaconClick}
      />

      {/* Minimal Cinema Film HUD */}
      <CinemaHud
        activeRealm={activeRealm}
        progress={progress}
        isValleyMap={isValleyMap}
        isAutoFlight={isAutoFlight}
        isAudioOn={isAudioOn}
        drawerOpen={Boolean(drawerRealm)}
        showIntroMark={showIntroMark}
        onToggleValleyMap={() => {
          audioEngine.playClick(500);
          setDrawerRealm(null);
          setIsAutoFlight(false);
          setIsValleyMap((v) => !v);
        }}
        onToggleAutoFlight={() => {
          audioEngine.playClick(540);
          setDrawerRealm(null);
          setIsValleyMap(false);
          setIsAutoFlight((f) => !f);
        }}
        onToggleAudio={() => {
          const next = audioEngine.toggle();
          setIsAudioOn(next);
        }}
        onJumpToRealm={jumpToRealm}
        onOpenDrawer={openDrawer}
      />

      {/* Spatial Slide-Over Command Drawer (keeps 3D world visible beside it) */}
      <SpatialDrawer
        realmId={drawerRealm}
        activeTab={drawerTab}
        onClose={() => {
          audioEngine.playClick(420);
          setDrawerRealm(null);
        }}
        onSwitchRealm={(r, t) => openDrawer(r, t)}
      />

      <ToastBar />
    </div>
  );
};

export default function App() {
  return (
    <UrjaProvider>
      <LivingValleyExperience />
    </UrjaProvider>
  );
}
