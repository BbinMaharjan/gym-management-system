import { useNavigate } from "react-router-dom";
import { Spin } from "antd";
import { useQuery } from "@tanstack/react-query";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  TeamOutlined,
  WalletOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ToolOutlined,
  UsergroupAddOutlined,
  UserAddOutlined,
  PlusCircleOutlined,
  LoginOutlined,
  CreditCardOutlined,
  RiseOutlined,
} from "@ant-design/icons";
import { dashboardAPI } from "../../api/api";
import { useAuth, usePermission } from "../../hooks/useAuth";
import PageHeader from "../../components/PageHeader";
import type {
  DashboardSummary,
  RevenueTrend,
  AttendanceTrend,
  MemberGrowth,
  PaymentMethod,
  ShiftData,
} from "../../types";

const COLORS = [
  "#075fac",
  "#0ea5e9",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number | string; name?: string; color?: string }>;
  label?: string;
  valuePrefix?: string;
}

function CustomTooltip({
  active,
  payload,
  label,
  valuePrefix = "",
}: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 10,
        padding: "10px 14px",
        border: "1px solid #e6ebf3",
        boxShadow: "0 10px 28px rgba(15, 23, 42, 0.12)",
        fontSize: 12.5,
      }}
    >
      {label && (
        <p
          style={{
            margin: "0 0 6px",
            fontWeight: 600,
            color: "#0f172a",
          }}
        >
          {label}
        </p>
      )}
      {payload.map((entry, idx) => (
        <p
          key={idx}
          style={{
            margin: "2px 0",
            display: "flex",
            alignItems: "center",
            gap: 8,
            color: "#475569",
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: entry.color ?? "#075fac",
              display: "inline-block",
            }}
          />
          {entry.name}:{" "}
          <strong style={{ color: "#0f172a" }}>
            {valuePrefix}
            {typeof entry.value === "number"
              ? entry.value.toLocaleString()
              : entry.value}
          </strong>
        </p>
      ))}
    </div>
  );
}

