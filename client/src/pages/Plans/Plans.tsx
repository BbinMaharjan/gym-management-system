import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Switch,
  message,
  Popconfirm,
  Tag,
  Empty,
  Spin,
  Tooltip,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CreditCardOutlined,
  CalendarOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { plansAPI } from "../../api/api";
import { usePermission } from "../../hooks/useAuth";
import PageHeader from "../../components/PageHeader";
import type { MembershipPlan } from "../../types";

export default function Plans() {
  const queryClient = useQueryClient();
  const canManage = usePermission("members:manage");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const [form] = Form.useForm();

  const { data: plans = [], isLoading } = useQuery({
    queryKey: ["plans"],
    queryFn: async () => {
      const res = await plansAPI.getAll();
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: Partial<MembershipPlan>) => plansAPI.create(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plans"] });
      message.success("Plan created successfully");
      setIsModalOpen(false);
      form.resetFields();
    },
    onError: () => {
      message.error("Failed to create plan");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Partial<MembershipPlan>;
    }) => plansAPI.update(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plans"] });
      message.success("Plan updated successfully");
      setIsModalOpen(false);
      setEditingPlan(null);
      form.resetFields();
    },
    onError: () => {
      message.error("Failed to update plan");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => plansAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["plans"] });
      message.success("Plan deleted successfully");
    },
    onError: () => {
      message.error("Failed to delete plan");
    },
  });

  const handleAdd = () => {
    setEditingPlan(null);
    form.resetFields();
    form.setFieldsValue({
      isActive: true,
      durationInDays: 30,
      isFeatured: false,
      features: [],
    });
    setIsModalOpen(true);
  };

  const handleEdit = (record: MembershipPlan) => {
    setEditingPlan(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setEditingPlan(null);
    form.resetFields();
  };

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      const payload = {
        ...values,
        features: (values.features || [])
          .map((f: string) => f.trim())
          .filter(Boolean),
      };
      if (editingPlan) {
        updateMutation.mutate({ id: editingPlan._id, values: payload });
      } else {
        createMutation.mutate(payload);
      }
    });
  };

  return (
    <div className="page">
      <PageHeader
        title="Membership Plans"
        subtitle="Create and manage the plans offered to your members"
        icon={<CreditCardOutlined />}
        actions={
          <>
            <Tooltip title="Refresh">
              <Button
                icon={<ReloadOutlined />}
                onClick={() =>
                  queryClient.invalidateQueries({ queryKey: ["plans"] })
                }
              />
            </Tooltip>
            {canManage && (
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                Add Plan
              </Button>
            )}
          </>
        }
      />

      {isLoading ? (
        <div style={{ textAlign: "center", padding: 60 }}>
          <Spin size="large" />
        </div>
      ) : plans.length === 0 ? (
        <div className="panel" style={{ padding: 48 }}>
          <Empty description="No membership plans yet">
            {canManage && (
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                Create your first plan
              </Button>
            )}
          </Empty>
        </div>
      ) : (
        <div className="plans-grid">
          {plans.map((plan: MembershipPlan) => (
            <div
              key={plan._id}
              className={`plan-card${plan.isActive ? "" : " inactive"}`}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: "#0f172a",
                      marginBottom: 8,
                    }}
                  >
                    {plan.name}
                  </div>
                  <span className="plan-duration">
                    <CalendarOutlined />
                    {plan.durationInDays} days
                  </span>
                </div>
                <Space size={4} wrap style={{ justifyContent: "flex-end" }}>
                  {plan.isFeatured && <Tag color="gold">Featured</Tag>}
                  <Tag color={plan.isActive ? "green" : "default"}>
                    {plan.isActive ? "Active" : "Inactive"}
                  </Tag>
                </Space>
              </div>

              <div className="plan-price">
                Rs. {plan.price.toLocaleString()}
                <span>/ plan</span>
              </div>

              <p className="plan-desc">{plan.description || "No description"}</p>

              {plan.features && plan.features.length > 0 && (
                <ul
                  style={{
                    margin: "0 0 14px",
                    paddingLeft: 18,
                    color: "#475569",
                    fontSize: 12.5,
                    lineHeight: 1.9,
                  }}
                >
                  {plan.features.map((feature, i) => (
                    <li key={i}>{feature}</li>
                  ))}
                </ul>
              )}

              {canManage && (
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    paddingTop: 14,
                    borderTop: "1px solid #eef2f7",
                  }}
                >
                  <Button
                    block
                    icon={<EditOutlined />}
                    onClick={() => handleEdit(plan)}
                  >
                    Edit
                  </Button>
                  <Popconfirm
                    title="Delete this plan?"
                    description="This action cannot be undone."
                    onConfirm={() => deleteMutation.mutate(plan._id)}
                    okText="Delete"
                    cancelText="Cancel"
                    okButtonProps={{ danger: true }}
                  >
                    <Button danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        title={editingPlan ? "Edit Plan" : "Add Plan"}
        open={isModalOpen}
        onOk={handleSubmit}
        okText={editingPlan ? "Save Changes" : "Create Plan"}
        onCancel={handleCancel}
        centered
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        styles={{
          body: { maxHeight: "calc(100vh - 200px)", overflowY: "auto" },
        }}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="Plan Name"
            rules={[{ required: true, message: "Please enter plan name" }]}
          >
            <Input placeholder="e.g. Monthly Gold" />
          </Form.Item>
          <Space size={16} style={{ width: "100%" }} align="start">
            <Form.Item
              name="durationInDays"
              label="Duration (Days)"
              rules={[{ required: true, message: "Please enter duration" }]}
              style={{ flex: 1 }}
            >
              <InputNumber min={1} style={{ width: "100%" }} />
            </Form.Item>
            <Form.Item
              name="price"
              label="Price"
              rules={[{ required: true, message: "Please enter price" }]}
              style={{ flex: 1 }}
            >
              <InputNumber
                min={0}
                prefix="Rs"
                style={{ width: "100%" }}
              />
            </Form.Item>
          </Space>
          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: "Please enter description" }]}
          >
            <Input.TextArea
              rows={3}
              placeholder="What's included in this plan?"
            />
          </Form.Item>
          <Form.Item
            name="features"
            label="Features / Benefits"
            extra="Shown as a bullet list on the website membership plans."
            getValueProps={(value: string[] | undefined) => ({
              value: (value || []).join("\n"),
            })}
            getValueFromEvent={(e: { target: { value: string } }) =>
              e.target.value.split("\n")
            }
          >
            <Input.TextArea
              rows={4}
              placeholder={"One feature per line\ne.g. Full gym access\nLocker room access"}
            />
          </Form.Item>
          <Space size={24} align="start">
            <Form.Item
              name="isFeatured"
              label="Featured on Website"
              valuePropName="checked"
            >
              <Switch checkedChildren="Yes" unCheckedChildren="No" />
            </Form.Item>
            <Form.Item name="isActive" label="Active" valuePropName="checked">
              <Switch checkedChildren="Active" unCheckedChildren="Inactive" />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}
