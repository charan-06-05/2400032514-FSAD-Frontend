import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Input, Select, Button, Typography, message } from "antd";
import { backgroundImages } from "./config/backgrounds";
import { loginAPI, parseLoginResponse, setSession, normalizeRole } from "./config/api";
import { UserOutlined, LockOutlined, TeamOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;
const { Option } = Select;

const Login = ({ setUserRole }) => {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (values) => {
    setSubmitting(true);
    try {
      const raw = await loginAPI(values.email, values.password);
      const session = parseLoginResponse(raw);
      if (!session.token) {
        message.error("Login did not return a token. Check your backend response.");
        return;
      }
      const selected = normalizeRole(values.role);
      const serverRole = session.role;
      if (serverRole && selected && serverRole !== selected) {
        message.error("Selected role does not match this account.");
        return;
      }
      const role = serverRole || selected;
      if (!role) {
        message.error("Could not determine user role. Your backend should return a role field.");
        return;
      }
      setSession({
        token: session.token,
        username: session.username || values.email,
        role,
        userId: session.userId,
      });
      setUserRole(role);
      navigate(`/${role}`);
    } catch (err) {
      message.error(err.message || "Login failed. Is the API running on port 8080?");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fintech-auth-bg"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 16px",
        backgroundImage: backgroundImages?.auth ? `url(${backgroundImages.auth})` : undefined,
      }}
    >
      {/* Glass Card */}
      <div className="fintech-auth-card-custom">

        {/* Brand Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div className="fintech-auth-logo">◈</div>
          <Title
            level={3}
            style={{
              margin: "12px 0 6px",
              fontWeight: 800,
              fontSize: 26,
              letterSpacing: "-0.03em",
              background: "linear-gradient(135deg, #f1f5f9 0%, #a5b4fc 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            MutualFund IQ
          </Title>
          <Text style={{ color: "#64748b", fontSize: 14 }}>
            Sign in to your account
          </Text>
        </div>

        {/* Form */}
        <Form form={form} layout="vertical" onFinish={handleLogin} requiredMark={false}>
          <Form.Item
            name="email"
            label={<span style={{ color: "#94a3b8", fontSize: 13, fontWeight: 500 }}>Email</span>}
            rules={[
              { required: true, message: "Enter email" },
              { type: "email", message: "Enter a valid email" },
            ]}
          >
            <Input
              placeholder="you@example.com"
              size="large"
              autoComplete="email"
              prefix={<UserOutlined style={{ color: "#475569" }} />}
              style={{ height: 46 }}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span style={{ color: "#94a3b8", fontSize: 13, fontWeight: 500 }}>Password</span>}
            rules={[{ required: true, message: "Enter password" }]}
          >
            <Input.Password
              placeholder="Password"
              size="large"
              prefix={<LockOutlined style={{ color: "#475569" }} />}
              style={{ height: 46 }}
            />
          </Form.Item>

          <Form.Item
            name="role"
            label={<span style={{ color: "#94a3b8", fontSize: 13, fontWeight: 500 }}>Role</span>}
            rules={[{ required: true, message: "Select role" }]}
          >
            <Select
              placeholder="Select your role"
              size="large"
              suffixIcon={<TeamOutlined style={{ color: "#475569" }} />}
              style={{ height: 46 }}
            >
              <Option value="admin">🛡️ Admin</Option>
              <Option value="analyst">📊 Analyst</Option>
              <Option value="advisor">💼 Advisor</Option>
              <Option value="investor">📈 Investor</Option>
            </Select>
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, marginTop: 28 }}>
            <Button
              type="primary"
              htmlType="submit"
              block
              size="large"
              loading={submitting}
              style={{ height: 48, borderRadius: 12, fontWeight: 600, fontSize: 15 }}
            >
              {submitting ? "Signing in…" : "Sign in →"}
            </Button>
          </Form.Item>
        </Form>

        {/* Signup link */}
        <div style={{ textAlign: "center", marginTop: 24 }}>
          <Text style={{ color: "#64748b", fontSize: 13 }}>
            Don't have an account?{" "}
            <Button
              type="link"
              style={{ padding: 0, height: "auto", fontWeight: 600, color: "#a5b4fc", fontSize: 13 }}
              onClick={() => navigate("/signup")}
            >
              Sign up
            </Button>
          </Text>
        </div>
      </div>

      {/* Inline styles for custom glass card */}
      <style>{`
        .fintech-auth-card-custom {
          width: 100%;
          max-width: 440px;
          background: rgba(15, 23, 42, 0.80);
          backdrop-filter: blur(28px) saturate(160%);
          -webkit-backdrop-filter: blur(28px) saturate(160%);
          border: 1px solid rgba(99, 102, 241, 0.22);
          border-radius: 24px;
          padding: 40px;
          box-shadow:
            0 40px 80px rgba(0, 0, 0, 0.60),
            0 0 0 1px rgba(255, 255, 255, 0.04),
            inset 0 1px 0 rgba(255, 255, 255, 0.07);
          animation: fadeInUp 0.5s ease both;
        }

        .fintech-auth-logo {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 56px;
          height: 56px;
          border-radius: 16px;
          font-size: 28px;
          background: linear-gradient(135deg, rgba(99,102,241,0.20) 0%, rgba(139,92,246,0.15) 100%);
          border: 1px solid rgba(99,102,241,0.30);
          box-shadow: 0 0 24px rgba(99,102,241,0.20);
          background-clip: text;
          color: #818cf8;
          animation: pulse-glow 3s ease-in-out infinite;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 16px rgba(99,102,241,0.20); }
          50%       { box-shadow: 0 0 32px rgba(99,102,241,0.40); }
        }

        @media (max-width: 480px) {
          .fintech-auth-card-custom {
            padding: 28px 20px;
            border-radius: 20px;
          }
        }
      `}</style>
    </div>
  );
};

export default Login;