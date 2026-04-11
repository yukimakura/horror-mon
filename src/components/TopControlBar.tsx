import React from "react";
import { Button, InputNumber, Space, Tooltip } from "antd";
import {
  UploadOutlined,
  LockOutlined,
  UnlockOutlined,
  EyeOutlined,
  QuestionCircleOutlined,
} from "@ant-design/icons";

const glassStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  padding: "10px 20px",
  background: "rgba(15, 20, 35, 0.85)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  borderBottom: "1px solid rgba(255,255,255,0.1)",
  flexWrap: "wrap",
};

const btnStyle: React.CSSProperties = {
  color: "rgba(255,255,255,0.85)",
  borderColor: "rgba(255,255,255,0.25)",
};

interface TopControlBarProps {
  fps: number;
  onFpsChange: (fps: number) => void;
  scrollLocked: boolean;
  onToggleScrollLock: () => void;
  onOpenSettings: () => void;
  onOpenDrawer: () => void;
  onOpenHelp: () => void;
}

const TopControlBar: React.FC<TopControlBarProps> = ({
  fps,
  onFpsChange,
  scrollLocked,
  onToggleScrollLock,
  onOpenSettings,
  onOpenDrawer,
  onOpenHelp,
}) => (
  <div style={glassStyle}>
    <Button type="primary" icon={<UploadOutlined />} onClick={onOpenSettings}>
      データ読込
    </Button>

    <Space size={4}>
      <span style={{ color: "rgba(255,255,255,0.55)", fontSize: 12 }}>FPS</span>
      <InputNumber
        value={fps}
        onChange={(v) => onFpsChange(v ?? 60)}
        min={1}
        max={1000}
        style={{ width: 72 }}
        size="small"
      />
    </Space>

    <Tooltip title="FPSは一時停止後に再生すると反映されます">
      <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", cursor: "help" }}>
        ※一時停止後に反映
      </span>
    </Tooltip>

    <div style={{ flex: 1 }} />

    <Button
      size="small"
      icon={scrollLocked ? <LockOutlined /> : <UnlockOutlined />}
      onClick={onToggleScrollLock}
      type={scrollLocked ? "primary" : "default"}
      style={scrollLocked ? undefined : btnStyle}
    >
      {scrollLocked ? "ロック中" : "スクロールロック"}
    </Button>

    <Button size="small" icon={<EyeOutlined />} onClick={onOpenDrawer} style={btnStyle}>
      表示設定
    </Button>

    <Button
      size="small"
      icon={<QuestionCircleOutlined />}
      onClick={onOpenHelp}
      style={btnStyle}
    />
  </div>
);

export default TopControlBar;
