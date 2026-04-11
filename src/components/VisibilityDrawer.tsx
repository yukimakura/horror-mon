import React from "react";
import { Drawer, List, Switch, Empty } from "antd";
import type { SkeletonRenderer } from "../lib/SkeletonRenderer";

interface VisibilityDrawerProps {
  open: boolean;
  onClose: () => void;
  renderers: SkeletonRenderer[];
  onToggleVisibility: (id: string) => void;
}

const VisibilityDrawer: React.FC<VisibilityDrawerProps> = ({
  open,
  onClose,
  renderers,
  onToggleVisibility,
}) => (
  <Drawer
    title="モデル表示設定"
    open={open}
    onClose={onClose}
    placement="right"
    width={320}
  >
    {renderers.length === 0 ? (
      <Empty description="モデルが読み込まれていません" />
    ) : (
      <List
        dataSource={renderers}
        renderItem={(renderer) => (
          <List.Item style={{ padding: "12px 0" }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14 }}>{renderer.label}</div>
              <div style={{ fontSize: 11, opacity: 0.45 }}>
                {renderer.frameCount} frames
              </div>
            </div>
            <Switch
              checked={renderer.visible}
              onChange={() => onToggleVisibility(renderer.id)}
            />
          </List.Item>
        )}
      />
    )}
  </Drawer>
);

export default VisibilityDrawer;
