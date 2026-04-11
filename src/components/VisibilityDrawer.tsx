import React from "react";
import { Drawer, List, Switch, Empty, Divider, Typography, InputNumber, Space } from "antd";
import type { SkeletonRenderer } from "../lib/SkeletonRenderer";

const { Text } = Typography;

interface VisibilityDrawerProps {
  open: boolean;
  onClose: () => void;
  renderers: SkeletonRenderer[];
  onToggleVisibility: (id: string) => void;
  onToggleCentering: (id: string) => void;
  onSetMagnification: (id: string, axis: "x" | "y" | "z", value: number) => void;
}

const magInputStyle: React.CSSProperties = { width: 100 };

const VisibilityDrawer: React.FC<VisibilityDrawerProps> = ({
  open,
  onClose,
  renderers,
  onToggleVisibility,
  onToggleCentering,
  onSetMagnification,
}) => (
  <Drawer
    title="モデル表示設定"
    open={open}
    onClose={onClose}
    placement="right"
    width={360}
  >
    {renderers.length === 0 ? (
      <Empty description="モデルが読み込まれていません" />
    ) : (
      <List
        dataSource={renderers}
        renderItem={(renderer) => {
          const mag = renderer.getMagnification();
          return (
            <List.Item
              style={{
                padding: "12px 0",
                flexDirection: "column",
                alignItems: "stretch",
              }}
            >
              <div style={{ display: "flex", alignItems: "center" }}>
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
              </div>

              <Divider style={{ margin: "8px 0" }} />

              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <Text style={{ fontSize: 12 }}>原点補正</Text>
                <Switch
                  checked={renderer.centeringEnabled}
                  onChange={() => onToggleCentering(renderer.id)}
                  checkedChildren="中心"
                  unCheckedChildren="生値"
                  style={{ minWidth: 60 }}
                />
              </div>

              <div>
                <Text style={{ fontSize: 12, display: "block", marginBottom: 4 }}>
                  座標倍率
                </Text>
                <Space size={4}>
                  <InputNumber
                    addonBefore="X"
                    value={mag.x}
                    onChange={(v) => onSetMagnification(renderer.id, "x", v ?? 0)}
                    min={-1000}
                    max={1000}
                    size="small"
                    style={magInputStyle}
                  />
                  <InputNumber
                    addonBefore="Y"
                    value={mag.y}
                    onChange={(v) => onSetMagnification(renderer.id, "y", v ?? 0)}
                    min={-1000}
                    max={1000}
                    size="small"
                    style={magInputStyle}
                  />
                  <InputNumber
                    addonBefore="Z"
                    value={mag.z}
                    onChange={(v) => onSetMagnification(renderer.id, "z", v ?? 0)}
                    min={-1000}
                    max={1000}
                    size="small"
                    style={magInputStyle}
                  />
                </Space>
              </div>
            </List.Item>
          );
        }}
      />
    )}
  </Drawer>
);

export default VisibilityDrawer;
