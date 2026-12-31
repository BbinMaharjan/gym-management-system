import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Table,
  Button,
  Input,
  Tag,
  Space,
  Modal,
  Form,
  Select,
  InputNumber,
  DatePicker,
  Popconfirm,
  message,
  Avatar,
  Tooltip,
  Empty,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  MoneyCollectOutlined,
  UserOutlined,
  WalletOutlined,
  TransactionOutlined,
  RiseOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import type { Dayjs } from "dayjs";
import { dashboardAPI, membersAPI, plansAPI } from "../../api/api";
import type { Payment } from "../../types";
import { usePermission } from "../../hooks/useAuth";
import PageHeader from "../../components/PageHeader";
import { resolveMediaUrl } from "../../utils/media";

const { RangePicker } = DatePicker;

const methodColors: Record<string, string> = {
  cash: "green",
  card: "blue",
  bank_transfer: "orange",
  other: "default",
};

const methodLabels: Record<string, string> = {
  cash: "Cash",
  card: "Card",
  bank_transfer: "Bank Transfer",
  other: "Other",
};

export default function Payments() {
  const [searchText, setSearchText] = useState("");
  const [dateRange, setDateRange] = useState<
    [Dayjs | null, Dayjs | null] | null
  >(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();
  const canManage = usePermission("payments:manage");

  const from = dateRange?.[0]?.format("YYYY-MM-DD") ?? undefined;
  const to = dateRange?.[1]?.format("YYYY-MM-DD") ?? undefined;

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ["payments", { from, to }],
    queryFn: async () => {
      const params: Record<string, unknown> = {};
      if (from) params.from = from;
      if (to) params.to = to;
      const res = await dashboardAPI.getPayments(params);
      return res.data;
    },
  });

  const { data: members = [] } = useQuery({
    queryKey: ["members-list"],
    queryFn: async () => {
      const res = await membersAPI.getAll();
      return res.data;
    },
  });

  const { data: plans = [] } = useQuery({
    queryKey: ["plans"],
    queryFn: async () => {
      const res = await plansAPI.getAll();
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const memberId = data.memberId as string;
      const { memberId: _, ...rest } = data;
      const res = await membersAPI.createPayment(memberId, rest);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      message.success("Payment created successfully");
      setIsModalOpen(false);
      form.resetFields();
    },
    onError: () => {
      message.error("Failed to create payment");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: Partial<Payment>;
    }) => {
      const res = await dashboardAPI.updatePayment(id, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      message.success("Payment updated successfully");
      setIsModalOpen(false);
      setEditingPayment(null);
      form.resetFields();
    },
    onError: () => {
      message.error("Failed to update payment");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await dashboardAPI.deletePayment(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      message.success("Payment deleted successfully");
    },
    onError: () => {
      message.error("Failed to delete payment");
    },
  });

  const filteredPayments = useMemo(() => {
    if (!searchText) return payments;
    const term = searchText.toLowerCase();
    return payments.filter(
      (p) =>
        p.member?.name?.toLowerCase().includes(term) ||
        p.member?.phone?.includes(term) ||
        p.plan?.name?.toLowerCase().includes(term) ||
        p.notes?.toLowerCase().includes(term),
    );
  }, [payments, searchText]);

  const stats = useMemo(() => {
    const total = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const count = payments.length;
    return {
      total,
      count,
      average: count ? Math.round(total / count) : 0,
    };
  }, [payments]);

  const openAddModal = () => {
    setEditingPayment(null);
    form.resetFields();
    form.setFieldsValue({ method: "cash", paidOn: dayjs() });
    setIsModalOpen(true);
  };

  const openEditModal = (payment: Payment) => {
    setEditingPayment(payment);
    form.setFieldsValue({
      memberId: payment.member?._id,
      amount: payment.amount,
      method: payment.method,
      planId: payment.plan?._id,
      paidOn: dayjs(payment.paidOn),
      notes: payment.notes,
    });
    setIsModalOpen(true);
  };

  const handleModalOk = () => {
    form.validateFields().then((values) => {
      const payload: Record<string, unknown> = {
        ...values,
        paidOn: values.paidOn?.toISOString(),
      };

      if (editingPayment) {
        updateMutation.mutate({
          id: editingPayment._id,
          data: payload as Partial<Payment>,
        });
      } else {
        createMutation.mutate(payload);
      }
    });
  };

  const columns = [
    {
      title: "Member",
      key: "member",
      render: (_: unknown, record: Payment) => (
        <Space size={10}>
          <Avatar
            src={resolveMediaUrl(record.member?.photo)}
            icon={<UserOutlined />}
            size={36}
            style={{ backgroundColor: "#e0f2fe", color: "#075fac" }}
          />
          <div style={{ lineHeight: 1.35 }}>
            <div style={{ fontWeight: 600, color: "#0f172a" }}>
              {record.member?.name ?? "N/A"}
            </div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>
              {record.member?.phone ?? "—"}
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: "Amount",
      key: "amount",
      render: (_: unknown, record: Payment) => (
        <span className="money">Rs. {record.amount.toLocaleString()}</span>
      ),
    },
    {
      title: "Method",
      key: "method",
      render: (_: unknown, record: Payment) => (
        <Tag color={methodColors[record.method] ?? "default"}>
          {methodLabels[record.method] ?? record.method}
        </Tag>
      ),
    },
    {
      title: "Plan",
      key: "plan",
      render: (_: unknown, record: Payment) =>
        record.plan?.name ? (
          <Tag color="blue">{record.plan.name}</Tag>
        ) : (
          <span style={{ color: "#94a3b8" }}>—</span>
        ),
    },
    {
      title: "Paid On",
      key: "paidOn",
      render: (_: unknown, record: Payment) => (
        <span style={{ color: "#475569" }}>
          {dayjs(record.paidOn).format("DD MMM YYYY")}
        </span>
      ),
    },
    ...(canManage
      ? [
          {
            title: "Actions",
            key: "actions",
            render: (_: unknown, record: Payment) => (
              <Space size={2}>
                <Tooltip title="Edit">
                  <Button
                    type="text"
                    icon={<EditOutlined />}
                    onClick={() => openEditModal(record)}
                  />
                </Tooltip>
                <Popconfirm
                  title="Delete this payment?"
                  description="This action cannot be undone."
                  onConfirm={() => deleteMutation.mutate(record._id)}
                  okText="Delete"
                  cancelText="Cancel"
                  okButtonProps={{ danger: true }}
                >
                  <Tooltip title="Delete">
                    <Button type="text" danger icon={<DeleteOutlined />} />
                  </Tooltip>
                </Popconfirm>
              </Space>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="page">
      <PageHeader
        title="Payments"
        subtitle="Track membership payments and revenue"
        icon={<MoneyCollectOutlined />}
        actions={
          canManage ? (
            <Button type="primary" icon={<PlusOutlined />} onClick={openAddModal}>
              Add Payment
            </Button>
          ) : undefined
        }
      />

      <div className="stats-grid">
        <div className="stat-card" style={{ gap: 10 }}>
          <div className="stat-card-top">
            <span className="stat-label">Total Collected</span>
            <span
              className="stat-icon"
              style={{ background: "#ecfdf5", color: "#059669" }}
            >
              <WalletOutlined />
            </span>
          </div>
          <div className="stat-value" style={{ fontSize: 22 }}>
            Rs. {stats.total.toLocaleString()}
          </div>
        </div>
        <div className="stat-card" style={{ gap: 10 }}>
          <div className="stat-card-top">
            <span className="stat-label">Transactions</span>
            <span
              className="stat-icon"
              style={{ background: "#eff6ff", color: "#075fac" }}
            >
              <TransactionOutlined />
            </span>
          </div>
          <div className="stat-value" style={{ fontSize: 22 }}>
            {stats.count}
          </div>
        </div>
        <div className="stat-card" style={{ gap: 10 }}>
          <div className="stat-card-top">
            <span className="stat-label">Average Payment</span>
            <span
              className="stat-icon"
              style={{ background: "#f5f3ff", color: "#7c3aed" }}
            >
              <RiseOutlined />
            </span>
          </div>
          <div className="stat-value" style={{ fontSize: 22 }}>
            Rs. {stats.average.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="panel" style={{ overflow: "hidden" }}>
        <div className="toolbar" style={{ padding: "16px 20px", marginBottom: 0 }}>
          <Input
            placeholder="Search by member, phone, plan or notes..."
            prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 340, maxWidth: "100%" }}
            allowClear
          />
          <RangePicker
            value={dateRange}
            onChange={(dates) =>
              setDateRange(dates as [Dayjs | null, Dayjs | null] | null)
            }
          />
        </div>

        <Table
          dataSource={filteredPayments}
          columns={columns}
          rowKey="_id"
          loading={isLoading}
          scroll={{ x: 760 }}
          pagination={{ pageSize: 10 }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No payments found"
              />
            ),
          }}
        />
      </div>

      <Modal
        title={editingPayment ? "Edit Payment" : "Add Payment"}
        open={isModalOpen}
        onOk={handleModalOk}
        okText={editingPayment ? "Save Changes" : "Add Payment"}
        onCancel={() => {
          setIsModalOpen(false);
          setEditingPayment(null);
          form.resetFields();
        }}
        centered
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        styles={{
          body: { maxHeight: "calc(100vh - 200px)", overflowY: "auto" },
        }}
      >
        <Form form={form} layout="vertical">
          {!editingPayment && (
            <Form.Item
              name="memberId"
              label="Member"
              rules={[{ required: true, message: "Please select a member" }]}
            >
              <Select
                placeholder="Select member"
                showSearch
                optionFilterProp="label"
                options={members.map((m) => ({
                  value: m._id,
                  label: `${m.name} (${m.phone})`,
                }))}
              />
            </Form.Item>
          )}

          <Form.Item
            name="amount"
            label="Amount"
            rules={[{ required: true, message: "Please enter amount" }]}
          >
            <InputNumber
              min={0}
              className="w-full"
              prefix="Rs"
              style={{ width: "100%" }}
            />
          </Form.Item>

          <Form.Item
            name="method"
            label="Payment Method"
            rules={[
              { required: true, message: "Please select payment method" },
            ]}
          >
            <Select
              placeholder="Select method"
              options={[
                { value: "cash", label: "Cash" },
                { value: "card", label: "Card" },
                { value: "bank_transfer", label: "Bank Transfer" },
                { value: "other", label: "Other" },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="planId"
            label="Plan"
            rules={[{ required: true, message: "Please select a plan" }]}
          >
            <Select
              placeholder="Select plan"
              showSearch
              optionFilterProp="label"
              options={plans.map((p) => ({
                value: p._id,
                label: `${p.name} — Rs. ${p.price.toLocaleString()}`,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="paidOn"
            label="Paid On"
            rules={[{ required: true, message: "Please select date" }]}
          >
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={3} placeholder="Optional notes..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
