import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Table,
  Button,
  Input,
  Space,
  Tag,
  Modal,
  Form,
  InputNumber,
  Select,
  DatePicker,
  message,
  Popconfirm,
  Row,
  Col,
  Empty,
  Tooltip,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ToolOutlined,
  SearchOutlined,
  SettingOutlined,
  CalendarOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { equipmentAPI } from "../../api/api";
import { usePermission } from "../../hooks/useAuth";
import PageHeader from "../../components/PageHeader";
import type { Equipment } from "../../types";

const statusColors: Record<Equipment["status"], string> = {
  available: "green",
  "in-use": "blue",
  maintenance: "orange",
  retired: "red",
};

const statusLabels: Record<Equipment["status"], string> = {
  available: "Available",
  "in-use": "In Use",
  maintenance: "Maintenance",
  retired: "Retired",
};

export default function EquipmentPage() {
  const queryClient = useQueryClient();
  const canCreate = usePermission("equipment:create");
  const canEdit = usePermission("equipment:edit");
  const canDelete = usePermission("equipment:delete");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | undefined>(
    undefined,
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(
    null,
  );
  const [maintenanceEquipmentId, setMaintenanceEquipmentId] = useState<
    string | null
  >(null);
  const [form] = Form.useForm();
  const [maintenanceForm] = Form.useForm();

  const { data: equipment = [], isLoading } = useQuery({
    queryKey: ["equipment", { search, status: statusFilter }],
    queryFn: async () => {
      const params: Record<string, unknown> = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const res = await equipmentAPI.getAll(
        Object.keys(params).length ? params : undefined,
      );
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: Partial<Equipment>) => equipmentAPI.create(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
      message.success("Equipment added successfully");
      setIsModalOpen(false);
      form.resetFields();
    },
    onError: () => {
      message.error("Failed to add equipment");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Partial<Equipment>;
    }) => equipmentAPI.update(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
      message.success("Equipment updated successfully");
      setIsModalOpen(false);
      setEditingEquipment(null);
      form.resetFields();
    },
    onError: () => {
      message.error("Failed to update equipment");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => equipmentAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
      message.success("Equipment deleted successfully");
    },
    onError: () => {
      message.error("Failed to delete equipment");
    },
  });

  const maintenanceMutation = useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Record<string, unknown>;
    }) => equipmentAPI.createMaintenanceLog(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
      message.success("Maintenance log added");
      setIsMaintenanceModalOpen(false);
      setMaintenanceEquipmentId(null);
      maintenanceForm.resetFields();
    },
    onError: () => {
      message.error("Failed to add maintenance log");
    },
  });

  const handleAdd = () => {
    setEditingEquipment(null);
    form.resetFields();
    form.setFieldsValue({ status: "available" });
    setIsModalOpen(true);
  };

  const handleEdit = (record: Equipment) => {
    setEditingEquipment(record);
    form.setFieldsValue({
      ...record,
      purchaseDate: record.purchaseDate ? dayjs(record.purchaseDate) : null,
      nextServiceDue: record.nextServiceDue
        ? dayjs(record.nextServiceDue)
        : null,
    });
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setEditingEquipment(null);
    form.resetFields();
  };

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      const payload = {
        ...values,
        purchaseDate: values.purchaseDate?.toISOString(),
        nextServiceDue: values.nextServiceDue?.toISOString(),
      };
      if (editingEquipment) {
        updateMutation.mutate({ id: editingEquipment._id, values: payload });
      } else {
        createMutation.mutate(payload);
      }
    });
  };

  const handleMaintenance = (id: string) => {
    setMaintenanceEquipmentId(id);
    maintenanceForm.resetFields();
    maintenanceForm.setFieldsValue({ date: dayjs() });
    setIsMaintenanceModalOpen(true);
  };

  const handleMaintenanceSubmit = () => {
    maintenanceForm.validateFields().then((values) => {
      if (maintenanceEquipmentId) {
        maintenanceMutation.mutate({ id: maintenanceEquipmentId, values });
      }
    });
  };

  const stats = {
    available: equipment.filter((e: Equipment) => e.status === "available")
      .length,
    inUse: equipment.filter((e: Equipment) => e.status === "in-use").length,
    maintenance: equipment.filter(
      (e: Equipment) => e.status === "maintenance",
    ).length,
    value: equipment.reduce((sum: number, e: Equipment) => sum + (e.cost || 0), 0),
  };

  const columns = [
    {
      title: "Equipment",
      key: "name",
      render: (_: unknown, record: Equipment) => (
        <Space size={12}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: "#eff6ff",
              color: "#075fac",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 17,
              flexShrink: 0,
            }}
          >
            <ToolOutlined />
          </div>
          <div style={{ lineHeight: 1.35 }}>
            <div style={{ fontWeight: 600, color: "#0f172a" }}>
              {record.name}
            </div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>
              {record.category}
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: "Brand",
      dataIndex: "brand",
      key: "brand",
      render: (val: string) => <span style={{ color: "#475569" }}>{val}</span>,
    },
    {
      title: "Cost",
      dataIndex: "cost",
      key: "cost",
      render: (val: number) => (
        <span className="money">Rs. {val.toLocaleString()}</span>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (val: Equipment["status"]) => (
        <Tag color={statusColors[val]}>
          {statusLabels[val] ?? val}
        </Tag>
      ),
    },
    {
      title: "Purchase Date",
      dataIndex: "purchaseDate",
      key: "purchaseDate",
      render: (val: string) =>
        val ? (
          <span style={{ color: "#475569" }}>{dayjs(val).format("DD MMM YYYY")}</span>
        ) : (
          <span style={{ color: "#94a3b8" }}>—</span>
        ),
    },
    {
      title: "Next Service",
      dataIndex: "nextServiceDue",
      key: "nextServiceDue",
      render: (val: string) => {
        if (!val) return <span style={{ color: "#94a3b8" }}>—</span>;
        const due = dayjs(val);
        const overdue = due.isBefore(dayjs(), "day");
        const soon = !overdue && due.diff(dayjs(), "day") <= 14;
        return (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: overdue ? "#e11d48" : soon ? "#d97706" : "#059669",
              fontWeight: 500,
            }}
          >
            <CalendarOutlined />
            {due.format("DD MMM YYYY")}
          </span>
        );
      },
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: unknown, record: Equipment) => (
        <Space size={2}>
          <Tooltip title="Add maintenance log">
            <Button
              type="text"
              icon={<SettingOutlined />}
              onClick={() => handleMaintenance(record._id)}
            />
          </Tooltip>
          {canEdit && (
            <Tooltip title="Edit">
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => handleEdit(record)}
              />
            </Tooltip>
          )}
          {canDelete && (
            <Popconfirm
              title="Delete this equipment?"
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
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="page">
      <PageHeader
        title="Equipment"
        subtitle="Track gym equipment, service schedules and maintenance"
        icon={<ToolOutlined />}
        actions={
          <>
            <Tooltip title="Refresh">
              <Button
                icon={<ReloadOutlined />}
                onClick={() =>
                  queryClient.invalidateQueries({ queryKey: ["equipment"] })
                }
              />
            </Tooltip>
            {canCreate && (
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
                Add Equipment
              </Button>
            )}
          </>
        }
      />

      <div className="stats-grid">
        <div className="stat-card" style={{ gap: 10 }}>
          <div className="stat-card-top">
            <span className="stat-label">Available</span>
            <span
              className="stat-icon"
              style={{ background: "#ecfdf5", color: "#059669" }}
            >
              <CheckCircleOutlined />
            </span>
          </div>
          <div className="stat-value" style={{ fontSize: 22 }}>
            {stats.available}
          </div>
        </div>
        <div className="stat-card" style={{ gap: 10 }}>
          <div className="stat-card-top">
            <span className="stat-label">In Use</span>
            <span
              className="stat-icon"
              style={{ background: "#eff6ff", color: "#075fac" }}
            >
              <ToolOutlined />
            </span>
          </div>
          <div className="stat-value" style={{ fontSize: 22 }}>
            {stats.inUse}
          </div>
        </div>
        <div className="stat-card" style={{ gap: 10 }}>
          <div className="stat-card-top">
            <span className="stat-label">Maintenance</span>
            <span
              className="stat-icon"
              style={{ background: "#fffbeb", color: "#d97706" }}
            >
              <SettingOutlined />
            </span>
          </div>
          <div className="stat-value" style={{ fontSize: 22 }}>
            {stats.maintenance}
          </div>
        </div>
        <div className="stat-card" style={{ gap: 10 }}>
          <div className="stat-card-top">
            <span className="stat-label">Total Value</span>
            <span
              className="stat-icon"
              style={{ background: "#f5f3ff", color: "#7c3aed" }}
            >
              <WalletOutlined />
            </span>
          </div>
          <div className="stat-value" style={{ fontSize: 22 }}>
            Rs. {stats.value.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="panel" style={{ overflow: "hidden" }}>
        <div className="toolbar" style={{ padding: "16px 20px", marginBottom: 0 }}>
          <Input
            placeholder="Search equipment..."
            prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 280, maxWidth: "100%" }}
            allowClear
          />
          <Select
            placeholder="Filter by status"
            allowClear
            style={{ width: 180 }}
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            options={Object.keys(statusColors).map((s) => ({
              value: s,
              label: statusLabels[s as Equipment["status"]],
            }))}
          />
        </div>

        <Table
          columns={columns}
          dataSource={equipment}
          rowKey="_id"
          loading={isLoading}
          scroll={{ x: 960 }}
          pagination={{ pageSize: 10 }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No equipment found"
              />
            ),
          }}
        />
      </div>

      <Modal
        title={editingEquipment ? "Edit Equipment" : "Add Equipment"}
        open={isModalOpen}
        onOk={handleSubmit}
        okText={editingEquipment ? "Save Changes" : "Add Equipment"}
        onCancel={handleCancel}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        width={620}
        centered
        styles={{
          body: { maxHeight: "calc(100vh - 200px)", overflowY: "auto" },
        }}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="name"
                label="Name"
                rules={[{ required: true, message: "Please enter name" }]}
              >
                <Input placeholder="e.g. Treadmill Pro 5000" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="category"
                label="Category"
                rules={[{ required: true, message: "Please enter category" }]}
              >
                <Input placeholder="e.g. Cardio" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="brand"
                label="Brand"
                rules={[{ required: true, message: "Please enter brand" }]}
              >
                <Input placeholder="e.g. Life Fitness" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="cost"
                label="Cost"
                rules={[{ required: true, message: "Please enter cost" }]}
              >
                <InputNumber
                  min={0}
                  prefix="Rs"
                  style={{ width: "100%" }}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="status"
                label="Status"
                rules={[{ required: true, message: "Please select status" }]}
              >
                <Select
                  options={Object.keys(statusColors).map((s) => ({
                    value: s,
                    label: statusLabels[s as Equipment["status"]],
                  }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="purchaseDate" label="Purchase Date">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="nextServiceDue" label="Next Service Due">
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={3} placeholder="Optional notes..." />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Add Maintenance Log"
        open={isMaintenanceModalOpen}
        onOk={handleMaintenanceSubmit}
        okText="Add Log"
        onCancel={() => {
          setIsMaintenanceModalOpen(false);
          setMaintenanceEquipmentId(null);
          maintenanceForm.resetFields();
        }}
        confirmLoading={maintenanceMutation.isPending}
        centered
        styles={{
          body: { maxHeight: "calc(100vh - 200px)", overflowY: "auto" },
        }}
      >
        <Form form={maintenanceForm} layout="vertical">
          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: "Please enter description" }]}
          >
            <Input.TextArea
              rows={3}
              placeholder="Describe the maintenance work..."
            />
          </Form.Item>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="cost"
                label="Cost"
                rules={[{ required: true, message: "Please enter cost" }]}
              >
                <InputNumber
                  min={0}
                  prefix="Rs"
                  style={{ width: "100%" }}
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="date"
                label="Date"
                rules={[{ required: true, message: "Please select date" }]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item
            name="performedBy"
            label="Performed By"
            rules={[{ required: true, message: "Please enter performer name" }]}
          >
            <Input placeholder="Technician or company name" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
