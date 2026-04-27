import React, { useState } from "react";
import { Layout, Menu, Drawer, Button, Badge } from "antd";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { DashboardOutlined, LogoutOutlined, MenuOutlined, LoginOutlined, UserAddOutlined } from "@ant-design/icons";
import { clearAuth } from "../config/api";

const { Header } = Layout;

const Navbar = ({ userRole, setUserRole }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    clearAuth();
    setUserRole?.(null);
    setMobileMenuOpen(false);
    navigate("/login");
  };

  const dashboardPath = userRole ? `/${userRole}` : "/";
  const isLoggedIn = !!userRole;
  const roleLabel = userRole ? userRole.charAt(0).toUpperCase() + userRole.slice(1) : "";

  const menuItems = isLoggedIn
    ? [
        {
          key: "dashboard",
          icon: <DashboardOutlined />,
          label: <Link to={dashboardPath}>Dashboard</Link>,
        },
        {
          key: "logout",
          icon: <LogoutOutlined />,
          label: "Logout",
          onClick: handleLogout,
        },
      ]
    : [
        {
          key: "login",
          icon: <LoginOutlined />,
          label: <Link to="/login">Login</Link>,
        },
        {
          key: "signup",
          icon: <UserAddOutlined />,
          label: <Link to="/signup">Sign up</Link>,
        },
      ];

  const selectedKey =
    location.pathname === "/login"
      ? "login"
      : location.pathname === "/signup"
      ? "signup"
      : "dashboard";

  return (
    <>
      <Header className="app-navbar-header">
        {/* Brand */}
        <Link to={dashboardPath} className="app-navbar-logo">
          <span className="app-navbar-logo-icon">◈</span>
          MutualFund IQ
        </Link>

        {/* Desktop Nav */}
        <div className="app-nav-desktop">
          <div className="app-nav-menu-wrap">
            <Menu
              mode="horizontal"
              selectedKeys={[selectedKey]}
              items={menuItems}
              className="app-nav-menu"
              style={{
                flex: 1,
                minWidth: 0,
                background: "transparent",
                border: "none",
                fontWeight: 500,
              }}
            />
          </div>
          {isLoggedIn && (
            <span className="app-navbar-role-badge">{roleLabel}</span>
          )}
        </div>

        {/* Mobile Hamburger */}
        <div className="app-nav-mobile">
          {isLoggedIn && (
            <span className="app-navbar-role-badge app-navbar-role-badge--mobile">{roleLabel}</span>
          )}
          <Button
            type="text"
            icon={<MenuOutlined />}
            onClick={() => setMobileMenuOpen(true)}
            className="app-nav-hamburger"
            aria-label="Open menu"
          />
        </div>
      </Header>

      {/* Mobile Drawer */}
      <Drawer
        title={
          <span style={{
            background: "linear-gradient(135deg, #f1f5f9 0%, #a5b4fc 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            fontSize: 18,
          }}>
            ◈ MutualFund IQ
          </span>
        }
        placement="right"
        onClose={() => setMobileMenuOpen(false)}
        open={mobileMenuOpen}
        width={260}
        styles={{
          body: { padding: 0, background: "#0f172a" },
          header: {
            background: "rgba(8,13,26,0.95)",
            backdropFilter: "blur(20px)",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
          },
          mask: { background: "rgba(0,0,0,0.65)" },
        }}
      >
        <Menu
          mode="vertical"
          selectedKeys={[selectedKey]}
          items={menuItems}
          style={{ border: "none", padding: "8px 0", background: "transparent" }}
          onClick={() => setMobileMenuOpen(false)}
        />
        {isLoggedIn && (
          <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <span style={{
              display: "inline-block",
              fontSize: 11,
              fontWeight: 600,
              color: "#a5b4fc",
              background: "rgba(99,102,241,0.14)",
              border: "1px solid rgba(99,102,241,0.25)",
              borderRadius: 9999,
              padding: "3px 10px",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}>
              {roleLabel}
            </span>
          </div>
        )}
      </Drawer>

      <style>{`
        /* ── Navbar Shell ── */
        .app-navbar-header {
          position: sticky !important;
          top: 0;
          z-index: 1000;
          width: 100% !important;
          height: 60px !important;
          line-height: 60px;
          display: flex !important;
          align-items: center !important;
          padding: 0 32px !important;
          background: rgba(8, 13, 26, 0.80) !important;
          backdrop-filter: blur(24px) saturate(180%) !important;
          -webkit-backdrop-filter: blur(24px) saturate(180%) !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
          box-shadow: 0 4px 24px rgba(0,0,0,0.30), inset 0 -1px 0 rgba(99,102,241,0.12) !important;
        }

        /* ── Brand Logo ── */
        .app-navbar-logo {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-right: 32px;
          font-size: 18px;
          font-weight: 800;
          letter-spacing: -0.03em;
          text-decoration: none;
          background: linear-gradient(135deg, #f1f5f9 0%, #a5b4fc 55%, #8b5cf6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          white-space: nowrap;
          flex-shrink: 0;
          transition: opacity 0.2s ease;
        }
        .app-navbar-logo:hover { opacity: 0.85; }

        .app-navbar-logo-icon {
          font-size: 16px;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* ── Desktop Area ── */
        .app-nav-desktop {
          display: flex;
          flex: 1;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }
        .app-nav-menu-wrap {
          display: flex;
          flex: 1;
          min-width: 0;
        }
        .app-nav-menu.ant-menu-horizontal {
          flex: 1;
          width: 100%;
          color: rgba(255,255,255,0.75);
        }
        .app-nav-menu.ant-menu-horizontal > .ant-menu-item,
        .app-nav-menu.ant-menu-horizontal > .ant-menu-submenu {
          color: rgba(255,255,255,0.75);
          margin: 0 4px;
          border-radius: 8px;
          transition: all 0.2s ease;
          border-bottom: none !important;
        }
        .app-nav-menu.ant-menu-horizontal > .ant-menu-item:hover,
        .app-nav-menu.ant-menu-horizontal > .ant-menu-submenu:hover {
          color: #fff !important;
          background: rgba(255,255,255,0.08) !important;
        }
        .app-nav-menu.ant-menu-horizontal > .ant-menu-item-selected {
          color: #fff !important;
          background: rgba(99,102,241,0.14) !important;
        }
        .app-nav-menu.ant-menu-horizontal::after { display: none !important; }
        .app-nav-menu.ant-menu-horizontal .ant-menu-item a { color: inherit; text-decoration: none; }
        .app-nav-menu.ant-menu-horizontal .ant-menu-item-selected a { color: #fff; }
        .app-nav-menu.ant-menu-horizontal > .ant-menu-item:last-child { margin-left: auto; }
        .app-nav-menu.ant-menu-horizontal .ant-menu-item-icon { color: inherit !important; }

        /* ── Role Badge ── */
        .app-navbar-role-badge {
          display: inline-flex;
          align-items: center;
          font-size: 11px;
          font-weight: 600;
          color: #a5b4fc;
          background: rgba(99,102,241,0.14);
          border: 1px solid rgba(99,102,241,0.28);
          border-radius: 9999px;
          padding: 3px 10px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          white-space: nowrap;
          flex-shrink: 0;
        }

        /* ── Mobile Area ── */
        .app-nav-mobile {
          display: none;
          align-items: center;
          gap: 10px;
        }
        .app-nav-hamburger {
          color: #fff !important;
          font-size: 20px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          width: 36px !important;
          height: 36px !important;
          border-radius: 8px !important;
        }
        .app-nav-hamburger:hover {
          background: rgba(255,255,255,0.10) !important;
        }

        .app-navbar-role-badge--mobile {
          font-size: 10px;
          padding: 2px 8px;
        }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .app-navbar-header { padding: 0 16px !important; }
          .app-nav-desktop { display: none !important; }
          .app-nav-mobile { display: flex !important; }
        }

        /* ── Smooth page body padding for sticky header ── */
        .app-dashboard-layout,
        .fintech-auth-bg {
          padding-top: 60px;
        }
      `}</style>
    </>
  );
};

export default Navbar;
