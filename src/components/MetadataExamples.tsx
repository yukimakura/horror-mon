import React from "react";
import { Collapse, Drawer } from "antd";
import type { CollapseProps } from "antd";
import imgHowTo from "./howtomakehmcsv.png";

const MEDIAPIPE_META = `===HORRORMON_META_START===
{
"keypoeint_connections": [
{ "from_keypoint": "NOSE", "to_keypoint": "LEFT_EYE" },
{ "from_keypoint": "NOSE", "to_keypoint": "RIGHT_EYE" },
{ "from_keypoint": "LEFT_EYE", "to_keypoint": "LEFT_EAR" },
{ "from_keypoint": "RIGHT_EYE", "to_keypoint": "RIGHT_EAR" },
{ "from_keypoint": "NOSE", "to_keypoint": "NECK" },
{ "from_keypoint": "NECK", "to_keypoint": "LEFT_SHOULDER" },
{ "from_keypoint": "LEFT_SHOULDER", "to_keypoint": "LEFT_ELBOW" },
{ "from_keypoint": "LEFT_ELBOW", "to_keypoint": "LEFT_WRIST" },
{ "from_keypoint": "NECK", "to_keypoint": "RIGHT_SHOULDER" },
{ "from_keypoint": "RIGHT_SHOULDER", "to_keypoint": "RIGHT_ELBOW" },
{ "from_keypoint": "RIGHT_ELBOW", "to_keypoint": "RIGHT_WRIST" },
{ "from_keypoint": "NECK", "to_keypoint": "LEFT_HIP" },
{ "from_keypoint": "LEFT_HIP", "to_keypoint": "LEFT_KNEE" },
{ "from_keypoint": "LEFT_KNEE", "to_keypoint": "LEFT_ANKLE" },
{ "from_keypoint": "NECK", "to_keypoint": "RIGHT_HIP" },
{ "from_keypoint": "RIGHT_HIP", "to_keypoint": "RIGHT_KNEE" },
{ "from_keypoint": "RIGHT_KNEE", "to_keypoint": "RIGHT_ANKLE" },
{ "from_keypoint": "LEFT_HIP", "to_keypoint": "RIGHT_HIP" },
{ "from_keypoint": "LEFT_ANKLE", "to_keypoint": "LEFT_HEEL" },
{ "from_keypoint": "LEFT_ANKLE", "to_keypoint": "LEFT_FOOT_INDEX" },
{ "from_keypoint": "RIGHT_ANKLE", "to_keypoint": "RIGHT_HEEL" },
{ "from_keypoint": "RIGHT_ANKLE", "to_keypoint": "RIGHT_FOOT_INDEX" },
{ "from_keypoint": "LEFT_SHOULDER", "to_keypoint": "LEFT_PINKY" },
{ "from_keypoint": "LEFT_WRIST", "to_keypoint": "LEFT_PINKY" },
{ "from_keypoint": "LEFT_SHOULDER", "to_keypoint": "LEFT_INDEX" },
{ "from_keypoint": "LEFT_WRIST", "to_keypoint": "LEFT_INDEX" },
{ "from_keypoint": "LEFT_SHOULDER", "to_keypoint": "LEFT_THUMB" },
{ "from_keypoint": "LEFT_WRIST", "to_keypoint": "LEFT_THUMB" },
{ "from_keypoint": "RIGHT_SHOULDER", "to_keypoint": "RIGHT_PINKY" },
{ "from_keypoint": "RIGHT_WRIST", "to_keypoint": "RIGHT_PINKY" },
{ "from_keypoint": "RIGHT_SHOULDER", "to_keypoint": "RIGHT_INDEX" },
{ "from_keypoint": "RIGHT_WRIST", "to_keypoint": "RIGHT_INDEX" },
{ "from_keypoint": "RIGHT_SHOULDER", "to_keypoint": "RIGHT_THUMB" },
{ "from_keypoint": "RIGHT_WRIST", "to_keypoint": "RIGHT_THUMB" }
]
}
===HORRORMON_META_END===`;

const MMPOSE_COCO_META = `===HORRORMON_META_START===
{
"keypoeint_connections": [
{ "from_keypoint": "root", "to_keypoint": "spine" },
{ "from_keypoint": "spine", "to_keypoint": "thorax" },
{ "from_keypoint": "thorax", "to_keypoint": "neck_base" },
{ "from_keypoint": "neck_base", "to_keypoint": "head" },
{ "from_keypoint": "root", "to_keypoint": "right_hip" },
{ "from_keypoint": "right_hip", "to_keypoint": "right_knee" },
{ "from_keypoint": "right_knee", "to_keypoint": "right_foot" },
{ "from_keypoint": "root", "to_keypoint": "left_hip" },
{ "from_keypoint": "left_hip", "to_keypoint": "left_knee" },
{ "from_keypoint": "left_knee", "to_keypoint": "left_foot" },
{ "from_keypoint": "thorax", "to_keypoint": "right_shoulder" },
{ "from_keypoint": "right_shoulder", "to_keypoint": "right_elbow" },
{ "from_keypoint": "right_elbow", "to_keypoint": "right_wrist" },
{ "from_keypoint": "thorax", "to_keypoint": "left_shoulder" },
{ "from_keypoint": "left_shoulder", "to_keypoint": "left_elbow" },
{ "from_keypoint": "left_elbow", "to_keypoint": "left_wrist" }
]
}
===HORRORMON_META_END===`;

const codeBlockStyle: React.CSSProperties = {
  background: "rgba(0,0,0,0.3)",
  borderRadius: 8,
  padding: 12,
  fontSize: 12,
  lineHeight: 1.5,
  overflowX: "auto",
};

const items: CollapseProps["items"] = [
  {
    key: "1",
    label: "Mediapipe",
    children: (
      <pre style={codeBlockStyle}>
        <code>{MEDIAPIPE_META}</code>
      </pre>
    ),
  },
  {
    key: "2",
    label: "MMPose (COCO)",
    children: (
      <pre style={codeBlockStyle}>
        <code>{MMPOSE_COCO_META}</code>
      </pre>
    ),
  },
];

interface MetadataExamplesProps {
  open: boolean;
  onClose: () => void;
}

const MetadataExamples: React.FC<MetadataExamplesProps> = ({ open, onClose }) => (
  <Drawer
    title="関節間に線を描画する方法"
    open={open}
    onClose={onClose}
    placement="right"
    width={480}
  >
    <ol style={{ paddingLeft: 20, lineHeight: 2 }}>
      <li>可視化したいデータのCSVをテキスト編集ソフトで開く</li>
      <li>テキストの先頭に以下に挙げる例を追加する</li>
    </ol>
    <div style={{ margin: "12px 0" }}>
      <img
        src={imgHowTo}
        style={{ width: "100%", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)" }}
        alt="メタデータの追加方法"
      />
    </div>
    <ol start={3} style={{ paddingLeft: 20, lineHeight: 2 }}>
      <li>ファイル名の拡張子を .csv から .hmcsv に変更する</li>
    </ol>
    <h4 style={{ marginTop: 24, marginBottom: 12 }}>メタデータ例</h4>
    <Collapse items={items} />
  </Drawer>
);

export default MetadataExamples;
