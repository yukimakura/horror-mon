import React, { useRef, useEffect } from "react";
import * as BABYLON from "babylonjs";
import "babylonjs-loaders";
import type { SkeletonRenderer } from "../lib/SkeletonRenderer";

interface ViewerProps {
  renderers: SkeletonRenderer[];
  currentFrame: number;
  scrollLocked: boolean;
}

const Viewer: React.FC<ViewerProps> = ({
  renderers,
  currentFrame,
  scrollLocked,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<BABYLON.Engine | null>(null);
  const sceneRef = useRef<BABYLON.Scene | null>(null);
  const initializedIds = useRef<Set<string>>(new Set());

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

    // Camera
    const camera = new BABYLON.ArcRotateCamera(
      "camera",
      -Math.PI / 2,
      Math.PI / 3,
      400,
      BABYLON.Vector3.Zero(),
      scene
    );
    camera.attachControl(canvas, true);
    camera.minZ = 0.1;
    camera.wheelPrecision = 1;
    camera.panningSensibility = 10;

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

    // Grid lines for spatial reference
    const gridSize = 500;
    const gridStep = 50;
    const gridLines: BABYLON.Vector3[][] = [];
    for (let i = -gridSize; i <= gridSize; i += gridStep) {
      gridLines.push([
        new BABYLON.Vector3(i, -100, -gridSize),
        new BABYLON.Vector3(i, -100, gridSize),
      ]);
      gridLines.push([
        new BABYLON.Vector3(-gridSize, -100, i),
        new BABYLON.Vector3(gridSize, -100, i),
      ]);
    }
    const grid = BABYLON.MeshBuilder.CreateLineSystem(
      "grid",
      { lines: gridLines },
      scene
    );
    grid.color = new BABYLON.Color3(0.15, 0.2, 0.3);
    grid.alpha = 0.4;

    engine.runRenderLoop(() => scene.render());

    const handleResize = () => engine.resize();
    window.addEventListener("resize", handleResize);

    engineRef.current = engine;
    sceneRef.current = scene;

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
  );
};

export default Viewer;
