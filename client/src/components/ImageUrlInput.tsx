import { useState } from "react";
import { Button, Input, Space, Upload, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { websiteAPI } from "../api/api";
import { resolveMediaUrl } from "../utils/media";

interface ImageUrlInputProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
}

export default function ImageUrlInput({
  value,
  onChange,
  placeholder = "https://... or upload an image",
}: ImageUrlInputProps) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const res = await websiteAPI.uploadImage(file);
      onChange?.(res.data.url);
      message.success("Image uploaded");
    } catch {
      message.error("Image upload failed");
    } finally {
      setUploading(false);
    }
    return Upload.LIST_IGNORE;
  };

  return (
    <Space direction="vertical" size={8} style={{ width: "100%" }}>
      <Space.Compact style={{ width: "100%" }}>
        <Input
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          allowClear
        />
        <Upload
          accept="image/*"
          showUploadList={false}
          beforeUpload={handleUpload}
        >
          <Button icon={<UploadOutlined />} loading={uploading}>
            Upload
          </Button>
        </Upload>
      </Space.Compact>
      {value && (
        <div
          style={{
            width: 140,
            height: 84,
            borderRadius: 8,
            overflow: "hidden",
            border: "1px solid #e6ebf3",
            background: "#f8fafc",
          }}
        >
          <img
            src={resolveMediaUrl(value)}
            alt="preview"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
        </div>
      )}
    </Space>
  );
}