const axisTick = { fill: "#94a3b8", fontSize: 12 };

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canViewMembers = usePermission("members:view");
  const canViewPayments = usePermission("payments:view");
  const canViewAttendance = usePermission("attendance:view");
  const canManagePlans = usePermission("members:manage");

  const { data: summaryRes, isLoading } = useQuery({
    queryKey: ["dashboard", "summary"],
    queryFn: () => dashboardAPI.getSummary(),
  });

  const { data: revenueRes } = useQuery({
    queryKey: ["dashboard", "revenueTrend"],
    queryFn: () => dashboardAPI.getRevenueTrend(),
  });

  const { data: attendanceRes } = useQuery({
    queryKey: ["dashboard", "attendanceTrend"],
    queryFn: () => dashboardAPI.getAttendanceTrend(),
  });

  const { data: memberGrowthRes } = useQuery({
    queryKey: ["dashboard", "memberGrowth"],
    queryFn: () => dashboardAPI.getMemberGrowth(),
  });

  const { data: paymentMethodsRes } = useQuery({
    queryKey: ["dashboard", "paymentMethods"],
    queryFn: () => dashboardAPI.getPaymentMethods(),
  });

  const { data: shiftRes } = useQuery({
    queryKey: ["dashboard", "shiftDistribution"],
    queryFn: () => dashboardAPI.getShiftDistribution(),
  });

  const summary: DashboardSummary | undefined = summaryRes?.data;
  const revenueTrend: RevenueTrend[] = revenueRes?.data ?? [];
  const attendanceTrend: AttendanceTrend[] = attendanceRes?.data ?? [];
  const memberGrowth: MemberGrowth[] = memberGrowthRes?.data ?? [];
  const paymentMethods: PaymentMethod[] = paymentMethodsRes?.data ?? [];
  const shiftDistribution: ShiftData[] = shiftRes?.data ?? [];

  const firstName = user?.name?.split(" ")[0] ?? "there";
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  const quickActions = [
    canViewMembers && {
      label: "Add Member",
      icon: <UserAddOutlined />,
      onClick: () => navigate("/members"),
    },
    canViewPayments && {
      label: "Record Payment",
      icon: <PlusCircleOutlined />,
      onClick: () => navigate("/payments"),
    },
    canViewAttendance && {
      label: "Check In Member",
      icon: <LoginOutlined />,
      onClick: () => navigate("/attendance"),
    },
    canManagePlans && {
      label: "Manage Plans",
      icon: <CreditCardOutlined />,
      onClick: () => navigate("/plans"),
    },
  ].filter(Boolean) as Array<{
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
  }>;

  const statCards = [
    {
      title: "Active Members",
      value: (summary?.totalActiveMembers ?? 0).toLocaleString(),
      hint: `${(summary?.totalMembers ?? 0).toLocaleString()} total registered`,
      icon: <TeamOutlined />,
      color: "#059669",
      bg: "#ecfdf5",
    },
    {
      title: "Monthly Revenue",
      value: `Rs. ${(summary?.monthlyRevenue ?? 0).toLocaleString()}`,
      hint: "Collected this month",
      icon: <WalletOutlined />,
      color: "#7c3aed",
      bg: "#f5f3ff",
    },
    {
      title: "Today's Attendance",
      value: (summary?.todayAttendance ?? 0).toLocaleString(),
      hint: "Members checked in today",
      icon: <CheckCircleOutlined />,
      color: "#075fac",
      bg: "#eff6ff",
    },
    {
      title: "Expiring This Week",
      value: (summary?.expiringThisWeek ?? 0).toLocaleString(),
      hint: "Memberships to follow up",
      icon: <ClockCircleOutlined />,
      color: "#d97706",
      bg: "#fffbeb",
    },
    {
      title: "Total Equipment",
      value: (summary?.totalEquipment ?? 0).toLocaleString(),
      hint: `${summary?.equipmentUnderMaintenance ?? 0} under maintenance`,
      icon: <ToolOutlined />,
      color: "#4f46e5",
      bg: "#eef2ff",
    },
    {
      title: "Total Members",
      value: (summary?.totalMembers ?? 0).toLocaleString(),
      hint: "All-time registrations",
      icon: <UsergroupAddOutlined />,
      color: "#0891b2",
      bg: "#ecfeff",
    },
  ];

  if (isLoading) {
    return (
      <div className="page">
        <PageHeader
          title={`Welcome back, ${firstName}`}
          subtitle={today}
          icon={<RiseOutlined />}
        />
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "50vh",
          }}
        >
          <Spin size="large" />
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        subtitle={`Here's what's happening at your gym today · ${today}`}
        icon={<RiseOutlined />}
        actions={
          quickActions.length > 0 ? (
            <div className="quick-actions">
              {quickActions.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  className="quick-action"
                  onClick={action.onClick}
                >
                  {action.icon}
                  {action.label}
                </button>
              ))}
            </div>
          ) : undefined
        }
      />

      <div className="stats-grid">
        {statCards.map((card) => (
          <div key={card.title} className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">{card.title}</span>
              <span
                className="stat-icon"
                style={{ background: card.bg, color: card.color }}
              >
                {card.icon}
              </span>
            </div>
            <div>
              <div className="stat-value">{card.value}</div>
              <div className="stat-hint" style={{ marginTop: 4 }}>
                {card.hint}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="chart-grid">
        <div className="panel chart-card span-8">
          <div className="chart-card-head">
            <div>
              <div className="chart-card-title">Revenue Trend</div>
              <div className="chart-card-sub">
                Monthly revenue performance
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={290}>
            <AreaChart
              data={revenueTrend}
              margin={{ top: 6, right: 8, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#075fac" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#075fac" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="4 4"
                stroke="#eef2f7"
                vertical={false}
              />
              <XAxis
                dataKey="month"
                tick={axisTick}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={axisTick}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) =>
                  `Rs.${Number(value).toLocaleString()}`
                }
              />
              <Tooltip
                content={<CustomTooltip valuePrefix="Rs. " />}
                cursor={{ stroke: "#cbd5e1", strokeDasharray: "4 4" }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#075fac"
                strokeWidth={2.5}
                fill="url(#revenueGrad)"
                name="Revenue"
                activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="panel chart-card span-4">
          <div className="chart-card-head">
            <div>
              <div className="chart-card-title">Shift Distribution</div>
              <div className="chart-card-sub">Members by preferred shift</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={290}>
            <PieChart>
              <Pie
                data={shiftDistribution}
                cx="50%"
                cy="46%"
                innerRadius={58}
                outerRadius={88}
                paddingAngle={3}
                dataKey="count"
                nameKey="shift"
                stroke="none"
              >
                {shiftDistribution.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 12, color: "#475569" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="panel chart-card span-4">
          <div className="chart-card-head">
            <div>
              <div className="chart-card-title">Attendance Trend</div>
              <div className="chart-card-sub">Daily gym check-ins</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={attendanceTrend}
              margin={{ top: 6, right: 8, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="4 4"
                stroke="#eef2f7"
                vertical={false}
              />
              <XAxis
                dataKey="day"
                tick={axisTick}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={axisTick}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "rgba(14,165,233,0.06)" }}
              />
              <Bar
                dataKey="attendance"
                fill="#0ea5e9"
                name="Attendance"
                radius={[6, 6, 0, 0]}
                barSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="panel chart-card span-4">
          <div className="chart-card-head">
            <div>
              <div className="chart-card-title">Member Growth</div>
              <div className="chart-card-sub">New members over time</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={memberGrowth}
              margin={{ top: 6, right: 8, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="4 4"
                stroke="#eef2f7"
                vertical={false}
              />
              <XAxis
                dataKey="month"
                tick={axisTick}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={axisTick}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "rgba(16,185,129,0.06)" }}
              />
              <Bar
                dataKey="members"
                fill="#10b981"
                name="Members"
                radius={[6, 6, 0, 0]}
                barSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="panel chart-card span-4">
          <div className="chart-card-head">
            <div>
              <div className="chart-card-title">Payment Methods</div>
              <div className="chart-card-sub">Revenue by payment method</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={paymentMethods}
                cx="50%"
                cy="46%"
                innerRadius={54}
                outerRadius={84}
                paddingAngle={3}
                dataKey="total"
                nameKey="method"
                stroke="none"
              >
                {paymentMethods.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }: any) => {
                  if (!active || !payload?.length) return null;
                  const item = payload[0];
                  return (
                    <div
                      style={{
                        background: "#fff",
                        borderRadius: 10,
                        padding: "10px 14px",
                        border: "1px solid #e6ebf3",
                        boxShadow: "0 10px 28px rgba(15, 23, 42, 0.12)",
                        fontSize: 12.5,
                      }}
                    >
                      <div style={{ fontWeight: 600, color: "#0f172a" }}>
                        {item.name}
                      </div>
                      <div style={{ color: "#475569", marginTop: 3 }}>
                        Rs. {Number(item.value).toLocaleString()}
                      </div>
                    </div>
                  );
                }}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 12, color: "#475569" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
