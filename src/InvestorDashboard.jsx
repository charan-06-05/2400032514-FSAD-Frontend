import React, { useState, useMemo, useContext, useEffect, useCallback } from "react";
import {
  Row, Col, Card, Table, Statistic, Typography,
  Input, Button, Space, message, Alert, Spin, Tag,
} from "antd";
import { MessageContext } from "./context/MessageContext";
import DashboardLayout from "./components/DashboardLayout";
import { useFunds } from "./hooks/useFunds";
import {
  getUserId,
  createInvestmentAPI,
  getActiveUserInvestmentsAPI,
  getTotalInvestmentAPI,
  redeemInvestmentAPI,
} from "./config/api";

const { Text } = Typography;


const calcSIPFuture = (monthly, years, annualReturn) => {
  const r = annualReturn / 12 / 100;
  const n = years * 12;
  if (r === 0) return monthly * n;
  return monthly * ((Math.pow(1 + r, n) - 1) / r);
};


const statusColour = { ACTIVE: "green", REDEEMED: "default", PENDING: "orange" };

const InvestorDashboard = ({ userRole }) => {
  const { messages } = useContext(MessageContext);
  const { funds, loading: fundsLoading, error: fundsError } = useFunds({ slice: 5 });

  
  const [portfolio, setPortfolio] = useState([]);
  const [totalDto, setTotalDto] = useState(null);       
  const [portfolioLoading, setPortfolioLoading] = useState(false);
  const [portfolioError, setPortfolioError] = useState(null);

  
  const [lumpSum, setLumpSum] = useState({});
  const [sipAmount, setSipAmount] = useState({});
  const [sipYears, setSipYears] = useState({});
  const [investing, setInvesting] = useState({}); 

  const inbox = messages.filter((m) => m.to === "investor");
  const portfolioValue = totalDto?.totalActiveAmount ?? portfolio.reduce((s, p) => s + (p.amount ?? 0), 0);

  
  const loadPortfolio = useCallback(async () => {
    const userId = getUserId();
    if (!userId) return; 
    setPortfolioLoading(true);
    setPortfolioError(null);
    try {
      const [investments, total] = await Promise.all([
        getActiveUserInvestmentsAPI(userId),
        getTotalInvestmentAPI(userId),
      ]);
      setPortfolio(Array.isArray(investments) ? investments : []);
      setTotalDto(total);
    } catch (e) {
      setPortfolioError(e.message || "Could not load portfolio.");
    } finally {
      setPortfolioLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  
  const onInvest = async (fund, amount) => {
    if (!amount || amount <= 0) {
      message.warning("Enter a valid amount greater than 0.");
      return;
    }
    const userId = getUserId();
    if (!userId) {
      message.error("Session expired. Please log in again.");
      return;
    }
    setInvesting((prev) => ({ ...prev, [fund.id]: true }));
    try {
      await createInvestmentAPI({
        userId: Number(userId),
        fundId: Number(fund.id),
        amount: Number(amount),
        investmentType: "LUMP_SUM",
      });
      message.success(`Invested ₹${Number(amount).toLocaleString()} in ${fund.name}!`);
      setLumpSum((prev) => ({ ...prev, [fund.id]: "" }));
      await loadPortfolio(); 
    } catch (e) {
      message.error(e.message || "Investment failed. Is the backend running?");
    } finally {
      setInvesting((prev) => ({ ...prev, [fund.id]: false }));
    }
  };

  
  const onCalcSIP = (fund) => {
    const monthly = parseFloat(sipAmount[fund.id]) || 0;
    const years = parseFloat(sipYears[fund.id]) || 5;
    const future = calcSIPFuture(monthly, years, fund.return1y);
    message.info(
      `SIP ₹${monthly.toLocaleString()}/month for ${years} years → ~₹${Math.round(future).toLocaleString()}`
    );
  };

  
  const onRedeem = async (investmentId) => {
    try {
      await redeemInvestmentAPI(investmentId);
      message.success("Investment redeemed successfully.");
      await loadPortfolio();
    } catch (e) {
      message.error(e.message || "Redemption failed.");
    }
  };

  
  const fundColumns = [
    {
      title: "Fund", dataIndex: "name", key: "name",
      render: (name, r) => <><Text strong>{name}</Text><br /><Text type="secondary">{r.type}</Text></>,
    },
    { title: "NAV (₹)", dataIndex: "nav", key: "nav", width: 90, render: (v) => v?.toFixed(2) },
    { title: "1Y Return %", dataIndex: "return1y", key: "return1y", width: 110 },
    { title: "Risk", dataIndex: "risk", key: "risk", width: 80 },
  ];

  const portfolioColumns = [
    { title: "Fund", dataIndex: "fundName", key: "fundName" },
    {
      title: "Amount (₹)", dataIndex: "amount", key: "amount",
      render: (v) => v != null ? `₹${Number(v).toLocaleString()}` : "—",
    },
    { title: "Type", dataIndex: "type", key: "type", width: 100 },
    {
      title: "Status", dataIndex: "status", key: "status", width: 100,
      render: (v) => <Tag color={statusColour[v] ?? "default"}>{v ?? "—"}</Tag>,
    },
    {
      title: "Date", dataIndex: "date", key: "date", width: 110,
      render: (v) => v ? new Date(v).toLocaleDateString() : "—",
    },
    {
      title: "Action", key: "action", width: 90,
      render: (_, r) =>
        r.status === "ACTIVE" ? (
          <Button size="small" danger onClick={() => onRedeem(r.id)}>Redeem</Button>
        ) : null,
    },
  ];

  return (
    <DashboardLayout userRole={userRole} title="Investor Dashboard" subtitle="Track investments, messages & SIP">

      {}
      <Row gutter={[28, 28]}>
        <Col xs={24} sm={12} lg={8}>
          <Card className="fintech-stat-card">
            <Statistic title="Portfolio Value" value={portfolioValue} prefix="₹" precision={2} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card className="fintech-stat-card">
            <Statistic title="Holdings" value={portfolio.length} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card className="fintech-stat-card">
            <Statistic title="Messages" value={inbox.length} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[28, 28]} style={{ marginTop: 32 }}>

        {}
        <Col xs={24} lg={12}>
          {}
          <Card className="fintech-card" title="Browse Funds" style={{ marginBottom: 28 }}>
            {fundsError && (
              <Alert type="warning" showIcon message="Using sample data" description={fundsError} style={{ marginBottom: 12 }} />
            )}
            <Table
              dataSource={funds}
              rowKey="id"
              columns={fundColumns}
              pagination={false}
              size="small"
              loading={fundsLoading}
            />
          </Card>

          {}
          <Card className="fintech-card" title="Messages from Advisor">
            {inbox.length === 0 ? (
              <Text type="secondary">No messages yet.</Text>
            ) : (
              inbox.map((msg, i) => (
                <Card key={i} size="small" className="fintech-card" style={{ marginBottom: 12 }}>
                  <Text>{msg.text}</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12 }}>{new Date(msg.time).toLocaleString()}</Text>
                </Card>
              ))
            )}
          </Card>
        </Col>

        {}
        <Col xs={24} lg={12}>
          {}
          <Card className="fintech-card" title="Invest / SIP">
            {funds.map((f) => (
              <Card key={f.id} size="small" className="fintech-card" style={{ marginBottom: 16 }}>
                <Text strong>{f.name}</Text>
                <Space direction="vertical" style={{ width: "100%", marginTop: 8 }}>
                  {}
                  <Space wrap>
                    <Input
                      placeholder="Lump sum (₹)"
                      value={lumpSum[f.id] ?? ""}
                      onChange={(e) => setLumpSum((prev) => ({ ...prev, [f.id]: e.target.value }))}
                      style={{ width: 130 }}
                    />
                    <Button
                      type="primary"
                      loading={!!investing[f.id]}
                      onClick={() => onInvest(f, parseFloat(lumpSum[f.id]) || 0)}
                    >
                      Invest
                    </Button>
                  </Space>

                  {}
                  <Space wrap>
                    <Input
                      placeholder="Monthly SIP (₹)"
                      value={sipAmount[f.id] ?? ""}
                      onChange={(e) => setSipAmount((prev) => ({ ...prev, [f.id]: e.target.value }))}
                      style={{ width: 130 }}
                    />
                    <Input
                      placeholder="Years"
                      value={sipYears[f.id] ?? "5"}
                      onChange={(e) => setSipYears((prev) => ({ ...prev, [f.id]: e.target.value }))}
                      style={{ width: 70 }}
                    />
                    <Button onClick={() => onCalcSIP(f)}>Calc SIP</Button>
                  </Space>
                </Space>
              </Card>
            ))}
          </Card>

          {}
          <Card
            className="fintech-card"
            title="My Portfolio"
            style={{ marginTop: 28 }}
            extra={
              <Button size="small" onClick={loadPortfolio} loading={portfolioLoading}>
                Refresh
              </Button>
            }
          >
            {portfolioError && (
              <Alert
                type="warning"
                showIcon
                message="Could not load portfolio from server"
                description={portfolioError}
                style={{ marginBottom: 12 }}
              />
            )}
            {portfolioLoading ? (
              <div style={{ textAlign: "center", padding: 24 }}><Spin /></div>
            ) : portfolio.length === 0 ? (
              <Text type="secondary">No active investments yet. Use the Invest panel above.</Text>
            ) : (
              <Table
                dataSource={portfolio}
                rowKey={(r) => r.id ?? r.fundId + r.investmentDate}
                columns={portfolioColumns}
                pagination={false}
                size="small"
                scroll={{ x: "max-content" }}
              />
            )}
          </Card>
        </Col>
      </Row>
    </DashboardLayout>
  );
};

export default InvestorDashboard;