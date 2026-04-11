import { SkeletonRenderer } from "../lib/SkeletonRenderer";

describe("SkeletonRenderer", () => {
  const createFrames = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      A_X: i * 1.0,
      A_Y: i * 2.0,
      A_Z: i * 3.0,
      B_X: i * 4.0,
      B_Y: i * 5.0,
      B_Z: i * 6.0,
    }));

  describe("コンストラクタ", () => {
    it("一意な id と label を生成する", () => {
      const r = new SkeletonRenderer(
        createFrames(10),
        ["A", "B"],
        [],
        { x: 100, y: -100, z: 100 },
        1
      );

      expect(r.id).toMatch(/^model_\d+_/);
      expect(r.label).toBeTruthy();
    });

    it("2つのインスタンスが異なる id を持つ", () => {
      const r1 = new SkeletonRenderer(createFrames(1), ["A"], [], { x: 1, y: 1, z: 1 }, 1);
      const r2 = new SkeletonRenderer(createFrames(1), ["A"], [], { x: 1, y: 1, z: 1 }, 1);

      expect(r1.id).not.toBe(r2.id);
    });
  });

  describe("frameCount", () => {
    it("フレーム数を正しく返す", () => {
      const r = new SkeletonRenderer(
        createFrames(25),
        ["A", "B"],
        [],
        { x: 1, y: 1, z: 1 },
        1
      );

      expect(r.frameCount).toBe(25);
    });

    it("空のフレーム配列で 0 を返す", () => {
      const r = new SkeletonRenderer([], ["A"], [], { x: 1, y: 1, z: 1 }, 1);

      expect(r.frameCount).toBe(0);
    });
  });

  describe("visible プロパティ", () => {
    it("デフォルトで true", () => {
      const r = new SkeletonRenderer(createFrames(1), ["A"], [], { x: 1, y: 1, z: 1 }, 1);

      expect(r.visible).toBe(true);
    });

    it("トグル可能", () => {
      const r = new SkeletonRenderer(createFrames(1), ["A"], [], { x: 1, y: 1, z: 1 }, 1);

      r.visible = false;
      expect(r.visible).toBe(false);

      r.visible = true;
      expect(r.visible).toBe(true);
    });
  });

  describe("init なしでの updateFrame", () => {
    it("初期化前の updateFrame はエラーを投げない", () => {
      const r = new SkeletonRenderer(
        createFrames(5),
        ["A", "B"],
        [{ from_keypoint: "A", to_keypoint: "B" }],
        { x: 100, y: -100, z: 100 },
        1
      );

      expect(() => r.updateFrame(0)).not.toThrow();
      expect(() => r.updateFrame(4)).not.toThrow();
    });

    it("範囲外のフレームインデックスでもエラーを投げない", () => {
      const r = new SkeletonRenderer(
        createFrames(5),
        ["A"],
        [],
        { x: 1, y: 1, z: 1 },
        1
      );

      expect(() => r.updateFrame(-1)).not.toThrow();
      expect(() => r.updateFrame(100)).not.toThrow();
    });
  });

  describe("dispose", () => {
    it("初期化前の dispose はエラーを投げない", () => {
      const r = new SkeletonRenderer(createFrames(1), ["A"], [], { x: 1, y: 1, z: 1 }, 1);

      expect(() => r.dispose()).not.toThrow();
    });
  });

  describe("接続データの保持", () => {
    it("connections が渡された状態でインスタンスが生成される", () => {
      const connections = [
        { from_keypoint: "A", to_keypoint: "B" },
        { from_keypoint: "B", to_keypoint: "A" },
      ];
      const r = new SkeletonRenderer(
        createFrames(1),
        ["A", "B"],
        connections,
        { x: 1, y: 1, z: 1 },
        1
      );

      expect(r.frameCount).toBe(1);
      expect(r.id).toBeTruthy();
    });
  });

  describe("倍率パラメータ", () => {
    it("負の倍率を受け取れる", () => {
      const r = new SkeletonRenderer(
        createFrames(1),
        ["A"],
        [],
        { x: -100, y: -200, z: -300 },
        2
      );

      expect(r.frameCount).toBe(1);
    });
  });
});
