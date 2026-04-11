import React, { useRef, useEffect } from "react";
import * as BABYLON from "babylonjs";
import "babylonjs-loaders";
import type { SkeletonRenderer } from "../lib/SkeletonRenderer";

export interface HoveredKeypoint {
  name: string;
  x: number;
  y: number;
  z: number;
}

interface ViewerProps {
  renderers: SkeletonRenderer[];
  currentFrame: number;
  scrollLocked: boolean;
  onHoverKeypoint?: (info: HoveredKeypoint | null) => void;
  onReady?: () => void;
}

const AXIS_DEFS = [
  { dx: 1, dy: 0, dz: 0, color: "#ff4444", label: "X" },
  { dx: 0, dy: 1, dz: 0, color: "#44ff44", label: "Y" },
  { dx: 0, dy: 0, dz: 1, color: "#4488ff", label: "Z" },
] as const;

function drawAxisGuide(
  ctx: CanvasRenderingContext2D,
  viewMatrix: BABYLON.Matrix,
  size: number
): void {
  const center = size / 2;
  const len = size * 0.32;
  ctx.clearRect(0, 0, size, size);

  for (const { dx, dy, dz, color, label } of AXIS_DEFS) {
    const dir = new BABYLON.Vector3(dx, dy, dz);
    const projected = BABYLON.Vector3.TransformNormal(dir, viewMatrix);
    const ex = center + projected.x * len;
    const ey = center - projected.y * len;

    // Line
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.lineTo(ex, ey);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Arrow head
    const angle = Math.atan2(ey - center, ex - center);
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(
      ex - 7 * Math.cos(angle - 0.4),
      ey - 7 * Math.sin(angle - 0.4)
    );
    ctx.lineTo(
      ex - 7 * Math.cos(angle + 0.4),
      ey - 7 * Math.sin(angle + 0.4)
    );
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    // Label
    const lx = center + projected.x * (len + 14);
    const ly = center - projected.y * (len + 14);
    ctx.font = "bold 13px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(label, lx, ly);
  }
}

const Viewer: React.FC<ViewerProps> = ({
  renderers,
  currentFrame,
  scrollLocked,
  onHoverKeypoint,
  onReady,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const axisCanvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<BABYLON.Engine | null>(null);
  const sceneRef = useRef<BABYLON.Scene | null>(null);
  const initializedIds = useRef<Set<string>>(new Set());
  const renderersRef = useRef(renderers);
  renderersRef.current = renderers;
  const onHoverRef = useRef(onHoverKeypoint);
  onHoverRef.current = onHoverKeypoint;
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  // Engine & Scene lifecycle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new BABYLON.Engine(canvas, true, {
      preserveDrawingBuffer: true,
      adaptToDeviceRatio: true,
    });
    const scene = new BABYLON.Scene(engine);
    scene.clearColor = new BABYLON.Color4(0.04, 0.055, 0.1, 1);

    // Camera (scaled for 1m = 1 unit)
    const camera = new BABYLON.ArcRotateCamera(
      "camera",
      -Math.PI / 2,
      Math.PI / 3,
      5,
      BABYLON.Vector3.Zero(),
      scene
    );
    camera.attachControl(canvas, true);
    camera.minZ = 0.01;
    camera.wheelPrecision = 50;
    camera.panningSensibility = 500;

    // Lighting
    const hemi = new BABYLON.HemisphericLight(
      "hemiLight",
      new BABYLON.Vector3(0, 1, 0),
      scene
    );
    hemi.intensity = 0.8;
    hemi.groundColor = new BABYLON.Color3(0.08, 0.1, 0.18);

    const dir = new BABYLON.DirectionalLight(
      "dirLight",
      new BABYLON.Vector3(-1, -2, 1),
      scene
    );
    dir.intensity = 0.5;

    // Grid lines for spatial reference (1m intervals)
    const gridSize = 10;
    const gridStep = 1;
    const gridY = 0;
    const gridLines: BABYLON.Vector3[][] = [];
    for (let i = -gridSize; i <= gridSize; i += gridStep) {
      gridLines.push([
        new BABYLON.Vector3(i, gridY, -gridSize),
        new BABYLON.Vector3(i, gridY, gridSize),
      ]);
      gridLines.push([
        new BABYLON.Vector3(-gridSize, gridY, i),
        new BABYLON.Vector3(gridSize, gridY, i),
      ]);
    }
    const grid = BABYLON.MeshBuilder.CreateLineSystem(
      "grid",
      { lines: gridLines },
      scene
    );
    grid.color = new BABYLON.Color3(0.15, 0.2, 0.3);
    grid.alpha = 0.4;

    // Pointer hover picking for keypoint info
    scene.onPointerObservable.add((pointerInfo) => {
      if (pointerInfo.type !== BABYLON.PointerEventTypes.POINTERMOVE) return;
      const cb = onHoverRef.current;
      if (!cb) return;

      const pick = scene.pick(
        scene.pointerX,
        scene.pointerY,
        (mesh) => mesh.name.startsWith("sp_")
      );
      if (pick?.hit && pick.pickedMesh) {
        for (const r of renderersRef.current) {
          const info = r.getKeypointByMeshName(pick.pickedMesh.name);
          if (info) {
            cb(info);
            return;
          }
        }
      }
      cb(null);
    });

    engine.runRenderLoop(() => {
      scene.render();
      const axisCtx = axisCanvasRef.current?.getContext("2d");
      if (axisCtx) {
        drawAxisGuide(axisCtx, camera.getViewMatrix(), 90);
      }
    });

    const handleResize = () => engine.resize();
    window.addEventListener("resize", handleResize);

    engineRef.current = engine;
    sceneRef.current = scene;

    scene.executeWhenReady(() => {
      onReadyRef.current?.();
    });

    return () => {
      window.removeEventListener("resize", handleResize);
      engine.stopRenderLoop();
      scene.dispose();
      engine.dispose();
      engineRef.current = null;
      sceneRef.current = null;
      initializedIds.current.clear();
    };
  }, []);

  // Scroll lock
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !scrollLocked) return;

    const prevent = (e: WheelEvent) => e.preventDefault();
    canvas.addEventListener("wheel", prevent, { passive: false });
    return () => canvas.removeEventListener("wheel", prevent);
  }, [scrollLocked]);

  // Initialize new renderers
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    for (const renderer of renderers) {
      if (!initializedIds.current.has(renderer.id)) {
        renderer.init(scene);
        initializedIds.current.add(renderer.id);
      }
    }
  }, [renderers]);

  // Update frame positions
  useEffect(() => {
    for (const renderer of renderers) {
      renderer.updateFrame(currentFrame);
    }
  }, [renderers, currentFrame]);

  return (
    <>
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          display: "block",
          outline: "none",
          touchAction: "none",
        }}
      />
      <canvas
        ref={axisCanvasRef}
        width={90}
        height={90}
        style={{
          position: "absolute",
          top: 88,
          right: 8,
          width: 90,
          height: 90,
          pointerEvents: "none",
          zIndex: 11,
        }}
      />
    </>
  );
};

export default Viewer;
