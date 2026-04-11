import * as BABYLON from "babylonjs";
import "babylonjs-loaders";
import type { KeypointConnection } from "../types";

const PALETTE: BABYLON.Color3[] = [
  new BABYLON.Color3(1, 0, 0),
  new BABYLON.Color3(0, 1, 0),
  new BABYLON.Color3(0, 0, 1),
  new BABYLON.Color3(1, 1, 0),
  new BABYLON.Color3(1, 0, 1),
  new BABYLON.Color3(0, 1, 1),
  new BABYLON.Color3(1, 0.5, 0),
  new BABYLON.Color3(0.5, 1, 0.5),
];

let colorIndex = 0;

interface ValidConnection {
  from: string;
  to: string;
  line: BABYLON.LinesMesh;
}

export class SkeletonRenderer {
  readonly id: string;
  readonly label: string;

  private readonly frames: Record<string, number>[];
  private readonly keypointNames: string[];
  private readonly connections: KeypointConnection[];
  private magnification: { x: number; y: number; z: number };
  private readonly color: BABYLON.Color3;
  private readonly keypointRadius: number;
  private _centeringEnabled = true;

  private material: BABYLON.StandardMaterial | null = null;
  private nodes = new Map<string, BABYLON.TransformNode>();
  private spheres = new Map<string, BABYLON.Mesh>();
  private validConnections: ValidConnection[] = [];
  private initialized = false;

  visible = true;

  constructor(
    frames: Record<string, number>[],
    keypointNames: string[],
    connections: KeypointConnection[],
    magnification: { x: number; y: number; z: number },
    keypointRadius: number
  ) {
    this.id = `model_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    this.label = new Date().toLocaleTimeString();
    this.frames = frames;
    this.keypointNames = keypointNames;
    this.connections = connections;
    this.magnification = magnification;
    this.keypointRadius = keypointRadius;
    this.color = PALETTE[colorIndex % PALETTE.length];
    colorIndex++;
  }

  get frameCount(): number {
    return this.frames.length;
  }

  get centeringEnabled(): boolean {
    return this._centeringEnabled;
  }

  setCenteringEnabled(enabled: boolean): void {
    this._centeringEnabled = enabled;
  }

  getMagnification(): { x: number; y: number; z: number } {
    return { ...this.magnification };
  }

  setMagnification(mag: { x: number; y: number; z: number }): void {
    this.magnification = { ...mag };
  }

  init(scene: BABYLON.Scene): void {
    if (this.initialized) return;

    this.material = new BABYLON.StandardMaterial(`mat_${this.id}`, scene);
    this.material.diffuseColor = this.color;
    this.material.specularColor = new BABYLON.Color3(0.3, 0.3, 0.3);

    for (const name of this.keypointNames) {
      const node = new BABYLON.TransformNode(
        `nd_${this.id}_${name}`,
        scene
      );
      node.position = BABYLON.Vector3.Zero();

      const sphere = BABYLON.MeshBuilder.CreateSphere(
        `sp_${this.id}_${name}`,
        { diameter: this.keypointRadius, segments: 8 },
        scene
      );
      sphere.material = this.material;
      sphere.parent = node;

      this.nodes.set(name, node);
      this.spheres.set(name, sphere);
    }

    for (const conn of this.connections) {
      if (
        !this.nodes.has(conn.from_keypoint) ||
        !this.nodes.has(conn.to_keypoint)
      ) {
        continue;
      }
      const line = BABYLON.MeshBuilder.CreateLines(
        `ln_${this.id}_${conn.from_keypoint}_${conn.to_keypoint}`,
        {
          points: [BABYLON.Vector3.Zero(), BABYLON.Vector3.One()],
          updatable: true,
        },
        scene
      );
      line.color = this.color;
      this.validConnections.push({
        from: conn.from_keypoint,
        to: conn.to_keypoint,
        line,
      });
    }

    this.initialized = true;
  }

  updateFrame(frameIndex: number): void {
    if (
      !this.initialized ||
      frameIndex < 0 ||
      frameIndex >= this.frames.length
    ) {
      return;
    }

    const frame = this.frames[frameIndex];
    if (this.keypointNames.length === 0) return;

    // Detect valid keypoints (exclude failed estimations at origin)
    const validSet = new Set<string>();
    for (const name of this.keypointNames) {
      const x = frame[`${name}_X`] ?? 0;
      const y = frame[`${name}_Y`] ?? 0;
      const z = frame[`${name}_Z`] ?? 0;
      if (x !== 0 || y !== 0 || z !== 0) {
        validSet.add(name);
      }
    }

    // Compute center-of-mass from valid keypoints only
    let cx = 0;
    let cy = 0;
    let cz = 0;
    if (this._centeringEnabled && validSet.size > 0) {
      for (const name of validSet) {
        cx += frame[`${name}_X`] ?? 0;
        cy += frame[`${name}_Y`] ?? 0;
        cz += frame[`${name}_Z`] ?? 0;
      }
      cx /= validSet.size;
      cy /= validSet.size;
      cz /= validSet.size;
    }

    // Update keypoint positions
    for (const name of this.keypointNames) {
      const node = this.nodes.get(name);
      const sphere = this.spheres.get(name);
      if (!node || !sphere) continue;

      const isValid = validSet.has(name);
      node.position.set(
        ((frame[`${name}_X`] ?? 0) - cx) * this.magnification.x,
        ((frame[`${name}_Y`] ?? 0) - cy) * this.magnification.y,
        ((frame[`${name}_Z`] ?? 0) - cz) * this.magnification.z
      );
      node.setEnabled(this.visible && isValid);
    }

    // Update connection lines (hide if either endpoint is invalid)
    for (const vc of this.validConnections) {
      const fromNode = this.nodes.get(vc.from);
      const toNode = this.nodes.get(vc.to);
      if (!fromNode || !toNode) continue;

      const bothValid = validSet.has(vc.from) && validSet.has(vc.to);
      BABYLON.MeshBuilder.CreateLines(vc.line.name, {
        points: [fromNode.position.clone(), toNode.position.clone()],
        instance: vc.line,
      });
      vc.line.isVisible = this.visible && bothValid;
    }
  }

  getKeypointByMeshName(
    meshName: string
  ): { name: string; x: number; y: number; z: number } | null {
    const prefix = `sp_${this.id}_`;
    if (!meshName.startsWith(prefix)) return null;
    const kpName = meshName.slice(prefix.length);
    const node = this.nodes.get(kpName);
    if (!node) return null;
    return {
      name: kpName,
      x: node.position.x,
      y: node.position.y,
      z: node.position.z,
    };
  }

  dispose(): void {
    for (const sphere of this.spheres.values()) sphere.dispose();
    for (const node of this.nodes.values()) node.dispose();
    for (const vc of this.validConnections) vc.line.dispose();
    this.material?.dispose();
    this.spheres.clear();
    this.nodes.clear();
    this.validConnections = [];
    this.initialized = false;
  }
}
