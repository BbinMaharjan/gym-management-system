import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Col,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Row,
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
import type { Trainer } from "../../types";

export default function TrainersTab() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Trainer | null>(null);
  const [form] = Form.useForm();

  const { data: trainers = [], isLoading } = useQuery({
    queryKey: ["website", "trainers"],
    queryFn: async () => (await websiteAPI.getTrainers()).data,
  });

  const saveMutation = useMutation({
    mutationFn: (values: Partial<Trainer>) =>
      editing
        ? websiteAPI.updateTrainer(editing._id, values)
        : websiteAPI.createTrainer(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website", "trainers"] });
      message.success(editing ? "Trainer updated" : "Trainer created");
      setIsModalOpen(false);
      setEditing(null);
      form.resetFields();
    },
    onError: (err: any) =>
      message.error(err?.response?.data?.error || "Failed to save trainer"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => websiteAPI.deleteTrainer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website", "trainers"] });
      message.success("Trainer deleted");
    },
    onError: () => message.error("Failed to delete trainer"),
  });

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      order: 0,
      isActive: true,
      image: "",
      socialLinks: {},
    });
    setIsModalOpen(true);
  };

  const openEdit = (record: Trainer) => {
    setEditing(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    form.validateFields().then((values) => saveMutation.mutate(values));
  };

  const columns = [
    {
      title: "Photo",
      dataIndex: "image",
      width: 84,
      render: (url: string) =>
        url ? (
          <img
            src={url}
            alt=""
            style={{
              width: 56,
              height: 56,
              objectFit: "cover",
              borderRadius: 999,
              border: "1px solid #eef2f7",
            }}
          />
        ) : (
          <span style={{ color: "#94a3b8" }}>—</span>
        ),
    },
    {
      title: "Trainer",
      key: "name",
      render: (_: unknown, r: Trainer) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.name}</div>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>
            {r.specialization || "—"}
          </div>
        </div>
      ),
    },
    { title: "Experience", dataIndex: "experience", width: 130 },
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
      render: (_: unknown, r: Trainer) => (
        <Space size={2}>
          <Button type="text" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          <Popconfirm
            title="Delete this trainer?"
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
        <div className="muted">The coaching team featured on the website</div>
        <Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["website", "trainers"] })
            }
          />
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            Add Trainer
          </Button>
        </Space>
      </div>

      <div className="panel" style={{ overflow: "hidden" }}>
        <Table
          columns={columns}
          dataSource={trainers}
          rowKey="_id"
          loading={isLoading}
          scroll={{ x: 700 }}
          pagination={{ pageSize: 10 }}
        />
      </div>

      <Modal
        title={editing ? "Edit Trainer" : "Add Trainer"}
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setIsModalOpen(false);
          setEditing(null);
        }}
        confirmLoading={saveMutation.isPending}
        width={680}
        centered
        okText={editing ? "Save Changes" : "Create Trainer"}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="name"
                label="Full Name"
                rules={[{ required: true, message: "Please enter name" }]}
              >
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="specialization" label="Specialization">
                <Input placeholder="e.g. Strength & Conditioning" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="experience" label="Experience">
                <Input placeholder="e.g. 8+ years" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="order" label="Display Order">
                <InputNumber min={0} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="bio" label="Bio">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="image" label="Photo">
            <ImageUrlInput placeholder="Trainer photo URL or upload" />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item name={["socialLinks", "instagram"]} label="Instagram">
                <Input placeholder="https://instagram.com/..." />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name={["socialLinks", "facebook"]} label="Facebook">
                <Input placeholder="https://facebook.com/..." />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name={["socialLinks", "twitter"]} label="Twitter / X">
                <Input placeholder="https://x.com/..." />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name={["socialLinks", "linkedin"]} label="LinkedIn">
                <Input placeholder="https://linkedin.com/..." />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="isActive" label="Visible" valuePropName="checked">
            <Switch checkedChildren="Visible" unCheckedChildren="Hidden" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
