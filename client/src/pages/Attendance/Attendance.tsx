import { useState, useMemo, useEffect } from "react";
import {
  Table,
  Select,
  Button,
  DatePicker,
  Input,
  Tag,
  Avatar,
  Space,
  Popconfirm,
  message,
  Empty,
  Spin,
  Tooltip,
} from "antd";
import {
  UserOutlined,
  SearchOutlined,
  DeleteOutlined,
  LogoutOutlined,
  LoginOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { dashboardAPI, membersAPI } from "../../api/api";
import type { AttendanceRecord } from "../../types";
import { usePermission } from "../../hooks/useAuth";
import { resolveMediaUrl } from "../../utils/media";
import PageHeader from "../../components/PageHeader";

const shiftColor = (shift?: string) =>
  shift === "morning" ? "orange" : shift === "evening" ? "blue" : "green";

export default function Attendance() {
  const queryClient = useQueryClient();
  const canManage = usePermission("attendance:manage");
  const [searchText, setSearchText] = useState("");
  const [historyDate, setHistoryDate] = useState<dayjs.Dayjs | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [now, setNow] = useState(() => dayjs());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(dayjs()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const { data: todayData, isLoading: todayLoading } = useQuery({
    queryKey: ["attendance", "today"],
    queryFn: async () => {
      const res = await dashboardAPI.getTodayCheckedIn();
      return res.data;
    },
  });

  const historyParams = useMemo(() => {
    const params: Record<string, unknown> = {};
    if (historyDate) {
      params.date = historyDate.format("YYYY-MM-DD");
    }
    if (searchText) {
      params.search = searchText;
    }
    return params;
  }, [historyDate, searchText]);

  const { data: historyData, isLoading: historyLoading } = useQuery({
    queryKey: [
      "attendance",
      "history",
      historyDate?.format("YYYY-MM-DD") ?? "",
      searchText,
    ],
    queryFn: async () => {
      const res = await dashboardAPI.getAttendance(
        Object.keys(historyParams).length > 0 ? historyParams : undefined,
      );
      return res.data;
    },
  });

  const { data: membersData, isLoading: membersLoading } = useQuery({
    queryKey: ["members-list"],
    queryFn: async () => {
      const res = await membersAPI.getAll();
      return res.data;
    },
  });

  const checkInMutation = useMutation({
    mutationFn: async (memberId: string) => {
      await membersAPI.checkIn(memberId);
    },
    onSuccess: () => {
      message.success("Member checked in successfully");
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
      setSelectedMemberId(null);
    },
    onError: () => {
      message.error("Failed to check in member");
    },
  });

  const checkOutMutation = useMutation({
    mutationFn: async (memberId: string) => {
      await membersAPI.checkOut(memberId);
    },
    onSuccess: () => {
      message.success("Member checked out successfully");
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
    },
    onError: () => {
      message.error("Failed to check out member");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await dashboardAPI.deleteAttendance(id);
    },
    onSuccess: () => {
      message.success("Attendance record deleted");
      queryClient.invalidateQueries({ queryKey: ["attendance"] });
    },
    onError: () => {
      message.error("Failed to delete attendance record");
    },
  });

  const todayRecords = useMemo(() => todayData ?? [], [todayData]);
  const historyRecords = historyData ?? [];
  const allMembers = useMemo(() => membersData ?? [], [membersData]);

  const checkedInMemberIds = useMemo(
    () => new Set(todayRecords.map((r) => r.member?._id).filter(Boolean)),
    [todayRecords],
  );

  const availableForCheckIn = useMemo(
    () => allMembers.filter((m) => !checkedInMemberIds.has(m._id)),
    [allMembers, checkedInMemberIds],
  );

  const formatDuration = (checkIn: string, checkOut: string | null) => {
    const start = dayjs(checkIn);
    const end = checkOut ? dayjs(checkOut) : now;
    const diffMinutes = Math.max(0, end.diff(start, "minute"));
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    return `${hours}h ${minutes}m`;
  };

  const historyColumns = [
    {
      title: "Member",
      key: "member",
      render: (_: unknown, record: AttendanceRecord) => (
        <Space size={10}>
          <Avatar
            src={resolveMediaUrl(record.member?.photo)}
            icon={!record.member?.photo ? <UserOutlined /> : undefined}
            size={36}
            style={{ backgroundColor: "#e0f2fe", color: "#075fac" }}
          />
          <div style={{ lineHeight: 1.35 }}>
            <div style={{ fontWeight: 600, color: "#0f172a" }}>
              {record.member?.name ?? "Unknown"}
            </div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>
              {record.member?.phone ?? "—"}
            </div>
          </div>
        </Space>
      ),
    },
    {
      title: "Check In",
      key: "checkInTime",
      render: (_: unknown, record: AttendanceRecord) => (
        <span style={{ color: "#475569" }}>
          {dayjs(record.checkInTime).format("DD MMM YYYY · hh:mm A")}
        </span>
      ),
    },
    {
      title: "Check Out",
      key: "checkOutTime",
      render: (_: unknown, record: AttendanceRecord) =>
        record.checkOutTime ? (
          <span style={{ color: "#475569" }}>
            {dayjs(record.checkOutTime).format("DD MMM YYYY · hh:mm A")}
          </span>
        ) : (
          <Tag color="green">Still In</Tag>
        ),
    },
    {
      title: "Duration",
      key: "duration",
      render: (_: unknown, record: AttendanceRecord) => (
        <span className="money">
          {formatDuration(record.checkInTime, record.checkOutTime)}
        </span>
      ),
    },
    ...(canManage
      ? [
          {
            title: "Actions",
            key: "action",
            render: (_: unknown, record: AttendanceRecord) => (
              <Space size={2}>
                {!record.checkOutTime && record.member && (
                  <Popconfirm
                    title="Check out this member?"
                    onConfirm={() =>
                      checkOutMutation.mutate(record.member!._id)
                    }
                    okText="Yes"
                    cancelText="No"
                  >
                    <Tooltip title="Check out">
                      <Button
                        type="text"
                        icon={<LogoutOutlined />}
                        loading={checkOutMutation.isPending}
                      />
                    </Tooltip>
                  </Popconfirm>
                )}
                <Popconfirm
                  title="Delete this record?"
                  description="This action cannot be undone."
                  onConfirm={() => deleteMutation.mutate(record._id)}
                  okText="Delete"
                  cancelText="Cancel"
                  okButtonProps={{ danger: true }}
                >
                  <Tooltip title="Delete">
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      loading={deleteMutation.isPending}
                    />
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
        title="Attendance"
        subtitle="Check members in and out and review visit history"
        icon={<CheckCircleOutlined />}
      />

      {canManage && (
        <div className="checkin-panel" style={{ marginBottom: 20 }}>
          <div
            className="flex flex-col md:flex-row md:items-end gap-3"
            style={{ alignItems: "stretch" }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3 className="checkin-title">Quick Check-In</h3>
              <p className="checkin-sub" style={{ marginBottom: 10 }}>
                Select a member to record their arrival
              </p>
              <Select
                showSearch
                placeholder="Search and select a member..."
                optionFilterProp="label"
                style={{ width: "100%" }}
                loading={membersLoading}
                value={selectedMemberId}
                onChange={setSelectedMemberId}
                options={availableForCheckIn.map((m) => ({
                  value: m._id,
                  label: `${m.name} (${m.phone})`,
                }))}
              />
            </div>
            <Button
              type="primary"
              icon={<LoginOutlined />}
              className="checkin-btn"
              disabled={!selectedMemberId}
              loading={checkInMutation.isPending}
              onClick={() =>
                selectedMemberId && checkInMutation.mutate(selectedMemberId)
              }
            >
              Check In
            </Button>
          </div>
        </div>
      )}

      <div className="panel" style={{ marginBottom: 20 }}>
        <div className="panel-header">
          <div>
            <h3 className="panel-title">
              <span className="pulse-dot" />
              Currently Checked In
              <Tag
                color="blue"
                style={{ borderRadius: 999, marginLeft: 4 }}
              >
                {todayRecords.length}
              </Tag>
            </h3>
            <p className="panel-subtitle">Members currently inside the gym</p>
          </div>
        </div>
        <div style={{ padding: 20 }}>
          {todayLoading ? (
            <div className="flex justify-center py-8">
              <Spin size="large" />
            </div>
          ) : todayRecords.length === 0 ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No members currently checked in"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {todayRecords.map((record) => (
                <div key={record._id} className="active-visitor-card">
                  <div className="flex items-start justify-between gap-3">
                    <Space size={12}>
                      <Avatar
                        src={resolveMediaUrl(record.member?.photo)}
                        icon={
                          !record.member?.photo ? <UserOutlined /> : undefined
                        }
                        size={46}
                        style={{ backgroundColor: "#e0f2fe", color: "#075fac" }}
                      />
                      <div>
                        <div style={{ fontWeight: 600, color: "#0f172a" }}>
                          {record.member?.name ?? "Unknown"}
                        </div>
                        <div style={{ fontSize: 12, color: "#94a3b8" }}>
                          {record.member?.phone}
                        </div>
                      </div>
                    </Space>
                    <Tag color={shiftColor(record.member?.shift)}>
                      {record.member?.shift ?? "N/A"}
                    </Tag>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      marginTop: 14,
                      padding: "10px 12px",
                      background: "#f8fafc",
                      borderRadius: 10,
                      fontSize: 12.5,
                      color: "#475569",
                    }}
                  >
                    <span>
                      <ClockCircleOutlined
                        style={{ color: "#0ea5e9", marginRight: 6 }}
                      />
                      In:{" "}
                      <strong style={{ color: "#0f172a" }}>
                        {dayjs(record.checkInTime).format("hh:mm A")}
                      </strong>
                    </span>
                    <span>
                      Stay:{" "}
                      <strong style={{ color: "#0f172a" }}>
                        {formatDuration(record.checkInTime, null)}
                      </strong>
                    </span>
                  </div>

                  {canManage && (
                    <div className="flex gap-2 mt-3 pt-3 border-t">
                      <Popconfirm
                        title="Check out this member?"
                        onConfirm={() =>
                          record.member &&
                          checkOutMutation.mutate(record.member._id)
                        }
                        okText="Yes"
                        cancelText="No"
                      >
                        <Button
                          type="primary"
                          size="small"
                          icon={<LogoutOutlined />}
                          block
                          loading={checkOutMutation.isPending}
                        >
                          Check Out
                        </Button>
                      </Popconfirm>
                      <Popconfirm
                        title="Delete this record?"
                        description="This action cannot be undone."
                        onConfirm={() => deleteMutation.mutate(record._id)}
                        okText="Delete"
                        cancelText="Cancel"
                        okButtonProps={{ danger: true }}
                      >
                        <Button
                          danger
                          size="small"
                          icon={<DeleteOutlined />}
                          loading={deleteMutation.isPending}
                        />
                      </Popconfirm>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="panel" style={{ overflow: "hidden" }}>
        <div className="panel-header">
          <div>
            <h3 className="panel-title">Attendance History</h3>
            <p className="panel-subtitle">
              Review check-in and check-out records
            </p>
          </div>
        </div>
        <div className="toolbar" style={{ padding: "16px 20px", marginBottom: 0 }}>
          <Input
            placeholder="Search by member name..."
            prefix={<SearchOutlined style={{ color: "#94a3b8" }} />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 300, maxWidth: "100%" }}
            allowClear
          />
          <DatePicker
            value={historyDate}
            onChange={(date) => setHistoryDate(date)}
            placeholder="Filter by date"
            allowClear
          />
          {(searchText || historyDate) && (
            <Button
              type="link"
              onClick={() => {
                setSearchText("");
                setHistoryDate(null);
              }}
            >
              Clear filters
            </Button>
          )}
        </div>
        <Table
          dataSource={historyRecords}
          columns={historyColumns}
          rowKey="_id"
          loading={historyLoading}
          scroll={{ x: 760 }}
          pagination={{ pageSize: 10, showSizeChanger: false }}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No attendance records found"
              />
            ),
          }}
        />
      </div>
    </div>
  );
}
