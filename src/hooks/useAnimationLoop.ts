import { useState, useEffect, useCallback, useRef } from "react";

export interface AnimationState {
  currentFrame: number;
  isPlaying: boolean;
  togglePlay: () => void;
  seek: (frame: number) => void;
}

export function useAnimationLoop(
  fps: number,
  frameCount: number
): AnimationState {
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const activeFpsRef = useRef(fps);

  // Reset when all data is cleared
  useEffect(() => {
    if (frameCount === 0) {
      setCurrentFrame(0);
      setIsPlaying(false);
    }
  }, [frameCount]);

  // Clamp frame if frameCount shrinks
  useEffect(() => {
    if (frameCount > 0) {
      setCurrentFrame((prev) => Math.min(prev, frameCount - 1));
    }
  }, [frameCount]);

  // FPS is captured at play time per spec
  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev) {
        activeFpsRef.current = fps;
      }
      return !prev;
    });
  }, [fps]);

  const seek = useCallback(
    (frame: number) => {
      setCurrentFrame(Math.max(0, Math.min(frame, frameCount - 1)));
    },
    [frameCount]
  );

  useEffect(() => {
    if (!isPlaying || frameCount === 0) return;

    const interval = 1000 / activeFpsRef.current;
    let lastTime = 0;
    let animationId: number;

    const animate = (timestamp: number) => {
      if (lastTime === 0) lastTime = timestamp;
      const elapsed = timestamp - lastTime;
      if (elapsed >= interval) {
        lastTime = timestamp - (elapsed % interval);
        setCurrentFrame((prev) => (prev + 1) % frameCount);
      }
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [isPlaying, frameCount]);

  return { currentFrame, isPlaying, togglePlay, seek };
}
