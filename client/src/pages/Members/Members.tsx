import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Input,
  Space,
  Tag,
  Modal,
  Form,
  Select,
  DatePicker,
  Upload,
  message,
  Row,
  Col,
  Avatar,
  Descriptions,
  Popconfirm,
  Tooltip,
  Empty,
  Spin,
  Segmented,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  EyeOutlined,
  UserOutlined,
  ReloadOutlined,
  TeamOutlined,
  CalendarOutlined,
  PhoneOutlined,
  MailOutlined,
  HomeOutlined,
  ManOutlined,
  WomanOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { membersAPI, plansAPI } from "../../api/api";
import { usePermission } from "../../hooks/useAuth";
import PageHeader from "../../components/PageHeader";
import { resolveMediaUrl } from "../../utils/media";
import { Member, MembershipPlan } from "../../types";

const { Option } = Select;

const STATUS_META: Record<
  string,
  { color: string; label: string; gradient: string }
> = {
  active: {
    color: "green",
    label: "Active",
    gradient: "linear-gradient(135deg, #075fac 0%, #0ea5e9 55%, #06b6d4 100%)",
  },
  expired: {
    color: "red",
    label: "Expired",
    gradient: "linear-gradient(135deg, #be123c 0%, #f43f5e 100%)",
  },
  frozen: {
    color: "orange",
    label: "Frozen",
    gradient: "linear-gradient(135deg, #475569 0%, #64748b 100%)",
  },
};

const formatMoney = (value: number) => `Rs. ${Number(value).toLocaleString()}`;

