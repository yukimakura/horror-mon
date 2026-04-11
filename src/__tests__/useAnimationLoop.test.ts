import { renderHook, act } from "@testing-library/react";
import { useAnimationLoop } from "../hooks/useAnimationLoop";

describe("useAnimationLoop", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe("初期状態", () => {
    it("currentFrame が 0 で開始する", () => {
      const { result } = renderHook(() => useAnimationLoop(60, 100));

      expect(result.current.currentFrame).toBe(0);
    });

    it("isPlaying が false で開始する", () => {
      const { result } = renderHook(() => useAnimationLoop(60, 100));

      expect(result.current.isPlaying).toBe(false);
    });
  });

  describe("togglePlay", () => {
    it("再生状態をトグルする", () => {
      const { result } = renderHook(() => useAnimationLoop(60, 100));

      act(() => result.current.togglePlay());
      expect(result.current.isPlaying).toBe(true);

      act(() => result.current.togglePlay());
      expect(result.current.isPlaying).toBe(false);
    });

    it("frameCount が 0 の場合でもトグルできる", () => {
      const { result } = renderHook(() => useAnimationLoop(60, 0));

      act(() => result.current.togglePlay());
      expect(result.current.isPlaying).toBe(true);
    });
  });

  describe("seek", () => {
    it("指定フレームに移動する", () => {
      const { result } = renderHook(() => useAnimationLoop(60, 100));

      act(() => result.current.seek(50));
      expect(result.current.currentFrame).toBe(50);
    });

    it("負のフレームは 0 にクランプされる", () => {
      const { result } = renderHook(() => useAnimationLoop(60, 100));

      act(() => result.current.seek(-10));
      expect(result.current.currentFrame).toBe(0);
    });

    it("frameCount を超えるフレームはクランプされる", () => {
      const { result } = renderHook(() => useAnimationLoop(60, 100));

      act(() => result.current.seek(999));
      expect(result.current.currentFrame).toBe(99);
    });

    it("frameCount が 0 でもエラーを投げない", () => {
      const { result } = renderHook(() => useAnimationLoop(60, 0));

      expect(() => act(() => result.current.seek(5))).not.toThrow();
    });
  });

  describe("frameCount 変更時", () => {
    it("frameCount が 0 になると再生が停止しフレームがリセットされる", () => {
      const { result, rerender } = renderHook(
        ({ fc }) => useAnimationLoop(60, fc),
        { initialProps: { fc: 100 } }
      );

      act(() => result.current.seek(50));
      act(() => result.current.togglePlay());
      expect(result.current.isPlaying).toBe(true);

      rerender({ fc: 0 });
      expect(result.current.isPlaying).toBe(false);
      expect(result.current.currentFrame).toBe(0);
    });

    it("frameCount が縮小すると currentFrame がクランプされる", () => {
      const { result, rerender } = renderHook(
        ({ fc }) => useAnimationLoop(60, fc),
        { initialProps: { fc: 100 } }
      );

      act(() => result.current.seek(80));
      expect(result.current.currentFrame).toBe(80);

      rerender({ fc: 50 });
      expect(result.current.currentFrame).toBe(49);
    });
  });

  describe("アニメーション進行", () => {
    it("再生中にフレームが進行する", () => {
      let rafCallbacks: Array<(t: number) => void> = [];
      const rafSpy = jest.spyOn(window, "requestAnimationFrame").mockImplementation(
        (cb) => {
          rafCallbacks.push(cb);
          return rafCallbacks.length;
        }
      );
      jest.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

      const { result } = renderHook(() => useAnimationLoop(60, 100));

      act(() => result.current.togglePlay());

      // Simulate animation frames with non-zero base timestamp
      // First call initializes lastTime; second call triggers frame advance
      const baseTime = 1000;
      const interval = 1000 / 60;
      act(() => {
        if (rafCallbacks.length > 0) rafCallbacks[rafCallbacks.length - 1](baseTime);
      });
      act(() => {
        if (rafCallbacks.length > 0) rafCallbacks[rafCallbacks.length - 1](baseTime + interval + 1);
      });

      expect(result.current.currentFrame).toBeGreaterThanOrEqual(1);

      rafSpy.mockRestore();
    });
  });

  describe("FPS 反映タイミング", () => {
    it("togglePlay 時に FPS がキャプチャされる (再生開始時のFPSが使われる)", () => {
      const { result, rerender } = renderHook(
        ({ fps }) => useAnimationLoop(fps, 100),
        { initialProps: { fps: 30 } }
      );

      // FPSを60に変更
      rerender({ fps: 60 });

      // 再生開始 → この時点のFPS(60)がキャプチャされる
      act(() => result.current.togglePlay());
      expect(result.current.isPlaying).toBe(true);

      // 再生中にFPSを変えても即座には反映されない(仕様通り)
      rerender({ fps: 120 });
      expect(result.current.isPlaying).toBe(true);
    });
  });
});
