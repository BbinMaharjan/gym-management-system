import { Suspense, useState, useEffect, type ReactNode } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Layout, Button, Drawer, Avatar, Tooltip, Dropdown, Tag, Spin } from "antd";
import {
  DashboardOutlined,
  TeamOutlined,
  ToolOutlined,
  UserOutlined,
  CreditCardOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  MoneyCollectOutlined,
  CheckCircleOutlined,
  FireOutlined,
  DownOutlined,
  GlobalOutlined,
} from "@ant-design/icons";
import { useDispatch } from "react-redux";
import { logout } from "../store/authSlice";
import { useAuth } from "../hooks/useAuth";

const { Header, Sider, Content } = Layout;

interface NavItem {
  key: string;
  icon: ReactNode;
  label: string;
  permission?: string;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    label: "Overview",
    items: [
      { key: "/", icon: <DashboardOutlined />, label: "Dashboard" },
    ],
  },
  {
    label: "Management",
    items: [
      {
        key: "/members",
        icon: <TeamOutlined />,
        label: "Members",
        permission: "members:view",
      },
      {
        key: "/payments",
        icon: <MoneyCollectOutlined />,
        label: "Payments",
        permission: "payments:view",
      },
      {
        key: "/attendance",
        icon: <CheckCircleOutlined />,
        label: "Attendance",
        permission: "attendance:view",
      },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        key: "/plans",
        icon: <CreditCardOutlined />,
        label: "Plans",
        permission: "members:manage",
      },
      {
        key: "/equipment",
        icon: <ToolOutlined />,
        label: "Equipment",
        permission: "equipment:view",
      },
    ],
  },
  {
    label: "Administration",
    items: [
      {
        key: "/website",
        icon: <GlobalOutlined />,
        label: "Website",
        permission: "website:manage",
      },
      {
        key: "/users",
        icon: <UserOutlined />,
        label: "Users",
        permission: "users:manage",
      },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_SECTIONS.flatMap((section) => section.items);

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return isMobile;
};

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const isMobile = useIsMobile();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const canSee = (item: NavItem) => {
    if (!item.permission) return true;
    if (user?.role === "superadmin") return true;
    return user?.permissions?.includes(item.permission) ?? false;
  };

  const sections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter(canSee),
  })).filter((section) => section.items.length > 0);

  const activeItem = ALL_NAV_ITEMS.find((item) =>
    item.key === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(item.key)
  );

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const userMenuItems = [
    {
      key: "profile",
      disabled: true,
      label: (
        <div style={{ padding: "4px 2px", minWidth: 180 }}>
          <div
            style={{
              fontWeight: 600,
              color: "#0f172a",
              fontSize: 13.5,
              lineHeight: 1.3,
            }}
          >
            {user?.name}
          </div>
          <div
            style={{
              fontSize: 12,
              color: "#64748b",
              marginTop: 2,
              lineHeight: 1.3,
            }}
          >
            {user?.email}
          </div>
          <Tag
            color="blue"
            style={{
              marginTop: 8,
              textTransform: "capitalize",
              fontSize: 11,
            }}
          >
            {user?.role}
          </Tag>
        </div>
      ),
    },
    { type: "divider" as const },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Sign out",
      danger: true,
    },
  ];

  const renderSideMenu = (isCollapsed: boolean) => (
    <div className="sidebar-inner">
      <div className={`brand${isCollapsed ? " collapsed" : ""}`}>
        <div className="brand-mark">
          <FireOutlined style={{ fontSize: 20, color: "#fff" }} />
        </div>
        {!isCollapsed && (
          <div className="brand-text">
            <div className="brand-name">Gym Manager</div>
            <div className="brand-tag">Management System</div>
          </div>
        )}
      </div>

      <div className={`nav-scroll${isCollapsed ? " collapsed" : ""}`}>
        {sections.map((section) => (
          <div key={section.label}>
            {!isCollapsed && (
              <div className="nav-section-label">{section.label}</div>
            )}
            {section.items.map((item) => {
              const isActive =
                item.key === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(item.key);

              return (
                <Tooltip
                  key={item.key}
                  title={isCollapsed ? item.label : ""}
                  placement="right"
                >
                  <div
                    className={`nav-item${isActive ? " active" : ""}${
                      isCollapsed ? " collapsed" : ""
                    }`}
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate(item.key)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        navigate(item.key);
                      }
                    }}
                    style={isCollapsed ? { marginTop: 14 } : undefined}
                  >
                    <span className="nav-item-icon">{item.icon}</span>
                    {!isCollapsed && (
                      <span className="nav-item-label">{item.label}</span>
                    )}
                    {!isCollapsed && isActive && (
                      <span className="nav-item-dot" />
                    )}
                  </div>
                </Tooltip>
              );
            })}
          </div>
        ))}
      </div>

      <div
        className={`sidebar-footer${isCollapsed ? " collapsed" : ""}`}
      >
        {isCollapsed ? (
          <div className="sidebar-user collapsed">
            <Tooltip title="Sign out" placement="right">
              <Button
                type="text"
                shape="circle"
                icon={<LogoutOutlined />}
                onClick={handleLogout}
                aria-label="Sign out"
                style={{ color: "rgba(255,255,255,0.55)" }}
              />
            </Tooltip>
          </div>
        ) : (
          <div className="sidebar-user">
            <Avatar
              size={36}
              style={{
                background:
                  "linear-gradient(135deg, #075fac 0%, #06b6d4 100%)",
                flexShrink: 0,
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {user?.name?.charAt(0)?.toUpperCase()}
            </Avatar>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {user?.name}
              </div>
              <div
                style={{
                  color: "rgba(255,255,255,0.42)",
                  fontSize: 11,
                  textTransform: "capitalize",
                  marginTop: 1,
                }}
              >
                {user?.role}
              </div>
            </div>
            <Tooltip title="Sign out" placement="top">
              <Button
                type="text"
                shape="circle"
                icon={<LogoutOutlined />}
                onClick={handleLogout}
                aria-label="Sign out"
                style={{ color: "rgba(255,255,255,0.5)" }}
              />
            </Tooltip>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <Layout className="app-shell">
      {isMobile ? (
        <Drawer
          placement="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          width={268}
          closable={false}
          styles={{
            body: { padding: 0, background: "#0b1220", height: "100%" },
          }}
        >
          {renderSideMenu(false)}
        </Drawer>
      ) : (
        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          width={252}
          collapsedWidth={84}
          className="app-sider"
        >
          {renderSideMenu(collapsed)}
        </Sider>
      )}

      <Layout className="flex flex-col min-w-0" style={{ background: "#f4f6fb" }}>
        <Header className="app-header">
          <div className="header-left">
            <Button
              type="text"
              icon={
                isMobile || collapsed ? (
                  <MenuUnfoldOutlined />
                ) : (
                  <MenuFoldOutlined />
                )
              }
              onClick={() =>
                isMobile ? setDrawerOpen(true) : setCollapsed(!collapsed)
              }
              aria-label="Toggle navigation"
              style={{ fontSize: 18, flexShrink: 0 }}
            />
            <div className="header-title-group">
              <span className="header-eyebrow">Workspace</span>
              <span className="header-title">
                {activeItem?.label ?? "Dashboard"}
              </span>
            </div>
          </div>

          <div className="header-right">
            <div className="hidden sm:flex items-center gap-2">
              <Tag
                color="blue"
                style={{
                  margin: 0,
                  textTransform: "capitalize",
                  borderRadius: 999,
                  paddingInline: 10,
                }}
              >
                {user?.role}
              </Tag>
            </div>
            <Dropdown
              menu={{ items: userMenuItems, onClick: ({ key }) => key === "logout" && handleLogout() }}
              trigger={["click"]}
              placement="bottomRight"
            >
              <div className="user-chip">
                <Avatar
                  size={32}
                  style={{
                    background:
                      "linear-gradient(135deg, #075fac 0%, #06b6d4 100%)",
                    fontSize: 13,
                    fontWeight: 600,
                    flexShrink: 0,
                  }}
                >
                  {user?.name?.charAt(0)?.toUpperCase()}
                </Avatar>
                <div className="hidden sm:block" style={{ minWidth: 0 }}>
                  <div className="user-chip-name">{user?.name}</div>
                  <div className="user-chip-role">{user?.role}</div>
                </div>
                <DownOutlined
                  className="hidden sm:inline"
                  style={{ fontSize: 10, color: "#94a3b8" }}
                />
              </div>
            </Dropdown>
          </div>
        </Header>

        <Content className="app-content">
          <Suspense
            fallback={
              <div
                style={{
                  minHeight: "50vh",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Spin size="large" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </Content>
      </Layout>
    </Layout>
  );
}
