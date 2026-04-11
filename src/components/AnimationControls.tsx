import React from "react";
import { Button, Slider } from "antd";
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
} from "@ant-design/icons";

const glassStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  padding: "10px 20px",
  background: "rgba(12, 16, 28, 0.75)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  borderTop: "1px solid rgba(255,255,255,0.06)",
};

interface AnimationControlsProps {
  frameCount: number;
  currentFrame: number;
  isPlaying: boolean;
  onSeek: (frame: number) => void;
  onTogglePlay: () => void;
}

const AnimationControls: React.FC<AnimationControlsProps> = ({
  frameCount,
  currentFrame,
  isPlaying,
  onSeek,
  onTogglePlay,
}) => {
  const disabled = frameCount === 0;

  return (
    <div style={glassStyle}>
      <Button
        type="text"
        icon={
          isPlaying ? (
            <PauseCircleOutlined style={{ fontSize: 24, color: "#fff" }} />
          ) : (
            <PlayCircleOutlined style={{ fontSize: 24, color: "#fff" }} />
          )
        }
        onClick={onTogglePlay}
        disabled={disabled}
      />
      <Slider
        style={{ flex: 1 }}
        min={0}
        max={Math.max(0, frameCount - 1)}
        value={currentFrame}
        onChange={onSeek}
        disabled={disabled}
        tooltip={{ formatter: (v) => `Frame ${v}` }}
        styles={{
          track: { background: "#4f7cff" },
          rail: { background: "rgba(255,255,255,0.1)" },
        }}
      />
      <span
        style={{
          whiteSpace: "nowrap",
          minWidth: 90,
          textAlign: "right",
          fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
          fontSize: 13,
          color: "rgba(255,255,255,0.7)",
          letterSpacing: "0.5px",
        }}
      >
        {currentFrame} / {frameCount}
      </span>
    </div>
  );
};

export default AnimationControls;
