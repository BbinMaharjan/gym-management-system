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
import type { Program } from "../../types";

export default function ProgramsTab() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Program | null>(null);
  const [form] = Form.useForm();

  const { data: programs = [], isLoading } = useQuery({
    queryKey: ["website", "programs"],
    queryFn: async () => (await websiteAPI.getPrograms()).data,
  });

  const saveMutation = useMutation({
    mutationFn: (values: Partial<Program>) =>
      editing
        ? websiteAPI.updateProgram(editing._id, values)
        : websiteAPI.createProgram(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website", "programs"] });
      message.success(editing ? "Program updated" : "Program created");
      setIsModalOpen(false);
      setEditing(null);
      form.resetFields();
    },
    onError: (err: any) =>
      message.error(err?.response?.data?.error || "Failed to save program"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => websiteAPI.deleteProgram(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website", "programs"] });
      message.success("Program deleted");
    },
    onError: () => message.error("Failed to delete program"),
  });

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ order: 0, isActive: true, image: "" });
    setIsModalOpen(true);
  };

  const openEdit = (record: Program) => {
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
      width: 96,
      render: (url: string) =>
        url ? (
          <img
            src={url}
            alt=""
            style={{
              width: 72,
              height: 48,
              objectFit: "cover",
              borderRadius: 8,
              border: "1px solid #eef2f7",
            }}
          />
        ) : (
          <span style={{ color: "#94a3b8" }}>—</span>
        ),
    },
    {
      title: "Program",
      key: "name",
      render: (_: unknown, r: Program) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.name}</div>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>{r.slug}</div>
        </div>
      ),
    },
    {
      title: "Description",
      dataIndex: "description",
      render: (v: string) => (
        <span style={{ color: "#475569" }}>
          {v ? (v.length > 80 ? `${v.slice(0, 80)}...` : v) : "—"}
        </span>
      ),
    },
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
      render: (_: unknown, r: Program) => (
        <Space size={2}>
          <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Popconfirm
            title="Delete this program?"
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
        <div className="muted">
          Programs shown on the website and program detail pages
        </div>
        <Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["website", "programs"] })
            }
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            Add Program
          </Button>
        </Space>
      </div>

      <div className="panel" style={{ overflow: "hidden" }}>
        <Table
          columns={columns}
          dataSource={programs}
          rowKey="_id"
          loading={isLoading}
          scroll={{ x: 780 }}
          pagination={{ pageSize: 10 }}
        />
      </div>

      <Modal
        title={editing ? "Edit Program" : "Add Program"}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          setEditing(null);
        }}
        confirmLoading={saveMutation.isPending}
        width={640}
        centered
        okText={editing ? "Save Changes" : "Create Program"}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="Program Name"
            rules={[{ required: true, message: "Please enter program name" }]}
          >
            <Input placeholder="e.g. Strength Training" />
          </Form.Item>
          <Form.Item
            name="slug"
            label="URL Slug (optional)"
            extra="Leave blank to generate automatically from the name."
          >
            <Input placeholder="strength-training" />
          </Form.Item>
          <Form.Item name="description" label="Short Description">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="details" label="Full Details">
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item name="image" label="Image">
            <ImageUrlInput placeholder="Program image URL or upload" />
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