const Members: React.FC = () => {
  const [search, setSearch] = useState<string>("");
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [isViewModalVisible, setIsViewModalVisible] = useState<boolean>(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "card">("card");
  const [form] = Form.useForm();
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const queryClient = useQueryClient();
  const canEdit = usePermission("members:edit");
  const canDelete = usePermission("members:delete");
  const canCreate = usePermission("members:create");

  const watchPlan = Form.useWatch("membershipPlan", form);
  const watchStartDate = Form.useWatch("planStartDate", form);

  const { data: membersData, isLoading: membersLoading } = useQuery({
    queryKey: ["members", { search }],
    queryFn: async () => {
      const params: Record<string, unknown> = {};
      if (search) {
        params.search = search;
      }
      const response = await membersAPI.getAll(params);
      return response.data;
    },
  });

  const { data: plansData, isLoading: plansLoading } = useQuery({
    queryKey: ["plans"],
    queryFn: async () => {
      const response = await plansAPI.getAll();
      return response.data;
    },
  });

  const { data: nextNumberData, refetch: refetchNextNumber } = useQuery({
    queryKey: ["nextMemberNumber"],
    queryFn: async () => {
      const response = await membersAPI.getNextNumber();
      return response.data;
    },
  });

  useEffect(() => {
    if (isModalVisible && !editingMember) {
      refetchNextNumber();
    }
  }, [isModalVisible, editingMember, refetchNextNumber]);

  useEffect(() => {
    if (isModalVisible && nextNumberData && !editingMember) {
      form.setFieldsValue({
        membershipNumber: nextNumberData.membershipNumber,
      });
    }
  }, [nextNumberData, isModalVisible, editingMember, form]);

  useEffect(() => {
    if (watchPlan && watchStartDate && plansData) {
      const plan = plansData.find((p: MembershipPlan) => p._id === watchPlan);
      if (plan) {
        const expiry = dayjs(watchStartDate).add(plan.durationInDays, "day");
        form.setFieldsValue({ planExpiryDate: expiry });
      }
    }
  }, [watchPlan, watchStartDate, plansData, form]);

  const createMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await membersAPI.create(formData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["nextMemberNumber"] });
      message.success("Member created successfully");
      setIsModalVisible(false);
      form.resetFields();
      setPhotoFile(null);
      setPhotoPreview("");
    },
    onError: (error: Error) => {
      message.error(error.message || "Failed to create member");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: FormData }) => {
      const response = await membersAPI.update(id, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      message.success("Member updated successfully");
      setIsModalVisible(false);
      setEditingMember(null);
      form.resetFields();
      setPhotoFile(null);
      setPhotoPreview("");
    },
    onError: (error: Error) => {
      message.error(error.message || "Failed to update member");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await membersAPI.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      message.success("Member deleted successfully");
    },
    onError: (error: Error) => {
      message.error(error.message || "Failed to delete member");
    },
  });

  const handleCreate = () => {
    setEditingMember(null);
    form.resetFields();
    form.setFieldsValue({ status: "active" });
    setPhotoFile(null);
    setPhotoPreview("");
    setIsModalVisible(true);
  };

  const handleEdit = (member: Member) => {
    setEditingMember(member);
    setPhotoFile(null);
    form.setFieldsValue({
      membershipNumber: member.membershipNumber,
      name: member.name,
      phone: member.phone,
      email: member.email,
      address: member.address,
      dob: member.dob ? dayjs(member.dob) : null,
      gender: member.gender,
      bloodGroup: member.bloodGroup,
      shift: member.shift,
      membershipPlan:
        member.membershipPlan && typeof member.membershipPlan === "object"
          ? member.membershipPlan._id
          : member.membershipPlan,
      planStartDate: member.planStartDate ? dayjs(member.planStartDate) : null,
      planExpiryDate: member.planExpiryDate
        ? dayjs(member.planExpiryDate)
        : null,
      status: member.status,
      emergencyContactName: member.emergencyContact?.name,
      emergencyContactPhone: member.emergencyContact?.phone,
    });
    setPhotoPreview(member.photo || "");
    setIsModalVisible(true);
  };

  const handleView = (member: Member) => {
    setSelectedMember(member);
    setIsViewModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    await deleteMutation.mutateAsync(id);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const formData = new FormData();

      formData.append("membershipNumber", values.membershipNumber);
      formData.append("name", values.name);
      formData.append("phone", values.phone);
      formData.append("email", values.email || "");
      formData.append("address", values.address || "");
      formData.append("dob", values.dob ? values.dob.format("YYYY-MM-DD") : "");
      formData.append("gender", values.gender || "");
      formData.append("bloodGroup", values.bloodGroup || "");
      formData.append("shift", values.shift || "");
      formData.append("membershipPlan", values.membershipPlan || "");
      formData.append(
        "planStartDate",
        values.planStartDate ? values.planStartDate.format("YYYY-MM-DD") : "",
      );
      formData.append(
        "planExpiryDate",
        values.planExpiryDate ? values.planExpiryDate.format("YYYY-MM-DD") : "",
      );
      formData.append("status", values.status || "active");
      formData.append(
        "emergencyContactName",
        values.emergencyContactName || "",
      );
      formData.append(
        "emergencyContactPhone",
        values.emergencyContactPhone || "",
      );

      if (photoFile) {
        formData.append("photo", photoFile);
      }

      if (editingMember) {
        await updateMutation.mutateAsync({
          id: editingMember._id,
          data: formData,
        });
      } else {
        await createMutation.mutateAsync(formData);
      }
    } catch (error) {
      console.error("Form validation failed:", error);
    }
  };

  const handlePhotoChange = (info: any) => {
    const file = info.file?.originFileObj || info.file;
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadButton = (
    <div style={{ color: "#64748b" }}>
      <PlusOutlined />
      <div style={{ marginTop: 8, fontSize: 12 }}>Upload Photo</div>
    </div>
  );

  const renderExpiry = (date?: string) => {
    if (!date) return <span style={{ color: "#94a3b8" }}>—</span>;
    const expiry = dayjs(date);
    const today = dayjs();
    const isExpired = expiry.isBefore(today, "day");
    const isSoon =
      !isExpired && expiry.diff(today, "day") <= 7;
    const color = isExpired ? "#e11d48" : isSoon ? "#d97706" : "#059669";
    return (
      <span style={{ color, fontWeight: 500 }}>
        {expiry.format("DD MMM YYYY")}
      </span>
    );
  };

  const memberCount = membersData?.length ?? 0;
  const activeCount =
    membersData?.filter((m: Member) => m.status === "active").length ?? 0;
  const expiringCount =
    membersData?.filter((m: Member) => {
      if (!m.planExpiryDate) return false;
      const expiry = dayjs(m.planExpiryDate);
      return (
        !expiry.isBefore(dayjs(), "day") && expiry.diff(dayjs(), "day") <= 7
      );
    }).length ?? 0;

  const tableColumns = [
    {
      title: "Member",
      key: "member",
      render: (_: unknown, record: Member) => (
        <Space size={12}>
          <Avatar
            src={resolveMediaUrl(record.photo)}
            icon={<UserOutlined />}
            size={40}
            style={{
              backgroundColor: "#e0f2fe",
              color: "#075fac",
              flexShrink: 0,
            }}
          />
          <div style={{ lineHeight: 1.35 }}>
            <div style={{ fontWeight: 600, color: "#0f172a" }}>
              {record.name}
            </div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>
              {record.membershipNumber}
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: "Contact",
      key: "contact",
      render: (_: unknown, record: Member) => (
        <div style={{ lineHeight: 1.45 }}>
          <div style={{ color: "#334155" }}>{record.phone}</div>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>
            {record.email || "No email"}
          </div>
        </div>
      ),
    },
    {
      title: "Plan",
      dataIndex: "membershipPlan",
      key: "membershipPlan",
      render: (plan: MembershipPlan | string | null) => {
        if (!plan) return <Tag>No Plan</Tag>;
        const name = typeof plan === "object" ? plan.name : plan;
        return <Tag color="blue">{name}</Tag>;
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: string) => {
        const meta = STATUS_META[status] ?? {
          color: "default",
          label: status,
        };
        return <Tag color={meta.color}>{meta.label}</Tag>;
      },
    },
    {
      title: "Expiry Date",
      dataIndex: "planExpiryDate",
      key: "planExpiryDate",
      render: (date: string) => renderExpiry(date),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: unknown, record: Member) => (
        <Space size={2}>
          <Tooltip title="View">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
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
              title="Delete this member?"
              description="This action cannot be undone."
              onConfirm={() => handleDelete(record._id)}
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

  const renderMemberCard = (member: Member) => {
    const planName =
      member.membershipPlan && typeof member.membershipPlan === "object"
        ? member.membershipPlan.name
        : member.membershipPlan || "No Plan";

    const statusMeta = STATUS_META[member.status] ?? {
      color: "default",
      label: member.status,
      gradient: STATUS_META.frozen.gradient,
    };

    return (
      <div className="member-card">
        <div className={`member-card-head ${member.status}`}>
          <Avatar
            src={resolveMediaUrl(member.photo)}
            icon={<UserOutlined />}
            size={76}
            style={{
              border: "3px solid rgba(255,255,255,0.45)",
              marginBottom: 10,
              backgroundColor: "rgba(255,255,255,0.2)",
              color: "#fff",
            }}
          />
          <h3
            style={{
              color: "#fff",
              margin: 0,
              fontSize: 16,
              fontWeight: 700,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {member.name}
          </h3>
          <p
            style={{
              color: "rgba(255,255,255,0.75)",
              margin: "4px 0 0",
              fontSize: 12,
              letterSpacing: "0.03em",
            }}
          >
            {member.membershipNumber}
          </p>
        </div>

        <div className="member-card-body">
          <div className="member-info-row">
            <PhoneOutlined />
            <span>{member.phone}</span>
          </div>
          {member.email && (
            <div className="member-info-row">
              <MailOutlined />
              <span>{member.email}</span>
            </div>
          )}
          {member.address && (
            <div className="member-info-row">
              <HomeOutlined />
              <span>{member.address}</span>
            </div>
          )}
          <div className="member-info-row">
            <CalendarOutlined />
            <span>
              Expiry:{" "}
              {member.planExpiryDate
                ? dayjs(member.planExpiryDate).format("DD MMM YYYY")
                : "—"}
            </span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              flexWrap: "wrap",
              marginTop: 4,
            }}
          >
            <Tag color="blue" style={{ margin: 0 }}>
              {planName}
            </Tag>
            <Tag color={statusMeta.color} style={{ margin: 0 }}>
              {statusMeta.label}
            </Tag>
          </div>
        </div>

        <div className="member-card-footer">
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleView(member)}
          >
            View
          </Button>
          <Space size={4}>
            {canEdit && (
              <Tooltip title="Edit">
                <Button
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(member)}
                />
              </Tooltip>
            )}
            {canDelete && (
              <Popconfirm
                title="Delete this member?"
                description="This action cannot be undone."
                onConfirm={() => handleDelete(member._id)}
                okText="Delete"
                cancelText="Cancel"
                okButtonProps={{ danger: true }}
              >
                <Tooltip title="Delete">
                  <Button size="small" danger icon={<DeleteOutlined />} />
                </Tooltip>
              </Popconfirm>
            )}
          </Space>
        </div>
      </div>
    );
  };

  return (
    <div className="page">
      <PageHeader
        title="Members"
        subtitle="Manage gym members, memberships and contact details"
        icon={<TeamOutlined />}
        actions={
          <>
            <Segmented
              value={viewMode}
              onChange={(value) => setViewMode(value as "table" | "card")}
              options={[
                {
                  value: "card",
                  icon: <AppstoreOutlined />,
                  label: "Cards",
                },
                {
                  value: "table",
                  icon: <UnorderedListOutlined />,
                  label: "Table",
                },
              ]}
            />
            <Tooltip title="Refresh">
              <Button
                icon={<ReloadOutlined />}
                onClick={() => {
                  queryClient.invalidateQueries({ queryKey: ["members"] });
                  setSearch("");
                }}
              />
            </Tooltip>
            {canCreate && (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleCreate}
              >
                Add Member
              </Button>
            )}
          </>
        }
      />

      <div className="stats-grid" style={{ marginBottom: 20 }}>
        <div className="stat-card" style={{ gap: 10 }}>
          <div className="stat-card-top">
            <span className="stat-label">Members {search ? "Found" : "Total"}</span>
            <span
              className="stat-icon"
              style={{ background: "#eff6ff", color: "#075fac" }}
            >
              <TeamOutlined />
            </span>
          </div>
          <div className="stat-value" style={{ fontSize: 22 }}>
            {memberCount}
          </div>
        </div>
        <div className="stat-card" style={{ gap: 10 }}>
          <div className="stat-card-top">
            <span className="stat-label">Active</span>
            <span
              className="stat-icon"
              style={{ background: "#ecfdf5", color: "#059669" }}
            >
              <CheckCircleOutlined />
            </span>
          </div>
          <div className="stat-value" style={{ fontSize: 22 }}>
            {activeCount}
          </div>
        </div>
        <div className="stat-card" style={{ gap: 10 }}>
          <div className="stat-card-top">
            <span className="stat-label">Expiring Soon</span>
            <span
              className="stat-icon"
              style={{ background: "#fffbeb", color: "#d97706" }}
            >
              <ClockCircleOutlined />
            </span>
          </div>
          <div className="stat-value" style={{ fontSize: 22 }}>
            {expiringCount}
          </div>
        </div>
      </div>

      <div className="toolbar">
        <Input
          placeholder="Search by name, phone, membership number..."
          prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 340, maxWidth: "100%" }}
          allowClear
        />
      </div>

      {viewMode === "table" ? (
        <div className="panel" style={{ padding: 4, overflow: "hidden" }}>
          <Table
            columns={tableColumns}
            dataSource={membersData || []}
            rowKey="_id"
            loading={membersLoading}
            scroll={{ x: 820 }}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} members`,
            }}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No members found"
                />
              ),
            }}
          />
        </div>
      ) : membersLoading ? (
        <div style={{ textAlign: "center", padding: 60 }}>
          <Spin size="large" />
        </div>
      ) : membersData && membersData.length > 0 ? (
        <Row gutter={[16, 16]}>
          {membersData.map((member: Member) => (
            <Col xs={24} sm={12} lg={8} xl={6} key={member._id}>
              {renderMemberCard(member)}
            </Col>
          ))}
        </Row>
      ) : (
        <div className="panel" style={{ padding: 48 }}>
          <Empty
            description={
              search
                ? `No members matching "${search}"`
                : "No members yet"
            }
          >
            {canCreate && !search && (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleCreate}
              >
                Add your first member
              </Button>
            )}
          </Empty>
        </div>
      )}

      <Modal
        title={editingMember ? "Edit Member" : "Add New Member"}
        open={isModalVisible}
        onOk={handleSubmit}
        okText={editingMember ? "Save Changes" : "Create Member"}
        onCancel={() => {
          setIsModalVisible(false);
          setEditingMember(null);
          form.resetFields();
          setPhotoFile(null);
          setPhotoPreview("");
        }}
        width={820}
        centered
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        styles={{
          body: {
            maxHeight: "calc(100vh - 210px)",
            overflowY: "auto",
            paddingRight: 8,
          },
        }}
      >
        <Form form={form} layout="vertical">
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "#94a3b8",
              marginBottom: 10,
            }}
          >
            Personal Details
          </div>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="membershipNumber"
                label="Membership Number"
                rules={[
                  { required: true, message: "Please enter membership number" },
                ]}
              >
                <Input disabled />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="name"
                label="Name"
                rules={[{ required: true, message: "Please enter name" }]}
              >
                <Input placeholder="Enter full name" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="phone"
                label="Phone"
                rules={[
                  { required: true, message: "Please enter phone number" },
                ]}
              >
                <Input placeholder="Enter phone number" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="email" label="Email">
                <Input placeholder="Enter email address" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="address" label="Address">
                <Input placeholder="Enter address" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={8}>
              <Form.Item name="dob" label="Date of Birth">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={12} sm={8}>
              <Form.Item name="gender" label="Gender">
                <Select placeholder="Select gender" allowClear>
                  <Option value="male">Male</Option>
                  <Option value="female">Female</Option>
                  <Option value="other">Other</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={12} sm={8}>
              <Form.Item name="bloodGroup" label="Blood Group">
                <Select placeholder="Select blood group" allowClear>
                  <Option value="A+">A+</Option>
                  <Option value="A-">A-</Option>
                  <Option value="B+">B+</Option>
                  <Option value="B-">B-</Option>
                  <Option value="AB+">AB+</Option>
                  <Option value="AB-">AB-</Option>
                  <Option value="O+">O+</Option>
                  <Option value="O-">O-</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "#94a3b8",
              margin: "8px 0 10px",
              paddingTop: 12,
              borderTop: "1px solid #eef2f7",
            }}
          >
            Membership
          </div>
          <Row gutter={16}>
            <Col xs={24} sm={8}>
              <Form.Item name="shift" label="Shift">
                <Select placeholder="Select shift" allowClear>
                  <Option value="morning">Morning</Option>
                  <Option value="afternoon">Afternoon</Option>
                  <Option value="evening">Evening</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item name="status" label="Status" initialValue="active">
                <Select>
                  <Option value="active">Active</Option>
                  <Option value="expired">Expired</Option>
                  <Option value="frozen">Frozen</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item name="membershipPlan" label="Membership Plan">
                <Select
                  placeholder="Select plan"
                  loading={plansLoading}
                  allowClear
                >
                  {plansData?.map((plan: MembershipPlan) => (
                    <Option key={plan._id} value={plan._id}>
                      {plan.name} · {plan.durationInDays} days ·{" "}
                      {formatMoney(plan.price)}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="planStartDate" label="Plan Start Date">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="planExpiryDate" label="Plan Expiry Date">
                <DatePicker style={{ width: "100%" }} disabled />
              </Form.Item>
            </Col>
          </Row>

          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "#94a3b8",
              margin: "8px 0 10px",
              paddingTop: 12,
              borderTop: "1px solid #eef2f7",
            }}
          >
            Emergency Contact
          </div>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="emergencyContactName"
                label="Emergency Contact Name"
              >
                <Input placeholder="Enter emergency contact name" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="emergencyContactPhone"
                label="Emergency Contact Phone"
              >
                <Input placeholder="Enter emergency contact phone" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item label="Photo">
                <Upload
                  listType="picture-card"
                  beforeUpload={() => false}
                  onChange={handlePhotoChange}
                  maxCount={1}
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                >
                  {photoPreview ? (
                    <img
                      src={resolveMediaUrl(photoPreview)}
                      alt="preview"
                      style={{ width: "100%", borderRadius: 6 }}
                    />
                  ) : (
                    uploadButton
                  )}
                </Upload>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      <Modal
        title="Member Details"
        open={isViewModalVisible}
        onCancel={() => {
          setIsViewModalVisible(false);
          setSelectedMember(null);
        }}
        footer={null}
        width={860}
        centered
        styles={{
          body: { maxHeight: "calc(100vh - 210px)", overflowY: "auto" },
        }}
      >
        {selectedMember && (
          <div>
            <div className="member-hero">
              <Avatar
                src={resolveMediaUrl(selectedMember.photo)}
                icon={<UserOutlined />}
                size={88}
                style={{
                  border: "3px solid rgba(255,255,255,0.45)",
                  marginBottom: 12,
                  backgroundColor: "rgba(255,255,255,0.2)",
                  color: "#fff",
                }}
              />
              <h2
                style={{
                  color: "#fff",
                  margin: 0,
                  fontSize: 21,
                  fontWeight: 700,
                }}
              >
                {selectedMember.name}
              </h2>
              <p
                style={{
                  color: "rgba(255,255,255,0.78)",
                  margin: "5px 0 0",
                  fontSize: 13,
                }}
              >
                {selectedMember.membershipNumber}
              </p>
              <div style={{ marginTop: 10 }}>
                <Tag
                  color={
                    selectedMember.status === "active"
                      ? "green"
                      : selectedMember.status === "expired"
                        ? "red"
                        : "orange"
                  }
                  style={{ margin: 0 }}
                >
                  {selectedMember.status.toUpperCase()}
                </Tag>
              </div>
            </div>
            <Descriptions
              bordered
              column={{ xs: 1, sm: 2 }}
              size="middle"
              styles={{ label: { width: 160, color: "#64748b" } }}
            >
              <Descriptions.Item label="Phone">
                <PhoneOutlined style={{ color: "#075fac" }} />{" "}
                {selectedMember.phone}
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                <MailOutlined style={{ color: "#075fac" }} />{" "}
                {selectedMember.email || "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Address" span={2}>
                <HomeOutlined style={{ color: "#075fac" }} />{" "}
                {selectedMember.address || "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Date of Birth">
                <CalendarOutlined style={{ color: "#075fac" }} />{" "}
                {selectedMember.dob
                  ? dayjs(selectedMember.dob).format("DD MMM YYYY")
                  : "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Gender">
                {selectedMember.gender === "male" ? (
                  <>
                    <ManOutlined /> Male
                  </>
                ) : selectedMember.gender === "female" ? (
                  <>
                    <WomanOutlined /> Female
                  </>
                ) : (
                  selectedMember.gender || "—"
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Blood Group">
                {selectedMember.bloodGroup || "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Shift">
                {selectedMember.shift
                  ? selectedMember.shift.charAt(0).toUpperCase() +
                    selectedMember.shift.slice(1)
                  : "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Membership Plan">
                {selectedMember.membershipPlan &&
                typeof selectedMember.membershipPlan === "object"
                  ? selectedMember.membershipPlan.name
                  : selectedMember.membershipPlan || "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Plan Price">
                {selectedMember.membershipPlan &&
                typeof selectedMember.membershipPlan === "object"
                  ? formatMoney(selectedMember.membershipPlan.price)
                  : "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Plan Start Date">
                {selectedMember.planStartDate
                  ? dayjs(selectedMember.planStartDate).format("DD MMM YYYY")
                  : "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Plan Expiry Date">
                {renderExpiry(selectedMember.planExpiryDate)}
              </Descriptions.Item>
              <Descriptions.Item label="Emergency Contact">
                {selectedMember.emergencyContact?.name || "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Emergency Phone">
                {selectedMember.emergencyContact?.phone || "—"}
              </Descriptions.Item>
              <Descriptions.Item label="Created At" span={2}>
                {dayjs(selectedMember.createdAt).format("DD MMM YYYY HH:mm")}
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Members;
