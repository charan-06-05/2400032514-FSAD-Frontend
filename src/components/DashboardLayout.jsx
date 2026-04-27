import React from "react";
import { Typography } from "antd";

const { Title, Text } = Typography;

const DashboardLayout = ({ userRole, title, subtitle, children }) => {
  const roleColors = {
    admin:    { from: "#6366f1", to: "#8b5cf6" },
    advisor:  { from: "#06b6d4", to: "#6366f1" },
    analyst:  { from: "#f59e0b", to: "#ef4444" },
    investor: { from: "#22c55e", to: "#06b6d4" },
  };

  const colors = roleColors[userRole] || { from: "#6366f1", to: "#8b5cf6" };

  return (
    <div className="app-dashboard-layout">
      {/* Gradient Page Header Strip */}
      <div
        style={{
          background: `linear-gradient(135deg, ${colors.from}18 0%, ${colors.to}10 100%)`,
          borderBottom: `1px solid ${colors.from}20`,
          padding: "28px 24px 20px",
          marginBottom: 0,
        }}
      >
        <div style={{ maxWidth: 1440, margin: "0 auto" }}>
          {/* Accent bar + title */}
          <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
            <div
              style={{
                width: 4,
                minHeight: 46,
                borderRadius: 99,
                background: `linear-gradient(180deg, ${colors.from} 0%, ${colors.to} 100%)`,
                flexShrink: 0,
                marginTop: 2,
                boxShadow: `0 0 12px ${colors.from}50`,
              }}
            />
            <div>
              <Title
                level={3}
                className="app-dashboard-title"
                style={{
                  marginBottom: 4,
                  fontWeight: 700,
                  fontSize: 24,
                  letterSpacing: "-0.025em",
                  background: `linear-gradient(135deg, #f1f5f9 0%, ${colors.from === "#6366f1" ? "#a5b4fc" : colors.from} 100%)`,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                {title}
              </Title>
              {subtitle && (
                <Text
                  style={{
                    fontSize: 13,
                    color: "rgba(148,163,184,0.85)",
                    display: "block",
                  }}
                >
                  {subtitle}
                </Text>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="app-dashboard-content">
        <div className="app-dashboard-inner">
          <div className="app-dashboard-children">{children}</div>
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
