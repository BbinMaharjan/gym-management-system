import { useNavigate } from "react-router-dom";
import { Form, Input, Button, Alert } from "antd";
import {
  UserOutlined,
  LockOutlined,
  FireOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  CreditCardOutlined,
  ToolOutlined,
} from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import { login, clearError } from "../../store/authSlice";
import type { AppDispatch, RootState } from "../../store";

const FEATURES = [
  {
    icon: <TeamOutlined />,
    title: "Member management",
    desc: "Profiles, plans & renewals",
  },
  {
    icon: <CheckCircleOutlined />,
    title: "Attendance tracking",
    desc: "Fast check-in & history",
  },
  {
    icon: <CreditCardOutlined />,
    title: "Payments",
    desc: "Track revenue & methods",
  },
  {
    icon: <ToolOutlined />,
    title: "Equipment",
    desc: "Inventory & maintenance",
  },
];

export default function Login() {
  const [form] = Form.useForm();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state: RootState) => state.auth);

  const onFinish = async (values: { email: string; password: string }) => {
    const result = await dispatch(login(values));
    if (!("error" in result)) {
      navigate("/");
    }
  };

  return (
    <div className="login-root">
      <div className="login-glow one" />
      <div className="login-glow two" />
      <div className="login-grid" />

      <div className="login-layout">
        {/* Brand showcase (desktop) */}
        <div className="login-showcase">
          <div className="login-showcase-brand">
            <div className="brand-mark" style={{ width: 42, height: 42 }}>
              <FireOutlined style={{ fontSize: 21, color: "#fff" }} />
            </div>
            <div>
              <div
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                }}
              >
                Gym Manager
              </div>
              <div
                style={{
                  fontSize: 11.5,
                  color: "rgba(255,255,255,0.42)",
                  marginTop: 2,
                }}
              >
                Management System
              </div>
            </div>
          </div>

          <div className="login-showcase-body">
            <div className="login-showcase-eyebrow">
              Run your gym with confidence
            </div>
            <h1>
              Everything your gym needs,{" "}
              <span>all in one place.</span>
            </h1>
            <p>
              Manage memberships, track payments and attendance, and keep your
              equipment in top shape — from a single, beautifully simple
              dashboard.
            </p>
            <div className="login-features">
              {FEATURES.map((feature) => (
                <div className="login-feature" key={feature.title}>
                  <div className="login-feature-icon">{feature.icon}</div>
                  <div>
                    <div className="login-feature-title">{feature.title}</div>
                    <div className="login-feature-desc">{feature.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="login-showcase-footer">
            © {new Date().getFullYear()} Gym Manager. All rights reserved.
          </div>
        </div>

        {/* Login form */}
        <div className="login-panel">
          <div className="login-card">
            <div style={{ marginBottom: 28 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background:
                    "linear-gradient(135deg, #075fac 0%, #06b6d4 100%)",
                  boxShadow: "0 8px 20px rgba(6,182,212,0.3)",
                  marginBottom: 18,
                }}
              >
                <FireOutlined style={{ fontSize: 23, color: "#fff" }} />
              </div>
              <h2
                style={{
                  margin: 0,
                  fontSize: 24,
                  fontWeight: 700,
                  color: "#fff",
                  letterSpacing: "-0.03em",
                }}
              >
                Welcome back
              </h2>
              <p
                style={{
                  margin: "8px 0 0",
                  fontSize: 13.5,
                  color: "rgba(255,255,255,0.45)",
                }}
              >
                Sign in to your account to continue
              </p>
            </div>

            {error && (
              <Alert
                message={error}
                type="error"
                showIcon
                closable
                onClose={() => dispatch(clearError())}
                style={{
                  marginBottom: 20,
                  background: "rgba(244,63,94,0.12)",
                  border: "1px solid rgba(244,63,94,0.28)",
                  borderRadius: 10,
                  color: "#fecdd3",
                }}
              />
            )}

            <Form form={form} onFinish={onFinish} layout="vertical" size="large">
              <Form.Item
                name="email"
                label={
                  <span style={{ color: "rgba(255,255,255,0.62)" }}>
                    Email address
                  </span>
                }
                rules={[
                  { required: true, message: "Please enter your email" },
                  { type: "email", message: "Please enter a valid email" },
                ]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </Form.Item>
              <Form.Item
                name="password"
                label={
                  <span style={{ color: "rgba(255,255,255,0.62)" }}>
                    Password
                  </span>
                }
                rules={[
                  { required: true, message: "Please enter your password" },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />
              </Form.Item>
              <Form.Item style={{ marginTop: 26, marginBottom: 0 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  block
                  className="login-submit"
                >
                  Sign In
                </Button>
              </Form.Item>
            </Form>

            <div
              style={{
                textAlign: "center",
                marginTop: 22,
                color: "rgba(255,255,255,0.28)",
                fontSize: 12,
              }}
            >
              Gym Management System
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
