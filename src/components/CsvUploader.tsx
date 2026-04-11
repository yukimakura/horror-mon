import React from "react";
import { Upload, message } from "antd";
import { InboxOutlined } from "@ant-design/icons";
import { parseCsvContent } from "../lib/csvParser";
import type { HorrorMonMetadata } from "../types";

const { Dragger } = Upload;

interface CsvUploaderProps {
  onDataLoaded: (
    frames: Record<string, number>[],
    keypointNames: string[],
    metadata: HorrorMonMetadata | null
  ) => void;
}

const CsvUploader: React.FC<CsvUploaderProps> = ({ onDataLoaded }) => {
  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result;
      if (typeof content !== "string") {
        message.error("ファイルの読み込みに失敗しました");
        return;
      }
      try {
        const result = parseCsvContent(content);
        if (result.frames.length === 0) {
          message.error("有効なフレームデータがありません");
          return;
        }
        if (result.keypointNames.length === 0) {
          message.error("キーポイントが見つかりません");
          return;
        }
        onDataLoaded(result.frames, result.keypointNames, result.metadata);
        message.success(
          `${result.frames.length}フレーム (${result.keypointNames.length}キーポイント) を読み込みました`
        );
      } catch {
        message.error("CSVの解析に失敗しました");
      }
    };
    reader.onerror = () => message.error("ファイルの読み込みに失敗しました");
    reader.readAsText(file);
    return false; // Prevent Ant Design default upload
  };

  return (
    <Dragger beforeUpload={handleFile} showUploadList={false}>
      <p className="ant-upload-drag-icon">
        <InboxOutlined />
      </p>
      <p className="ant-upload-text">
        クリックまたはドラッグでCSVファイルを読み込む
      </p>
    </Dragger>
  );
};

export default CsvUploader;
