import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Space,
  Switch,
  Table,
  Tag,
  message,
} from "antd";
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { websiteAPI } from "../../api/api";
import ImageUrlInput from "../../components/ImageUrlInput";
import type { GalleryItem } from "../../types";

export default function GalleryTab() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [form] = Form.useForm();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["website", "gallery"],
    queryFn: async () => (await websiteAPI.getGallery()).data,
  });

  const saveMutation = useMutation({
    mutationFn: (values: Partial<GalleryItem>) =>
      editing
        ? websiteAPI.updateGalleryItem(editing._id, values)
        : websiteAPI.createGalleryItem(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website", "gallery"] });
      message.success(editing ? "Gallery item updated" : "Gallery item added");
      setIsModalOpen(false);
      setEditing(null);
      form.resetFields();
    },
    onError: (err: any) =>
      message.error(err?.response?.data?.error || "Failed to save gallery item"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => websiteAPI.deleteGalleryItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website", "gallery"] });
      message.success("Gallery item deleted");
    },
    onError: () => message.error("Failed to delete gallery item"),
  });

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ order: 0, isActive: true, image: "" });
    setIsModalOpen(true);
  };

  const openEdit = (record: GalleryItem) => {
    setEditing(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    form.validateFields().then((values) => saveMutation.mutate(values));
  };

  const columns = [
    {
      title: "Image",
      dataIndex: "image",
      width: 110,
      render: (url: string) =>
        url ? (
          <img
            src={url}
            alt=""
            style={{
              width: 88,
              height: 56,
              objectFit: "cover",
              borderRadius: 8,
              border: "1px solid #eef2f7",
            }}
          />
        ) : (
          <span style={{ color: "#94a3b8" }}>—</span>
        ),
    },
    { title: "Title", dataIndex: "title" },
    { title: "Category", dataIndex: "category", width: 160 },
    { title: "Order", dataIndex: "order", width: 80 },
    {
      title: "Status",
      dataIndex: "isActive",
      width: 100,
      render: (v: boolean) => (
        <Tag color={v ? "green" : "default"}>{v ? "Active" : "Hidden"}</Tag>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 120,
      render: (_: unknown, r: GalleryItem) => (
        <Space size={2}>
          <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Popconfirm
            title="Delete this image?"
            onConfirm={() => deleteMutation.mutate(r._id)}
            okText="Delete"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <div className="toolbar" style={{ marginBottom: 16 }}>
        <div className="muted">Photos displayed in the website gallery</div>
        <Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["website", "gallery"] })
            }
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            Add Image
          </Button>
        </Space>
      </div>

      <div className="panel" style={{ overflow: "hidden" }}>
        <Table
          columns={columns}
          dataSource={items}
          rowKey="_id"
          loading={isLoading}
          scroll={{ x: 700 }}
          pagination={{ pageSize: 10 }}
        />
      </div>

      <Modal
        title={editing ? "Edit Gallery Image" : "Add Gallery Image"}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          setEditing(null);
        }}
        confirmLoading={saveMutation.isPending}
        centered
        okText={editing ? "Save Changes" : "Add Image"}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="image"
            label="Image"
            rules={[{ required: true, message: "Please provide an image" }]}
          >
            <ImageUrlInput placeholder="Image URL or upload" />
          </Form.Item>
          <Form.Item name="title" label="Title">
            <Input placeholder="e.g. Strength Zone" />
          </Form.Item>
          <Form.Item name="category" label="Category">
            <Input placeholder="e.g. Equipment" />
          </Form.Item>
          <Space size={24} align="start">
            <Form.Item name="order" label="Display Order">
              <InputNumber min={0} />
            </Form.Item>
            <Form.Item name="isActive" label="Visible" valuePropName="checked">
              <Switch checkedChildren="Visible" unCheckedChildren="Hidden" />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </>
  );
}
