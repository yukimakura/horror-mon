import React, { useState, useCallback, useRef, useEffect } from "react";
import type { HeadFC } from "gatsby";
import { ConfigProvider, theme } from "antd";
import TopControlBar from "../components/TopControlBar";
import Viewer, { type HoveredKeypoint } from "../components/Viewer";
import AnimationControls from "../components/AnimationControls";
import SettingsModal from "../components/SettingsModal";
import CsvUploader from "../components/CsvUploader";
import VisibilityDrawer from "../components/VisibilityDrawer";
import MetadataExamples from "../components/MetadataExamples";
import { SkeletonRenderer } from "../lib/SkeletonRenderer";
import { useAnimationLoop } from "../hooks/useAnimationLoop";
import type { CsvSettings, HorrorMonMetadata } from "../types";
import { DEFAULT_CSV_SETTINGS } from "../types";

const IndexPage: React.FC = () => {
  const [renderers, setRenderers] = useState<SkeletonRenderer[]>([]);
  const [fps, setFps] = useState(60);
  const [scrollLocked, setScrollLocked] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [settings, setSettings] = useState<CsvSettings>(DEFAULT_CSV_SETTINGS);

  const settingsSnapshot = useRef<CsvSettings>(DEFAULT_CSV_SETTINGS);
  const [hoveredKp, setHoveredKp] = useState<HoveredKeypoint | null>(null);
  const [loading, setLoading] = useState(true);

  const frameCount =
    renderers.length > 0
      ? Math.max(...renderers.map((r) => r.frameCount))
      : 0;

  const { currentFrame, isPlaying, actualFps, togglePlay, seek } = useAnimationLoop(
    fps,
    frameCount
  );

  const handleDataLoaded = useCallback(
    (
      frames: Record<string, number>[],
      keypointNames: string[],
      metadata: HorrorMonMetadata | null
    ) => {
      const {
        skipHeadFrames,
        skipTailFrames,
        xMagnification,
        yMagnification,
        zMagnification,
        keypointRadius,
      } = settings;

      const end = frames.length - skipTailFrames;
      const trimmed =
        end > skipHeadFrames ? frames.slice(skipHeadFrames, end) : frames;

      const renderer = new SkeletonRenderer(
        trimmed,
        keypointNames,
        metadata?.keypoeint_connections ?? [],
        { x: xMagnification, y: yMagnification, z: zMagnification },
        keypointRadius
      );

      setRenderers((prev) => [...prev, renderer]);
    },
    [settings]
  );

  const handleToggleVisibility = useCallback((id: string) => {
    setRenderers((prev) => {
      const target = prev.find((r) => r.id === id);
      if (target) target.visible = !target.visible;
      return [...prev];
    });
  }, []);

  const handleToggleCentering = useCallback((id: string) => {
    setRenderers((prev) => {
      const target = prev.find((r) => r.id === id);
      if (target) target.setCenteringEnabled(!target.centeringEnabled);
      return [...prev];
    });
  }, []);

  const handleSetMagnification = useCallback(
    (id: string, axis: "x" | "y" | "z", value: number) => {
      setRenderers((prev) => {
        const target = prev.find((r) => r.id === id);
        if (target) {
          const mag = target.getMagnification();
          mag[axis] = value;
          target.setMagnification(mag);
        }
        return [...prev];
      });
    },
    []
  );

  // Space key to toggle play/pause
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      togglePlay();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [togglePlay]);

  const handleOpenSettings = useCallback(() => {
    settingsSnapshot.current = { ...settings };
    setSettingsOpen(true);
  }, [settings]);

  const handleSettingsCancel = useCallback(() => {
    setSettings(settingsSnapshot.current);
    setSettingsOpen(false);
  }, []);

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: "#4f7cff",
          borderRadius: 8,
          colorBgContainer: "rgba(20, 24, 38, 0.95)",
          colorBgElevated: "rgba(20, 24, 38, 0.98)",
        },
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100vw",
          height: "100vh",
          overflow: "hidden",
          background: "#0a0e1a",
          color: "#e0e4ef",
        }}
      >
        {/* Full-screen 3D viewer */}
        <Viewer
          renderers={renderers}
          currentFrame={currentFrame}
          scrollLocked={scrollLocked}
          onHoverKeypoint={setHoveredKp}
          onReady={() => setLoading(false)}
        />

        {/* Keypoint hover info */}
        {hoveredKp && (
          <div
            style={{
              position: "absolute",
              top: 56,
              left: 12,
              zIndex: 11,
              padding: "6px 12px",
              background: "rgba(0, 0, 0, 0.6)",
              borderRadius: 6,
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              fontSize: 12,
              color: "rgba(255,255,255,0.85)",
              lineHeight: 1.6,
              pointerEvents: "none",
            }}
          >
            <div style={{ fontWeight: "bold", marginBottom: 2 }}>
              {hoveredKp.name}
            </div>
            <div>X: {hoveredKp.x.toFixed(4)}</div>
            <div>Y: {hoveredKp.y.toFixed(4)}</div>
            <div>Z: {hoveredKp.z.toFixed(4)}</div>
          </div>
        )}

        {/* FPS overlay */}
        {isPlaying && actualFps > 0 && (
          <div
            style={{
              position: "absolute",
              top: 56,
              right: 12,
              zIndex: 11,
              padding: "4px 10px",
              background: "rgba(0, 0, 0, 0.5)",
              borderRadius: 6,
              fontSize: 13,
              fontFamily: "monospace",
              color: "rgba(255,255,255,0.7)",
            }}
          >
            {actualFps} FPS
          </div>
        )}

        {/* Top overlay */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 10 }}>
          <TopControlBar
            fps={fps}
            onFpsChange={setFps}
            scrollLocked={scrollLocked}
            onToggleScrollLock={() => setScrollLocked((p) => !p)}
            onOpenSettings={handleOpenSettings}
            onOpenDrawer={() => setDrawerOpen(true)}
            onOpenHelp={() => setHelpOpen(true)}
          />
        </div>

        {/* Bottom overlay */}
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 10 }}>
          <AnimationControls
            frameCount={frameCount}
            currentFrame={currentFrame}
            isPlaying={isPlaying}
            onSeek={seek}
            onTogglePlay={togglePlay}
          />
        </div>

        {/* Modals & Drawers */}
        <SettingsModal
          open={settingsOpen}
          settings={settings}
          onSettingsChange={setSettings}
          onOk={() => setSettingsOpen(false)}
          onCancel={handleSettingsCancel}
        >
          <CsvUploader onDataLoaded={handleDataLoaded} />
        </SettingsModal>

        <VisibilityDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          renderers={renderers}
          onToggleVisibility={handleToggleVisibility}
          onToggleCentering={handleToggleCentering}
          onSetMagnification={handleSetMagnification}
        />

        <MetadataExamples
          open={helpOpen}
          onClose={() => setHelpOpen(false)}
        />

        {/* Loading overlay */}
        {loading && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 100,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              background: "#0a0e1a",
              gap: 16,
            }}
          >
            <span
              style={{
                fontSize: 48,
                animation: "skull-spin 1s linear infinite",
              }}
            >
              💀
            </span>
            <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 14 }}>
              Loading...
            </span>
          </div>
        )}
      </div>
    </ConfigProvider>
  );
};

export default IndexPage;

export const Head: HeadFC = () => (
  <>
    <title>Horror Mon</title>
    <meta name="theme-color" content="#0a0e1a" />
    <style>{`
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { background: #0a0e1a; overflow: hidden; }
      @keyframes skull-spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
    `}</style>
  </>
);
