import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ConfigProvider } from "antd";

import "./App.css";
import { MessageProvider } from "./context/MessageContext";
import Navbar from "./components/Navbar";
import Login from "./Login";
import Signup from "./SignUp";
import AdminDashboard from "./AdminDashboard";
import AnalystDashboard from "./AnalystDashboard";
import AdvisorDashboard from "./AdvisorDashboard";
import InvestorDashboard from "./InvestorDashboard";
import { getToken } from "./config/api";

/**
 * PrivateRoute — redirects to /login when:
 *   • No JWT token in localStorage
 *   • No userRole in app state (session expired / page refresh before role restored)
 *   • requiredRole is set and does not match current userRole
 *
 * If the user IS logged in but tries the wrong dashboard
 * (e.g. INVESTOR hits /admin) they are redirected to their
 * own dashboard instead of seeing a misleading 403.
 */
const PrivateRoute = ({ children, requiredRole, userRole }) => {
  if (!getToken() || !userRole) {
    return <Navigate to="/login" replace />;
  }
  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to={`/${userRole}`} replace />;
  }
  return children;
};

const AppContent = ({ userRole, setUserRole }) => {
  return (
    <>
      <Navbar userRole={userRole} setUserRole={setUserRole} />
      <Routes>
        {/* Public routes */}
        <Route path="/"       element={<Login setUserRole={setUserRole} />} />
        <Route path="/login"  element={<Login setUserRole={setUserRole} />} />
        <Route path="/signup" element={<Signup />} />

        {/* Protected role-specific dashboards */}
        <Route
          path="/admin"
          element={
            <PrivateRoute requiredRole="admin" userRole={userRole}>
              <AdminDashboard userRole={userRole} />
            </PrivateRoute>
          }
        />
        <Route
          path="/analyst"
          element={
            <PrivateRoute requiredRole="analyst" userRole={userRole}>
              <AnalystDashboard userRole={userRole} />
            </PrivateRoute>
          }
        />
        <Route
          path="/advisor"
          element={
            <PrivateRoute requiredRole="advisor" userRole={userRole}>
              <AdvisorDashboard userRole={userRole} />
            </PrivateRoute>
          }
        />
        <Route
          path="/investor"
          element={
            <PrivateRoute requiredRole="investor" userRole={userRole}>
              <InvestorDashboard userRole={userRole} />
            </PrivateRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </>
  );
};

const fintechTheme = {
  token: {
    /* Brand */
    colorPrimary:        "#6366f1",
    colorPrimaryHover:   "#818cf8",
    colorPrimaryActive:  "#4f46e5",
    colorLink:           "#a5b4fc",
    colorLinkHover:      "#6366f1",

    /* Backgrounds */
    colorBgBase:          "#080d1a",
    colorBgContainer:     "rgba(255,255,255,0.04)",
    colorBgElevated:      "#12213a",
    colorBgLayout:        "#080d1a",
    colorBgSpotlight:     "#1a2540",
    colorBgMask:          "rgba(0,0,0,0.65)",

    /* Text */
    colorText:            "#f1f5f9",
    colorTextSecondary:   "#94a3b8",
    colorTextTertiary:    "#64748b",
    colorTextQuaternary:  "#475569",
    colorTextDisabled:    "#334155",
    colorTextHeading:     "#f8fafc",
    colorTextLabel:       "#94a3b8",
    colorTextDescription: "#64748b",
    colorTextPlaceholder: "#475569",

    /* Borders */
    colorBorder:        "rgba(255,255,255,0.09)",
    colorBorderSecondary: "rgba(255,255,255,0.05)",
    colorSplit:         "rgba(255,255,255,0.06)",

    /* Fill */
    colorFill:           "rgba(255,255,255,0.06)",
    colorFillSecondary:  "rgba(255,255,255,0.04)",
    colorFillTertiary:   "rgba(255,255,255,0.02)",
    colorFillQuaternary: "rgba(255,255,255,0.01)",

    /* Semantic */
    colorSuccess:       "#22c55e",
    colorSuccessBg:     "rgba(34,197,94,0.12)",
    colorWarning:       "#f59e0b",
    colorWarningBg:     "rgba(245,158,11,0.12)",
    colorError:         "#ef4444",
    colorErrorBg:       "rgba(239,68,68,0.12)",
    colorInfo:          "#6366f1",
    colorInfoBg:        "rgba(99,102,241,0.12)",

    /* Sizing */
    borderRadius:       10,
    borderRadiusSM:     6,
    borderRadiusLG:     16,
    borderRadiusXS:     4,
    controlHeight:      40,
    controlHeightLG:    48,
    controlHeightSM:    32,

    /* Font */
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontSize:   14,
    fontSizeLG: 16,
    fontSizeSM: 12,
    fontSizeXL: 20,
    fontWeightStrong: 600,
    lineHeight: 1.6,
    lineHeightLG: 1.7,

    /* Motion */
    motionDurationFast: "0.15s",
    motionDurationMid:  "0.25s",
    motionDurationSlow: "0.35s",
  },
  components: {
    Card: {
      borderRadiusLG:       16,
      colorBgContainer:     "rgba(255,255,255,0.04)",
      colorBorderSecondary: "rgba(255,255,255,0.08)",
      paddingLG:            20,
      headerBg:             "transparent",
    },
    Button: {
      controlHeight:   40,
      controlHeightLG: 48,
      borderRadius:    10,
      borderRadiusSM:  8,
      primaryShadow:   "0 4px 14px rgba(99,102,241,0.30)",
      defaultShadow:   "none",
      fontWeight:      600,
    },
    Input: {
      controlHeight:   44,
      controlHeightLG: 50,
      borderRadius:    10,
      colorBgContainer:"rgba(255,255,255,0.05)",
      activeShadow:    "0 0 0 3px rgba(99,102,241,0.20)",
      hoverBorderColor:"rgba(255,255,255,0.15)",
    },
    Select: {
      controlHeight:   44,
      controlHeightLG: 50,
      borderRadius:    10,
      colorBgContainer:"rgba(255,255,255,0.05)",
      colorBgElevated: "#12213a",
      optionSelectedBg:"rgba(99,102,241,0.15)",
    },
    InputNumber: {
      controlHeight:   44,
      borderRadius:    10,
      colorBgContainer:"rgba(255,255,255,0.05)",
      activeShadow:    "0 0 0 3px rgba(99,102,241,0.20)",
    },
    Table: {
      colorBgContainer: "transparent",
      headerBg:          "rgba(99,102,241,0.08)",
      rowHoverBg:        "rgba(99,102,241,0.06)",
      borderColor:       "rgba(255,255,255,0.07)",
      headerColor:       "#94a3b8",
      colorText:         "#f1f5f9",
      fontSize:          13,
    },
    Modal: {
      contentBg:    "#12213a",
      headerBg:     "#12213a",
      colorBgMask:  "rgba(0,0,0,0.70)",
      borderRadius: 20,
      titleFontSize: 16,
      titleColor:   "#f1f5f9",
    },
    Form: {
      labelColor:    "#94a3b8",
      labelFontSize: 13,
    },
    Typography: {
      colorText:          "#f1f5f9",
      colorTextSecondary: "#94a3b8",
    },
    Statistic: {
      titleFontSize:   12,
      contentFontSize: 24,
    },
    Progress: {
      colorText:      "#94a3b8",
      remainingColor: "rgba(255,255,255,0.08)",
    },
    Tag: {
      colorBorder:    "transparent",
      borderRadius:   20,
    },
    Alert: {
      colorText:      "#f1f5f9",
      borderRadius:   10,
    },
    Pagination: {
      colorBgContainer: "rgba(255,255,255,0.05)",
    },
    Spin: {
      colorPrimary: "#6366f1",
    },
    Drawer: {
      colorBgElevated: "#0f172a",
    },
    Menu: {
      colorItemBg:         "transparent",
      colorItemText:       "rgba(255,255,255,0.75)",
      colorItemTextHover:  "#fff",
      colorItemBgHover:    "rgba(255,255,255,0.08)",
      colorItemTextSelected: "#fff",
      colorItemBgSelected: "rgba(255,255,255,0.12)",
    },
  },
};

const App = () => {
  /**
   * Initialise role from localStorage so a page-refresh restores
   * the session without forcing a re-login.
   * getToken() is also checked so a stale "user" entry without a
   * token does not count as authenticated.
   */
  const [userRole, setUserRole] = useState(() => {
    try {
      if (!getToken()) return null;          // no token → not logged in
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      return user.role || null;
    } catch {
      return null;
    }
  });

  return (
    <ConfigProvider theme={fintechTheme}>
      <div className="app-gradient-bg">
        <BrowserRouter>
          <MessageProvider>
            <AppContent userRole={userRole} setUserRole={setUserRole} />
          </MessageProvider>
        </BrowserRouter>
      </div>
    </ConfigProvider>
  );
};

export default App;