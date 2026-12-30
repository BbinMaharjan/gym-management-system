import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Rate,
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
import type { Testimonial } from "../../types";

export default function TestimonialsTab() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [form] = Form.useForm();

  const { data: testimonials = [], isLoading } = useQuery({
    queryKey: ["website", "testimonials"],
    queryFn: async () => (await websiteAPI.getTestimonials()).data,
  });

  const saveMutation = useMutation({
    mutationFn: (values: Partial<Testimonial>) =>
      editing
        ? websiteAPI.updateTestimonial(editing._id, values)
        : websiteAPI.createTestimonial(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website", "testimonials"] });
      message.success(editing ? "Testimonial updated" : "Testimonial added");
      setIsModalOpen(false);
      setEditing(null);
      form.resetFields();
    },
    onError: (err: any) =>
      message.error(err?.response?.data?.error || "Failed to save testimonial"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => websiteAPI.deleteTestimonial(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website", "testimonials"] });
      message.success("Testimonial deleted");
    },
    onError: () => message.error("Failed to delete testimonial"),
  });

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({ order: 0, rating: 5, isActive: true, image: "" });
    setIsModalOpen(true);
  };

  const openEdit = (record: Testimonial) => {
    setEditing(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    form.validateFields().then((values) => saveMutation.mutate(values));
  };

  const columns = [
    {
      title: "Member",
      key: "name",
      render: (_: unknown, r: Testimonial) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.name}</div>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>
            <Rate disabled value={r.rating} style={{ fontSize: 11 }} />
          </div>
        </div>
      ),
    },
    {
      title: "Message",
      dataIndex: "message",
      render: (v: string) => (
        <span style={{ color: "#475569" }}>
          {v.length > 100 ? `${v.slice(0, 100)}...` : v}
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
      render: (_: unknown, r: Testimonial) => (
        <Space size={2}>
          <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Popconfirm
            title="Delete this testimonial?"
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
          Real member reviews shown on the homepage (hidden when empty)
        </div>
        <Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={() =>
              queryClient.invalidateQueries({
                queryKey: ["website", "testimonials"],
              })
            }
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            Add Testimonial
          </Button>
        </Space>
      </div>

      <div className="panel" style={{ overflow: "hidden" }}>
        <Table
          columns={columns}
          dataSource={testimonials}
          rowKey="_id"
          loading={isLoading}
          scroll={{ x: 700 }}
          pagination={{ pageSize: 10 }}
        />
      </div>

      <Modal
        title={editing ? "Edit Testimonial" : "Add Testimonial"}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          setEditing(null);
        }}
        confirmLoading={saveMutation.isPending}
        centered
        okText={editing ? "Save Changes" : "Add Testimonial"}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="Member Name"
            rules={[{ required: true, message: "Please enter name" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="message"
            label="Testimonial"
            rules={[{ required: true, message: "Please enter message" }]}
          >
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item name="image" label="Photo (optional)">
            <ImageUrlInput placeholder="Photo URL or upload" />
          </Form.Item>
          <Space size={24} align="start">
            <Form.Item name="rating" label="Rating">
              <InputNumber min={1} max={5} />
            </Form.Item>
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
