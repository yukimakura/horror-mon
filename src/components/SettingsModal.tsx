import React from "react";
import { Modal, InputNumber, Space, Typography, Divider } from "antd";
import type { CsvSettings } from "../types";

const { Text } = Typography;

interface SettingsModalProps {
  open: boolean;
  settings: CsvSettings;
  onSettingsChange: (settings: CsvSettings) => void;
  onOk: () => void;
  onCancel: () => void;
  children: React.ReactNode;
}

const labelStyle: React.CSSProperties = {
  display: "block",
  marginBottom: 6,
  fontSize: 13,
};

const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  onSettingsChange,
  onOk,
  onCancel,
  children,
}) => {
  const update = (key: keyof CsvSettings, value: number | null) => {
    onSettingsChange({ ...settings, [key]: value ?? 0 });
  };

  return (
    <Modal
      title="データ読み込み設定"
      open={open}
      onOk={onOk}
      onCancel={onCancel}
      width={520}
      centered
    >
      {children}

      <Divider />

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <Text strong style={labelStyle}>座標倍率</Text>
          <Space>
            <InputNumber
              addonBefore="X"
              value={settings.xMagnification}
              onChange={(v) => update("xMagnification", v)}
              min={-1000}
              max={1000}
              style={{ width: 130 }}
            />
            <InputNumber
              addonBefore="Y"
              value={settings.yMagnification}
              onChange={(v) => update("yMagnification", v)}
              min={-1000}
              max={1000}
              style={{ width: 130 }}
            />
            <InputNumber
              addonBefore="Z"
              value={settings.zMagnification}
              onChange={(v) => update("zMagnification", v)}
              min={-1000}
              max={1000}
              style={{ width: 130 }}
            />
          </Space>
        </div>

        <div>
          <Text strong style={labelStyle}>フレームスキップ</Text>
          <Space>
            <InputNumber
              addonBefore="先頭"
              value={settings.skipHeadFrames}
              onChange={(v) => update("skipHeadFrames", v)}
              min={0}
              style={{ width: 150 }}
            />
            <InputNumber
              addonBefore="末尾"
              value={settings.skipTailFrames}
              onChange={(v) => update("skipTailFrames", v)}
              min={0}
              style={{ width: 150 }}
            />
          </Space>
        </div>

        <div>
          <Text strong style={labelStyle}>キーポイント半径</Text>
          <InputNumber
            value={settings.keypointRadius}
            onChange={(v) => update("keypointRadius", v)}
            min={0}
            max={1000}
            style={{ width: 120 }}
          />
        </div>
      </div>
    </Modal>
  );
};

export default SettingsModal;
