import PaymentTracking from "./PaymentTracking";
import ChatWidget from "./ChatWidget";
import "./Auth.css";
import Landing from "./Landing";
import React, { useRef, useState } from "react";
import {
  extractInvoice,
  forgotPassword,
  loginUser,
  registerUser,
  resetPassword,
  saveDecision,
  verifyInvoice,
} from "./services/api";
import "./index.css";

const menuItems = [
  { name: "Dashboard", icon: "▦" },
  { name: "Invoices", icon: "▤" },
  { name: "Upload Invoice", icon: "＋" },
  { name: "Vendors", icon: "♙" },
  { name: "Purchase Orders", icon: "▣" },
  { name: "AI Risk Analysis", icon: "◈" },
  { name: "Approval Center", icon: "✓" },
  { name: "Payment Tracking", icon: "₹" },
  { name: "Memory Center", icon: "◉" },
  { name: "Reports", icon: "▥" },
];

const invoiceData = [
  { id: "INV-2026-001", vendor: "Tech Solutions Pvt Ltd", date: "18 Dec 2026", amount: "₹45,000", status: "Pending" },
  { id: "INV-2026-002", vendor: "Global Supplies", date: "17 Dec 2026", amount: "₹82,500", status: "Approved" },
  { id: "INV-2026-003", vendor: "ABC Enterprises", date: "16 Dec 2026", amount: "₹26,000", status: "Risk Alert" },
  { id: "INV-2026-004", vendor: "Digital Systems", date: "15 Dec 2026", amount: "₹63,200", status: "Paid" },
  { id: "INV-2026-005", vendor: "Smart Office Solutions", date: "14 Dec 2026", amount: "₹18,500", status: "Pending" },
];

const initialApprovals = [
  { id: "INV-2026-001", vendor: "Tech Solutions Pvt Ltd", amount: 125000, date: "2026-12-18", dueDate: "2026-12-28", department: "IT Department", priority: "High", status: "Pending", description: "Purchase of computer equipment and accessories." },
  { id: "INV-2026-002", vendor: "Global Supplies", amount: 85000, date: "2026-12-17", dueDate: "2026-12-30", department: "Operations", priority: "Medium", status: "Pending", description: "Office supplies and consumables." },
  { id: "INV-2026-003", vendor: "ABC Enterprises", amount: 64000, date: "2026-12-16", dueDate: "2026-12-25", department: "Finance", priority: "Low", status: "Approved", description: "Business service invoice." },
  { id: "INV-2026-004", vendor: "Digital Systems", amount: 210000, date: "2026-12-15", dueDate: "2026-12-27", department: "IT Department", priority: "High", status: "Pending", description: "Software infrastructure and licensing." },
  { id: "INV-2026-005", vendor: "Smart Office Solutions", amount: 45000, date: "2026-12-14", dueDate: "2026-12-24", department: "Administration", priority: "Low", status: "Rejected", description: "Furniture and office accessories." },
];

const initialMemories = [
  { id: 1, title: "Vendor Payment Behavior", category: "Vendor History", vendor: "Tech Solutions Pvt Ltd", description: "This vendor has a history of submitting invoices with consistent payment terms.", insight: "Regular payment pattern observed.", date: "2026-12-18", importance: "High", source: "Vendor Records" },
  { id: 2, title: "Duplicate Invoice Pattern", category: "Risk Pattern", vendor: "Global Supplies", description: "A previous invoice from this vendor had a similar invoice number and amount.", insight: "Check invoice number and amount before approval.", date: "2026-12-17", importance: "High", source: "Risk Analysis" },
  { id: 3, title: "Previous Approval Decision", category: "Approval History", vendor: "ABC Enterprises", description: "A previous invoice was approved after the invoice amount and PO details were verified.", insight: "PO matching is important for this vendor.", date: "2026-12-16", importance: "Medium", source: "Approval Center" },
  { id: 4, title: "Payment Delay Observation", category: "Payment History", vendor: "Digital Systems", description: "Historical payment records indicate follow-up before due date.", insight: "Monitor upcoming due dates.", date: "2026-12-15", importance: "Medium", source: "Payment Tracking" },
  { id: 5, title: "Missing GST Details", category: "Risk Pattern", vendor: "Smart Office Solutions", description: "A previous invoice record was flagged because GST details were incomplete.", insight: "Validate GSTIN and tax fields.", date: "2026-12-14", importance: "High", source: "Invoice Validation" },
  { id: 6, title: "Vendor Purchase Preference", category: "Vendor History", vendor: "ABC Enterprises", description: "Previous purchase records indicate recurring business service invoices.", insight: "Compare new service invoices with previous records.", date: "2026-12-12", importance: "Low", source: "Invoice Records" },
];

const STORAGE_KEY = "finora_uploaded_invoices";
const DECISIONS_KEY = "finora_invoice_decisions";
const MEMORIES_KEY = "finora_custom_memories";

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function parseAmountNumber(amountValue) {
  if (typeof amountValue === "number") return amountValue;
  const cleaned = String(amountValue || "0").replace(/[^0-9.]/g, "");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

function App() {
  const [active, setActive] = useState("Landing");
  const [uploadedInvoices, setUploadedInvoices] = useState(() => loadJson(STORAGE_KEY, []));
  const [decisionMap, setDecisionMap] = useState(() => loadJson(DECISIONS_KEY, {}));
  const [customMemories, setCustomMemories] = useState(() => loadJson(MEMORIES_KEY, []));

  const currentUser = loadJson("finora_user", null);

  const handleInvoiceReviewed = (newInvoice) => {
    setUploadedInvoices((prev) => {
      const updated = [newInvoice, ...prev.filter((inv) => inv.id !== newInvoice.id)];
      saveJson(STORAGE_KEY, updated);
      return updated;
    });
  };

  const handleDecisionSaved = async (item, newStatus, commentText) => {
    const mappedInvoiceStatus =
      newStatus === "Approved"
        ? "Approved"
        : newStatus === "Rejected"
        ? "Risk Alert"
        : "Pending";

    setDecisionMap((prev) => {
      const updated = {
        ...prev,
        [item.id]: {
          decision: newStatus,
          invoiceStatus: mappedInvoiceStatus,
          remarks: commentText,
          actionDate: new Date().toLocaleDateString("en-IN"),
        },
      };
      saveJson(DECISIONS_KEY, updated);
      return updated;
    });

    const newMemory = {
      id: Date.now(),
      title: `Decision: ${newStatus} (${item.id})`,
      category: "Approval History",
      vendor: item.vendor,
      description: `Invoice ${item.id} (₹${parseAmountNumber(item.amount).toLocaleString("en-IN")}) was marked as ${newStatus}.${commentText ? ` Remarks: ${commentText}` : ""}`,
      insight: "Saved from Approval Center decision.",
      date: new Date().toISOString().slice(0, 10),
      importance: newStatus === "Rejected" ? "High" : "Medium",
      source: "Approval Center",
    };

    setCustomMemories((prev) => {
      const updated = [newMemory, ...prev];
      saveJson(MEMORIES_KEY, updated);
      return updated;
    });

    try {
      await saveDecision({
        invoice_number: item.id,
        supplier: item.vendor,
        amount: parseAmountNumber(item.amount),
        decision: newStatus,
        comment: commentText,
      });
    } catch {
      // keep UI synced even if backend is offline
    }
  };

  const mergedApprovals = (() => {
    const baseIds = new Set(initialApprovals.map((a) => a.id));
    const fromUploaded = uploadedInvoices
      .filter((inv) => !baseIds.has(inv.id))
      .map((inv) => ({
        id: inv.id,
        vendor: inv.vendor,
        amount: parseAmountNumber(inv.amount),
        date: inv.date,
        dueDate: inv.date,
        department: "Accounts Payable",
        priority: inv.status === "Risk Alert" ? "High" : "Medium",
        status: inv.status === "Risk Alert" ? "Pending" : inv.status,
        description: inv.reason || "Uploaded invoice awaiting approval decision.",
      }));

    return [...fromUploaded, ...initialApprovals].map((item) => {
      const saved = decisionMap[item.id];
      if (!saved) return item;
      return {
        ...item,
        status: saved.decision,
        remarks: saved.remarks || item.remarks || "",
        actionDate: saved.actionDate || item.actionDate,
      };
    });
  })();

  const liveChatContext = {
    invoices: [...uploadedInvoices, ...invoiceData].map((inv) => {
      const saved = decisionMap[inv.id];
      return saved
        ? { ...inv, status: saved.invoiceStatus, remarks: saved.remarks }
        : inv;
    }),
    memories: [...customMemories, ...initialMemories],
  };

  const renderPage = () => {
    switch (active) {
      case "Dashboard":
        return (
          <Dashboard
            onNavigate={setActive}
            uploadedInvoices={uploadedInvoices}
            decisionMap={decisionMap}
          />
        );
      case "Invoices":
        return (
          <Invoices
            onNavigate={setActive}
            uploadedInvoices={uploadedInvoices}
            decisionMap={decisionMap}
          />
        );
      case "Upload Invoice":
        return <UploadInvoice onInvoiceReviewed={handleInvoiceReviewed} />;
      case "Vendors":
        return <Vendors />;
      case "Purchase Orders":
        return <PurchaseOrders />;
      case "AI Risk Analysis":
        return <AIRiskAnalysis />;
      case "Approval Center":
        return (
          <ApprovalCenter
            approvals={mergedApprovals}
            onDecisionSaved={handleDecisionSaved}
          />
        );
      case "Payment Tracking":
        return <PaymentTracking />;
      case "Memory Center":
        return (
          <MemoryCenter
            customMemories={customMemories}
            onAddCustomMemory={(mem) => {
              setCustomMemories((prev) => {
                const updated = [mem, ...prev];
                saveJson(MEMORIES_KEY, updated);
                return updated;
              });
            }}
            onDeleteCustomMemory={(id) => {
              setCustomMemories((prev) => {
                const updated = prev.filter((m) => m.id !== id);
                saveJson(MEMORIES_KEY, updated);
                return updated;
              });
            }}
          />
        );
      case "Reports":
        return <Reports />;
      default:
        return (
          <div className="coming-soon">
            <div className="coming-icon">✦</div>
            <h2>{active}</h2>
            <p>This module is ready for development.</p>
            <span>FINANCE AI Workspace</span>
          </div>
        );
    }
  };

  if (active === "Landing") {
    return (
      <>
        <Landing onNavigate={setActive} />
        <ChatWidget contextData={liveChatContext} />
      </>
    );
  }
  if (active === "Login") {
    return (
      <>
        <Login onNavigate={setActive} />
        <ChatWidget contextData={liveChatContext} />
      </>
    );
  }
  if (active === "Register") {
    return (
      <>
        <Register onNavigate={setActive} />
        <ChatWidget contextData={liveChatContext} />
      </>
    );
  }

  return (
    <>
      <div className="app">
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-icon">F</div>
            <div>
              <h2>FINANCE AI</h2>
              <span>Smart Payables Platform</span>
            </div>
          </div>

          <div className="workspace-label">WORKSPACE</div>

          <nav className="sidebar-menu">
            {menuItems.map((item) => (
              <button
                key={item.name}
                className={`nav-item ${active === item.name ? "active" : ""}`}
                onClick={() => setActive(item.name)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span>{item.name}</span>
              </button>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="avatar">
              {(currentUser?.name || "FA")
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div>
              <strong>{currentUser?.name || "Finance Admin"}</strong>
              <span>{currentUser?.company || "Administrator"}</span>
            </div>
          </div>
        </aside>

        <main className="main-content">
          <header className="topbar">
            <div>
              <span className="breadcrumb">Workspace / {active}</span>
              <h2>{active}</h2>
            </div>

            <div className="topbar-right">
              <button className="icon-button" aria-label="Notifications">♧</button>
              <div className="top-avatar">
                {(currentUser?.name || "FA")
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
            </div>
          </header>

          <div className="page-content">{renderPage()}</div>
        </main>
      </div>
      <ChatWidget contextData={liveChatContext} />
    </>
  );
}

// =====================================
// DASHBOARD
// =====================================

function Dashboard({ onNavigate, uploadedInvoices = [], decisionMap = {} }) {
  const recentInvoices = [...uploadedInvoices, ...invoiceData]
    .slice(0, 5)
    .map((inv) => {
      const saved = decisionMap[inv.id];
      return saved ? { ...inv, status: saved.invoiceStatus } : inv;
    });

  const stats = [
    { title: "Total Invoices", value: String(1284 + uploadedInvoices.length), change: "+12.8%", icon: "▤", color: "blue" },
    { title: "Pending Approvals", value: "48", change: "Requires review", icon: "◷", color: "orange" },
    { title: "Total Payables", value: "₹24.8L", change: "This month", icon: "₹", color: "green" },
    { title: "Risk Alerts", value: "12", change: "Needs attention", icon: "⚠", color: "red" },
  ];

  return (
    <>
      <section className="welcome-section">
        <div>
          <h1>Welcome back, Finance Team 👋</h1>
          <p>Here is what's happening with your accounts payable today.</p>
        </div>
        <button className="upload-button" onClick={() => onNavigate("Upload Invoice")}>
          ＋ Upload Invoice
        </button>
      </section>

      <section className="stats-grid">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.title}>
            <div className="stat-header">
              <span>{stat.title}</span>
              <div className={`stat-icon ${stat.color}`}>{stat.icon}</div>
            </div>
            <h2>{stat.value}</h2>
            <p className={stat.color === "red" ? "red-text" : "green-text"}>{stat.change}</p>
          </div>
        ))}
      </section>

      <section className="dashboard-grid">
        <div className="panel invoice-panel">
          <div className="panel-header">
            <div>
              <h3>Recent Invoices</h3>
              <p>Monitor your latest invoice activity</p>
            </div>
            <button className="view-button" onClick={() => onNavigate("Invoices")}>
              View all →
            </button>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>INVOICE ID</th>
                  <th>VENDOR</th>
                  <th>DATE</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td className="invoice-id">{invoice.id}</td>
                    <td>{invoice.vendor}</td>
                    <td>{invoice.date}</td>
                    <td className="amount">{invoice.amount}</td>
                    <td>
                      <span className={`status ${invoice.status.toLowerCase().replace(" ", "-")}`}>
                        {invoice.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel risk-panel">
          <div className="panel-header">
            <div>
              <h3>AI Risk Insights</h3>
              <p>Intelligent invoice monitoring</p>
            </div>
            <span className="ai-icon">✦</span>
          </div>

          <div className="risk-item">
            <span className="risk-dot red-dot"></span>
            <div>
              <strong>Possible Duplicate Invoice</strong>
              <p>INV-2026-003 · ABC Enterprises</p>
            </div>
          </div>

          <div className="risk-item">
            <span className="risk-dot orange-dot"></span>
            <div>
              <strong>Amount Mismatch</strong>
              <p>INV-2026-008 · Global Supplies</p>
            </div>
          </div>

          <div className="risk-item">
            <span className="risk-dot yellow-dot"></span>
            <div>
              <strong>Missing GST Details</strong>
              <p>INV-2026-011 · New Vendor</p>
            </div>
          </div>

          <button className="risk-button" onClick={() => onNavigate("AI Risk Analysis")}>
            Explore Risk Analysis →
          </button>

          <p className="demo-label">Illustrative demo data · AI integration pending</p>
        </div>
      </section>

      <section className="panel overview-panel">
        <div className="panel-header">
          <div>
            <h3>Accounts Payable Overview</h3>
            <p>Invoice workflow summary</p>
          </div>
          <span className="period-label">December 2026</span>
        </div>

        <div className="overview-grid">
          <div className="overview-item">
            <span className="overview-icon blue-bg">▤</span>
            <div><h2>{126 + uploadedInvoices.length}</h2><p>Uploaded</p></div>
          </div>
          <div className="overview-item">
            <span className="overview-icon orange-bg">◷</span>
            <div><h2>48</h2><p>Under Review</p></div>
          </div>
          <div className="overview-item">
            <span className="overview-icon green-bg">✓</span>
            <div><h2>35</h2><p>Approved</p></div>
          </div>
          <div className="overview-item">
            <span className="overview-icon purple-bg">₹</span>
            <div><h2>17</h2><p>Payment Pending</p></div>
          </div>
        </div>

        <p className="demo-label">Illustrative demo figures for frontend development.</p>
      </section>
    </>
  );
}

// =====================================
// INVOICE MANAGEMENT
// =====================================

function Invoices({ onNavigate, uploadedInvoices = [], decisionMap = {} }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const records = [
    ...uploadedInvoices,
    ...invoiceData,
    { id: "INV-2026-006", vendor: "Future Tech", date: "13 Dec 2026", amount: "₹55,000", status: "Approved" },
    { id: "INV-2026-007", vendor: "Office Mart", date: "12 Dec 2026", amount: "₹32,000", status: "Paid" },
  ].map((inv) => {
    const saved = decisionMap[inv.id];
    return saved ? { ...inv, status: saved.invoiceStatus, remarks: saved.remarks } : inv;
  });

  const filtered = records.filter((invoice) => {
    const matchesSearch =
      invoice.id.toLowerCase().includes(search.toLowerCase()) ||
      invoice.vendor.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (filter === "All" || invoice.status === filter);
  });

  return (
    <div className="invoices-page">
      <div className="invoice-welcome">
        <div>
          <h1>Invoice Management</h1>
          <p>Manage, search and monitor all your invoices.</p>
        </div>
        <button className="upload-button" onClick={() => onNavigate("Upload Invoice")}>
          ＋ Upload Invoice
        </button>
      </div>

      <div className="invoice-summary">
        <div className="panel"><p>Total Invoices</p><h2>{records.length}</h2></div>
        <div className="panel"><p>Pending</p><h2>{records.filter((i) => i.status === "Pending").length}</h2></div>
        <div className="panel"><p>Approved</p><h2>{records.filter((i) => i.status === "Approved").length}</h2></div>
        <div className="panel"><p>Paid</p><h2>{records.filter((i) => i.status === "Paid").length}</h2></div>
      </div>

      <div className="panel invoice-management-panel">
        <div className="panel-header">
          <div>
            <h3>All Invoices</h3>
            <p>Search and filter your invoice records.</p>
          </div>
        </div>

        <div className="invoice-controls">
          <input
            className="invoice-search"
            placeholder="Search invoice ID or vendor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select className="invoice-filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Paid">Paid</option>
            <option value="Risk Alert">Risk Alert</option>
          </select>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>INVOICE ID</th>
                <th>VENDOR</th>
                <th>DATE</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="invoice-id">{invoice.id}</td>
                  <td>{invoice.vendor}</td>
                  <td>{invoice.date}</td>
                  <td className="amount">{invoice.amount}</td>
                  <td>
                    <span className={`status ${invoice.status.toLowerCase().replace(" ", "-")}`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td>
                    <button className="view-button" onClick={() => setSelected(invoice)}>
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan="6" className="empty-result">No invoices found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="invoice-modal" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header">
              <div><h3>Invoice Details</h3><p>{selected.id}</p></div>
              <button className="close-button" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="detail-row"><span>Vendor</span><strong>{selected.vendor}</strong></div>
            <div className="detail-row"><span>Invoice Date</span><strong>{selected.date}</strong></div>
            <div className="detail-row"><span>Invoice Amount</span><strong>{selected.amount}</strong></div>
            <div className="detail-row"><span>Status</span><strong>{selected.status}</strong></div>
            {selected.reason && (
              <div className="detail-row"><span>AI Summary</span><strong>{selected.reason}</strong></div>
            )}
            {selected.remarks && (
              <div className="detail-row"><span>Approval Remarks</span><strong>{selected.remarks}</strong></div>
            )}
            <button className="upload-button modal-close" onClick={() => setSelected(null)}>
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// =====================================
// UPLOAD INVOICE (AUTO-EXTRACT + STEP TICKS + SYNC TO INVOICES)
// =====================================

function UploadInvoice({ onInvoiceReviewed }) {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [extracting, setExtracting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [activeStep, setActiveStep] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [reviewResult, setReviewResult] = useState(null);

  const steps = [
    ["01", "Document Upload", "Securely upload invoice document"],
    ["02", "Data Extraction", "Read vendor and invoice details"],
    ["03", "Validation", "Check invoice information and totals"],
    ["04", "Risk Analysis", "Identify duplicate and suspicious invoices"],
    ["05", "Approval", "Send invoice for human review"],
  ];

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const resetUploadState = () => {
    setSelectedFile(null);
    setExtractedData(null);
    setCompletedSteps([]);
    setActiveStep(null);
    setReviewResult(null);
    setStatus("");
    setError("");
  };

  const handleFileSelected = async (file) => {
    resetUploadState();
    if (!file) return;

    const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowedTypes.includes(file.type)) {
      setError("Invalid format. Please upload PDF, JPG or PNG.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be below 10 MB.");
      return;
    }

    setSelectedFile(file);
    setActiveStep(1);
    await sleep(300);
    setCompletedSteps([1]);

    setActiveStep(2);
    setExtracting(true);
    setStatus("Reading receipt details automatically...");

    try {
      const data = await extractInvoice(file);
      const info = data.extracted || {};
      setExtractedData(info);
      setCompletedSteps([1, 2]);
      setActiveStep(null);
      setStatus(
        data.warning
          ? `${data.warning} Using defaults for AI review.`
          : "Receipt details extracted. Ready for AI review."
      );
    } catch (err) {
      setActiveStep(null);
      setError(`Could not read receipt: ${err.message}`);
      setStatus("");
    } finally {
      setExtracting(false);
    }
  };

  const formatSize = (size) =>
    size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(2)} MB`;

  const formatDisplayDate = (dateStr) => {
    if (!dateStr) return "19 Dec 2026";
    const parsed = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  };

  const mapStatusLabel = (verification) => {
    const raw = (verification?.status || "").toLowerCase();
    const score = Number(verification?.risk_score || 0);
    if (raw.includes("approve") && score < 50) return "Approved";
    if (raw.includes("reject") || raw.includes("risk") || raw.includes("hold") || raw.includes("flag") || score >= 60) {
      return "Risk Alert";
    }
    return "Pending";
  };

  const handleProcess = async () => {
    if (!selectedFile || processing || extracting) return;

    setError("");
    setReviewResult(null);
    setProcessing(true);
    setCompletedSteps([1, 2]);
    setStatus("Running validation, risk analysis, and approval checks...");

    try {
      for (const stepNum of [3, 4, 5]) {
        setActiveStep(stepNum);
        await sleep(650);
        setCompletedSteps((prev) => (prev.includes(stepNum) ? prev : [...prev, stepNum]));
      }

      const info = extractedData || {};
      const result = await verifyInvoice({
        invoice_number: info.invoice_number || `INV-${Date.now().toString().slice(-4)}`,
        supplier: info.supplier || "Unknown Vendor",
        amount: Number(info.amount) || 0,
        invoice_date: info.invoice_date || "2026-12-19",
        due_date: info.due_date || "2026-12-19",
        category: info.category || "General",
        notes: info.notes || `Uploaded: ${selectedFile.name}`,
        use_memory: true,
      });

      const verification = result.verification || {};
      setActiveStep(null);
      setReviewResult(verification);
      setStatus("AI invoice review completed and added to Invoices.");

      if (onInvoiceReviewed) {
        onInvoiceReviewed({
          id: info.invoice_number || `RCP-${Date.now().toString().slice(-5)}`,
          vendor: info.supplier || "Unknown Vendor",
          date: formatDisplayDate(info.invoice_date),
          amount: `₹${Number(info.amount || 0).toLocaleString("en-IN")}`,
          status: mapStatusLabel(verification),
          reason: verification.reason || "",
        });
      }
    } catch (err) {
      setActiveStep(null);
      setError(`Verification failed: ${err.message}`);
      setStatus("");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="upload-page">
      <div className="upload-heading">
        <div>
          <h1>Upload Invoice</h1>
          <p>Receipt details are extracted automatically for AI review.</p>
        </div>
        <span className="upload-page-tag">
          <span className="upload-live-dot"></span>
          AI Invoice Processing
        </span>
      </div>

      <div className="upload-layout">
        <div className="upload-main">
          <div className="upload-card-heading">
            <div className="upload-heading-icon">↑</div>
            <div>
              <h3>Upload Document</h3>
              <p>Select or drag and drop your invoice document.</p>
            </div>
          </div>

          <div
            className={`drop-zone ${dragging ? "dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFileSelected(e.dataTransfer.files?.[0]);
            }}
          >
            <div className="upload-cloud">↑</div>
            <h3>Drag and drop your invoice here</h3>
            <p>or browse files from your computer</p>

            <button
              type="button"
              className="browse-button"
              onClick={() => fileInputRef.current?.click()}
            >
              Browse Files
            </button>

            <span>Supported formats: PDF, JPG, PNG</span>
            <span>Maximum size: 10 MB</span>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              hidden
              onChange={(e) => {
                handleFileSelected(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>

          {error && (
            <div className="upload-error">
              <span>!</span>
              {error}
            </div>
          )}

          {selectedFile && (
            <div className="selected-file">
              <div className="file-icon">
                {selectedFile.type === "application/pdf" ? "PDF" : "IMG"}
              </div>
              <div className="file-info">
                <strong>{selectedFile.name}</strong>
                <span>{formatSize(selectedFile.size)}</span>
              </div>
              <span className="file-ready">{extracting ? "Reading..." : "Ready"}</span>
              <button
                type="button"
                className="remove-file"
                disabled={processing || extracting}
                onClick={resetUploadState}
              >
                Remove
              </button>
            </div>
          )}

          {extractedData && (
            <div className="panel" style={{ marginTop: "16px", padding: "18px" }}>
              <h3 style={{ marginBottom: "12px", fontSize: "16px" }}>Receipt Details</h3>
              <div className="detail-row">
                <span>Vendor / Supplier</span>
                <strong>{extractedData.supplier || "Unknown Vendor"}</strong>
              </div>
              <div className="detail-row">
                <span>Invoice / Receipt ID</span>
                <strong>{extractedData.invoice_number || "INV-AUTO"}</strong>
              </div>
              <div className="detail-row">
                <span>Amount</span>
                <strong>₹{Number(extractedData.amount || 0).toLocaleString("en-IN")}</strong>
              </div>
              <div className="detail-row">
                <span>Invoice Date</span>
                <strong>{extractedData.invoice_date || "-"}</strong>
              </div>
              <div className="detail-row">
                <span>Due Date</span>
                <strong>{extractedData.due_date || "-"}</strong>
              </div>
              <div className="detail-row">
                <span>Category</span>
                <strong>{extractedData.category || "General"}</strong>
              </div>
            </div>
          )}

          <button
            type="button"
            className="process-button"
            disabled={!selectedFile || processing || extracting}
            onClick={handleProcess}
          >
            {processing ? "Processing..." : extracting ? "Extracting..." : "✦ Start AI Invoice Review"}
          </button>

          {(status || reviewResult) && (
            <div className="upload-success">
              <strong>{processing || extracting ? "Processing" : "AI Review Result"}</strong>
              {status && <p>{status}</p>}
              {reviewResult && (
                <p style={{ marginTop: "6px" }}>
                  Status: <strong>{reviewResult.status}</strong> · Risk:{" "}
                  <strong>{reviewResult.risk_score}/100</strong> · {reviewResult.reason}
                </p>
              )}
            </div>
          )}

          <div className="upload-security">
            <span>🔒</span>
            <p>
              Connected to Finora backend for AI invoice risk verification and
              memory recall.
            </p>
          </div>
        </div>

        <div className="upload-info">
          <div className="process-heading">
            <div>
              <h3>AI Processing Steps</h3>
              <p>How your invoice will be reviewed</p>
            </div>
            <span className="ai-badge">AI</span>
          </div>

          <div className="process-list">
            {steps.map((step, index) => {
              const stepNum = index + 1;
              const completed = completedSteps.includes(stepNum);
              const current = activeStep === stepNum;

              return (
                <div
                  className={`process-step ${completed ? "completed" : ""} ${current ? "current" : ""}`}
                  key={step[0]}
                >
                  <div className="step-number">{completed ? "✓" : step[0]}</div>
                  <div className="step-content">
                    <strong>{step[1]}</strong>
                    <p>{step[2]}</p>
                  </div>
                  {completed && <span className="step-check">✓</span>}
                  {current && <span className="step-check">…</span>}
                </div>
              );
            })}
          </div>

          <div className="upload-info-footer">
            <span>✦</span>
            <div>
              <strong>Intelligent Invoice Review</strong>
              <p>OCR, validation, duplicate detection and risk assessment run through the connected backend.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="upload-bottom-grid">
        <div className="upload-tip-card">
          <span className="tip-icon">📄</span>
          <div><h4>Supported Documents</h4><p>PDF documents and JPG/PNG invoice images.</p></div>
        </div>
        <div className="upload-tip-card">
          <span className="tip-icon">⚡</span>
          <div><h4>Automated Review</h4><p>Auto-extracted details go straight to AI review.</p></div>
        </div>
        <div className="upload-tip-card">
          <span className="tip-icon">🛡️</span>
          <div><h4>Risk Detection</h4><p>Identify duplicate invoices and mismatched amounts.</p></div>
        </div>
      </div>
    </div>
  );
}

// =====================================
// VENDOR MANAGEMENT
// =====================================

function Vendors() {
  const [vendors, setVendors] = useState([
    { id: 1, name: "Tech Solutions Pvt Ltd", email: "accounts@techsolutions.in", phone: "+91 98765 43210", gstin: "29ABCDE1234F1Z5", address: "Hyderabad, Telangana", invoices: 24, pending: 45000, status: "Active" },
    { id: 2, name: "Global Supplies", email: "finance@globalsupplies.com", phone: "+91 98765 12345", gstin: "27FGHIJ5678K1Z2", address: "Mumbai, Maharashtra", invoices: 18, pending: 82500, status: "Active" },
    { id: 3, name: "ABC Enterprises", email: "abc.accounts@gmail.com", phone: "+91 99887 76655", gstin: "36KLMNO9012P1Z8", address: "Bengaluru, Karnataka", invoices: 12, pending: 26000, status: "Inactive" },
    { id: 4, name: "Digital Systems", email: "billing@digitalsystems.in", phone: "+91 91234 56780", gstin: "29PQRST3456U1Z4", address: "Chennai, Tamil Nadu", invoices: 31, pending: 63200, status: "Active" },
    { id: 5, name: "Smart Office Solutions", email: "support@smartoffice.in", phone: "+91 90000 12345", gstin: "36VWXYZ7890A1Z6", address: "Hyderabad, Telangana", invoices: 9, pending: 18500, status: "Active" },
  ]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", gstin: "", address: "" });

  const activeCount = vendors.filter((v) => v.status === "Active").length;
  const inactiveCount = vendors.filter((v) => v.status === "Inactive").length;
  const totalPending = vendors.reduce((total, v) => total + v.pending, 0);

  const filteredVendors = vendors.filter((v) => {
    const q = search.toLowerCase();
    return (v.name.toLowerCase().includes(q) || v.email.toLowerCase().includes(q) || v.gstin.toLowerCase().includes(q)) && (filter === "All" || v.status === filter);
  });

  const handleAddVendor = (e) => {
    e.preventDefault();
    setVendors((prev) => [...prev, { id: Date.now(), ...form, invoices: 0, pending: 0, status: "Active" }]);
    setForm({ name: "", email: "", phone: "", gstin: "", address: "" });
    setShowForm(false);
  };

  const toggleVendorStatus = (id) => {
    setVendors((prev) => prev.map((v) => (v.id === id ? { ...v, status: v.status === "Active" ? "Inactive" : "Active" } : v)));
    setSelected(null);
  };

  const formatAmount = (amount) => "₹" + amount.toLocaleString("en-IN");

  return (
    <div className="vendors-page">
      <div className="invoice-welcome">
        <div><h1>Vendor Management</h1><p>Manage your suppliers, vendor information and payable records.</p></div>
        <button className="upload-button" onClick={() => setShowForm(true)}>＋ Add New Vendor</button>
      </div>

      <div className="vendor-summary">
        <div className="panel vendor-stat"><div className="vendor-stat-icon blue">♙</div><p>Total Vendors</p><h2>{vendors.length}</h2><span>Registered suppliers</span></div>
        <div className="panel vendor-stat"><div className="vendor-stat-icon green">✓</div><p>Active Vendors</p><h2>{activeCount}</h2><span>Currently active</span></div>
        <div className="panel vendor-stat"><div className="vendor-stat-icon orange">◷</div><p>Inactive Vendors</p><h2>{inactiveCount}</h2><span>Currently inactive</span></div>
        <div className="panel vendor-stat"><div className="vendor-stat-icon purple-bg">₹</div><p>Total Pending Amount</p><h2>{formatAmount(totalPending)}</h2><span>Across all vendors</span></div>
      </div>

      <div className="panel vendor-management-panel">
        <div className="panel-header"><div><h3>All Vendors</h3><p>View and manage your registered vendors.</p></div><span className="period-label">{filteredVendors.length} Vendors</span></div>
        <div className="invoice-controls">
          <input className="invoice-search" type="text" placeholder="Search vendor name, email or GSTIN..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="invoice-filter" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="All">All Vendors</option><option value="Active">Active</option><option value="Inactive">Inactive</option></select>
        </div>

        <div className="table-container">
          <table className="vendor-table">
            <thead><tr><th>VENDOR</th><th>CONTACT</th><th>GSTIN</th><th>INVOICES</th><th>PENDING AMOUNT</th><th>STATUS</th><th>ACTION</th></tr></thead>
            <tbody>
              {filteredVendors.map((vendor) => (
                <tr key={vendor.id}>
                  <td><div className="vendor-name-cell"><div className="vendor-avatar">{vendor.name.charAt(0).toUpperCase()}</div><div><strong>{vendor.name}</strong><span>{vendor.address}</span></div></div></td>
                  <td><div className="vendor-contact"><span>{vendor.email}</span><span>{vendor.phone}</span></div></td>
                  <td>{vendor.gstin}</td>
                  <td><strong>{vendor.invoices}</strong></td>
                  <td className="amount">{formatAmount(vendor.pending)}</td>
                  <td><span className={`status ${vendor.status === "Active" ? "approved" : "pending"}`}>{vendor.status}</span></td>
                  <td><button className="view-button" onClick={() => setSelected(vendor)}>View Details</button></td>
                </tr>
              ))}
              {filteredVendors.length === 0 && <tr><td colSpan="7" className="empty-result">No vendors found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="invoice-modal vendor-form-modal" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header"><div><h3>Add New Vendor</h3><p>Enter the vendor's business information.</p></div><button className="close-button" onClick={() => setShowForm(false)}>✕</button></div>
            <form onSubmit={handleAddVendor}>
              <div className="vendor-form-group"><label>Vendor / Company Name *</label><input required value={form.name} placeholder="Enter company name" onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="vendor-form-group"><label>Email Address *</label><input required type="email" value={form.email} placeholder="company@example.com" onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div className="vendor-form-group"><label>Phone Number *</label><input required type="tel" value={form.phone} placeholder="Enter phone number" onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="vendor-form-group"><label>GSTIN *</label><input required value={form.gstin} placeholder="Enter GSTIN" onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })} /></div>
              <div className="vendor-form-group"><label>Business Address *</label><textarea required rows="3" value={form.address} placeholder="Enter business address" onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
              <div className="vendor-form-actions"><button type="button" className="close-button" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="upload-button">+ Save Vendor</button></div>
            </form>
          </div>
        </div>
      )}

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="invoice-modal" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header"><div><h3>Vendor Details</h3><p>Vendor ID: VEN-{selected.id}</p></div><button className="close-button" onClick={() => setSelected(null)}>✕</button></div>
            <div className="vendor-detail-heading"><div className="vendor-detail-avatar">{selected.name.charAt(0).toUpperCase()}</div><div><h3>{selected.name}</h3><span className={`status ${selected.status === "Active" ? "approved" : "pending"}`}>{selected.status}</span></div></div>
            <div className="detail-row"><span>Email</span><strong>{selected.email}</strong></div>
            <div className="detail-row"><span>Phone</span><strong>{selected.phone}</strong></div>
            <div className="detail-row"><span>GSTIN</span><strong>{selected.gstin}</strong></div>
            <div className="detail-row"><span>Address</span><strong>{selected.address}</strong></div>
            <div className="detail-row"><span>Total Invoices</span><strong>{selected.invoices}</strong></div>
            <div className="detail-row"><span>Pending Amount</span><strong>{formatAmount(selected.pending)}</strong></div>
            <div className="vendor-form-actions"><button className="close-button" onClick={() => setSelected(null)}>Close</button><button className="vendor-toggle-button" onClick={() => toggleVendorStatus(selected.id)}>{selected.status === "Active" ? "Deactivate Vendor" : "Activate Vendor"}</button></div>
          </div>
        </div>
      )}

      <p className="demo-label">Frontend demo data · Backend database integration pending.</p>
    </div>
  );
}

// =====================================
// PURCHASE ORDERS MANAGEMENT
// =====================================

function PurchaseOrders() {
  const [orders, setOrders] = useState([
    { id: "PO-2026-001", vendor: "Tech Solutions Pvt Ltd", date: "18 Dec 2026", delivery: "28 Dec 2026", amount: 125000, items: 5, status: "Approved", description: "Computer systems and accessories" },
    { id: "PO-2026-002", vendor: "Global Supplies", date: "17 Dec 2026", delivery: "27 Dec 2026", amount: 85000, items: 8, status: "Pending", description: "Office stationery and supplies" },
    { id: "PO-2026-003", vendor: "ABC Enterprises", date: "16 Dec 2026", delivery: "25 Dec 2026", amount: 64000, items: 3, status: "Completed", description: "Electrical equipment" },
    { id: "PO-2026-004", vendor: "Digital Systems", date: "15 Dec 2026", delivery: "30 Dec 2026", amount: 210000, items: 6, status: "Approved", description: "IT infrastructure equipment" },
    { id: "PO-2026-005", vendor: "Smart Office Solutions", date: "14 Dec 2026", delivery: "24 Dec 2026", amount: 45000, items: 4, status: "Cancelled", description: "Office furniture" },
  ]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ vendor: "", date: "2026-12-19", delivery: "", amount: "", items: "", description: "" });

  const totalValue = orders.reduce((sum, o) => sum + o.amount, 0);
  const pendingCount = orders.filter((o) => o.status === "Pending").length;
  const approvedCount = orders.filter((o) => o.status === "Approved").length;

  const filteredOrders = orders.filter((o) => {
    const q = search.toLowerCase();
    return (o.id.toLowerCase().includes(q) || o.vendor.toLowerCase().includes(q)) && (filter === "All" || o.status === filter);
  });

  const formatAmount = (amount) => "₹" + Number(amount).toLocaleString("en-IN");

  const addOrder = (e) => {
    e.preventDefault();
    const newOrder = {
      id: `PO-2026-${String(orders.length + 1).padStart(3, "0")}`,
      ...form,
      amount: Number(form.amount),
      items: Number(form.items),
      date: new Date(form.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      delivery: new Date(form.delivery).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      status: "Pending",
    };
    setOrders((prev) => [newOrder, ...prev]);
    setForm({ vendor: "", date: "2026-12-19", delivery: "", amount: "", items: "", description: "" });
    setShowForm(false);
  };

  const updateStatus = (id, status) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    setSelected(null);
  };

  const statusClass = (status) => {
    if (status === "Approved") return "approved";
    if (status === "Completed") return "paid";
    if (status === "Cancelled") return "risk-alert";
    return "pending";
  };

  return (
    <div className="purchase-page">
      <div className="invoice-welcome"><div><h1>Purchase Orders</h1><p>Create, track and manage your purchase orders.</p></div><button className="upload-button" onClick={() => setShowForm(true)}>＋ Create Purchase Order</button></div>
      <div className="po-summary">
        <div className="panel po-stat"><div className="po-stat-icon blue">▣</div><p>Total Orders</p><h2>{orders.length}</h2><span>All purchase orders</span></div>
        <div className="panel po-stat"><div className="po-stat-icon orange">◷</div><p>Pending Orders</p><h2>{pendingCount}</h2><span>Awaiting approval</span></div>
        <div className="panel po-stat"><div className="po-stat-icon green">✓</div><p>Approved Orders</p><h2>{approvedCount}</h2><span>Ready for processing</span></div>
        <div className="panel po-stat"><div className="po-stat-icon purple-bg">₹</div><p>Total Order Value</p><h2>{formatAmount(totalValue)}</h2><span>Across all orders</span></div>
      </div>

      <div className="panel po-management-panel">
        <div className="panel-header"><div><h3>All Purchase Orders</h3><p>Monitor purchase order status and vendor details.</p></div><span className="period-label">{filteredOrders.length} Orders</span></div>
        <div className="invoice-controls">
          <input className="invoice-search" placeholder="Search PO ID or vendor..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select className="invoice-filter" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="All">All Status</option><option value="Pending">Pending</option><option value="Approved">Approved</option><option value="Completed">Completed</option><option value="Cancelled">Cancelled</option></select>
        </div>
        <div className="table-container">
          <table className="po-table">
            <thead><tr><th>PO NUMBER</th><th>VENDOR</th><th>ORDER DATE</th><th>DELIVERY DATE</th><th>AMOUNT</th><th>STATUS</th><th>ACTION</th></tr></thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}><td className="invoice-id">{order.id}</td><td>{order.vendor}</td><td>{order.date}</td><td>{order.delivery}</td><td className="amount">{formatAmount(order.amount)}</td><td><span className={`status ${statusClass(order.status)}`}>{order.status}</span></td><td><button className="view-button" onClick={() => setSelected(order)}>View Details</button></td></tr>
              ))}
              {filteredOrders.length === 0 && <tr><td colSpan="7" className="empty-result">No purchase orders found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="invoice-modal po-form-modal" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header"><div><h3>Create Purchase Order</h3><p>Enter purchase order information.</p></div><button className="close-button" onClick={() => setShowForm(false)}>✕</button></div>
            <form onSubmit={addOrder}>
              <div className="po-form-group"><label>Vendor Name *</label><input required value={form.vendor} placeholder="Enter vendor name" onChange={(e) => setForm({ ...form, vendor: e.target.value })} /></div>
              <div className="po-form-grid"><div className="po-form-group"><label>Order Date *</label><input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div><div className="po-form-group"><label>Expected Delivery *</label><input required type="date" min={form.date} value={form.delivery} onChange={(e) => setForm({ ...form, delivery: e.target.value })} /></div></div>
              <div className="po-form-grid"><div className="po-form-group"><label>Total Amount (₹) *</label><input required type="number" min="1" value={form.amount} placeholder="Enter amount" onChange={(e) => setForm({ ...form, amount: e.target.value })} /></div><div className="po-form-group"><label>Number of Items *</label><input required type="number" min="1" value={form.items} placeholder="Enter quantity" onChange={(e) => setForm({ ...form, items: e.target.value })} /></div></div>
              <div className="po-form-group"><label>Order Description *</label><textarea required rows="3" value={form.description} placeholder="Describe the products or services..." onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="vendor-form-actions"><button type="button" className="close-button" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="upload-button">+ Create Order</button></div>
            </form>
          </div>
        </div>
      )}

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="invoice-modal" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header"><div><h3>Purchase Order Details</h3><p>{selected.id}</p></div><button className="close-button" onClick={() => setSelected(null)}>✕</button></div>
            <div className="detail-row"><span>Vendor</span><strong>{selected.vendor}</strong></div>
            <div className="detail-row"><span>Order Date</span><strong>{selected.date}</strong></div>
            <div className="detail-row"><span>Delivery Date</span><strong>{selected.delivery}</strong></div>
            <div className="detail-row"><span>Amount</span><strong>{formatAmount(selected.amount)}</strong></div>
            <div className="detail-row"><span>Items</span><strong>{selected.items}</strong></div>
            <div className="detail-row"><span>Description</span><strong>{selected.description}</strong></div>
            <div className="detail-row"><span>Status</span><strong>{selected.status}</strong></div>
            {selected.status !== "Completed" && selected.status !== "Cancelled" && (
              <div className="po-status-actions">
                <button className="po-cancel-button" onClick={() => updateStatus(selected.id, "Cancelled")}>Cancel Order</button>
                {selected.status === "Pending" && <button className="upload-button" onClick={() => updateStatus(selected.id, "Approved")}>✓ Approve Order</button>}
                {selected.status === "Approved" && <button className="upload-button" onClick={() => updateStatus(selected.id, "Completed")}>✓ Mark Completed</button>}
              </div>
            )}
          </div>
        </div>
      )}

      <p className="demo-label">Frontend demo data · Backend database and PO matching integration pending.</p>
    </div>
  );
}

// =====================================
// AI RISK ANALYSIS
// =====================================

function AIRiskAnalysis() {
  const [risks, setRisks] = useState([
    { id: "INV-2026-001", vendor: "Tech Solutions Pvt Ltd", issue: "Duplicate Invoice", description: "A similar invoice number and amount already exists.", amount: 125000, risk: "High", date: "2026-12-18", recommendation: "Verify the original invoice before approving this payment.", reviewed: false },
    { id: "INV-2026-002", vendor: "Global Supplies", issue: "Amount Mismatch", description: "Invoice amount does not match the purchase order amount.", amount: 85000, risk: "High", date: "2026-12-17", recommendation: "Compare invoice line items with the purchase order.", reviewed: false },
    { id: "INV-2026-003", vendor: "ABC Enterprises", issue: "Missing Information", description: "GSTIN or invoice date is missing from the invoice.", amount: 64000, risk: "Medium", date: "2026-12-16", recommendation: "Request a corrected invoice from the vendor.", reviewed: false },
    { id: "INV-2026-004", vendor: "Digital Systems", issue: "Unusual Invoice Amount", description: "Invoice amount is higher than the vendor's usual billing pattern.", amount: 210000, risk: "Medium", date: "2026-12-15", recommendation: "Review previous invoices and confirm the billed amount.", reviewed: false },
    { id: "INV-2026-005", vendor: "Smart Office Solutions", issue: "Vendor Verification", description: "Vendor details need verification before payment processing.", amount: 45000, risk: "Low", date: "2026-12-14", recommendation: "Confirm vendor registration and bank details.", reviewed: false },
  ]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedRisk, setSelectedRisk] = useState(null);

  const filteredRisks = risks.filter((r) => {
    const q = search.toLowerCase();
    return (r.id.toLowerCase().includes(q) || r.vendor.toLowerCase().includes(q) || r.issue.toLowerCase().includes(q)) && (filter === "All" || r.risk === filter);
  });

  const highCount = risks.filter((r) => r.risk === "High").length;
  const mediumCount = risks.filter((r) => r.risk === "Medium").length;
  const lowCount = risks.filter((r) => r.risk === "Low").length;
  const reviewedCount = risks.filter((r) => r.reviewed).length;

  const markReviewed = (id) => {
    setRisks((prev) => prev.map((r) => (r.id === id ? { ...r, reviewed: true } : r)));
    setSelectedRisk(null);
  };

  const formatAmount = (amount) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

  return (
    <div className="risk-page">
      <div className="invoice-welcome"><div><span className="period-label">INTELLIGENT MONITORING</span><h1>AI Risk Analysis</h1><p>Identify suspicious invoices, payment mismatches and potential financial risks.</p></div><div className="risk-ai-label"><span>✦</span> AI Risk Monitor</div></div>
      <div className="risk-summary">
        <div className="risk-stat"><div className="risk-stat-top"><span>Total Issues</span><span className="risk-stat-icon">◈</span></div><h2>{risks.length}</h2><p>Detected risk alerts</p></div>
        <div className="risk-stat"><div className="risk-stat-top"><span>High Risk</span><span className="risk-stat-icon high-icon">!</span></div><h2>{highCount}</h2><p>Requires immediate review</p></div>
        <div className="risk-stat"><div className="risk-stat-top"><span>Medium Risk</span><span className="risk-stat-icon medium-icon">△</span></div><h2>{mediumCount}</h2><p>Needs verification</p></div>
        <div className="risk-stat"><div className="risk-stat-top"><span>Low Risk</span><span className="risk-stat-icon low-icon">✓</span></div><h2>{lowCount}</h2><p>For routine checking</p></div>
      </div>

      <div className="risk-overview-grid">
        <div className="panel risk-overview-card">
          <div className="risk-section-heading"><div><h3>Risk Distribution</h3><p>Current invoice risk breakdown</p></div><span className="risk-heading-icon">◉</span></div>
          <div className="risk-distribution">
            <div className="risk-distribution-row"><div><span className="risk-dot high-dot"></span>High Risk</div><strong>{highCount}</strong></div>
            <div className="risk-progress"><div className="risk-progress-fill high-fill" style={{ width: `${risks.length ? (highCount / risks.length) * 100 : 0}%` }}></div></div>
            <div className="risk-distribution-row"><div><span className="risk-dot medium-dot"></span>Medium Risk</div><strong>{mediumCount}</strong></div>
            <div className="risk-progress"><div className="risk-progress-fill medium-fill" style={{ width: `${risks.length ? (mediumCount / risks.length) * 100 : 0}%` }}></div></div>
            <div className="risk-distribution-row"><div><span className="risk-dot low-dot"></span>Low Risk</div><strong>{lowCount}</strong></div>
            <div className="risk-progress"><div className="risk-progress-fill low-fill" style={{ width: `${risks.length ? (lowCount / risks.length) * 100 : 0}%` }}></div></div>
          </div>
        </div>

        <div className="panel risk-review-card">
          <div className="risk-section-heading"><div><h3>Review Progress</h3><p>Risk alerts reviewed by your team</p></div><span className="risk-heading-icon">✓</span></div>
          <div className="risk-review-number">{reviewedCount}<span> / {risks.length}</span></div>
          <div className="risk-progress review-progress"><div className="risk-progress-fill reviewed-fill" style={{ width: `${risks.length ? (reviewedCount / risks.length) * 100 : 0}%` }}></div></div>
          <p className="risk-review-caption">{risks.length - reviewedCount} alerts remaining to review</p>
        </div>
      </div>

      <div className="panel risk-management-panel">
        <div className="risk-table-heading"><div><h3>Detected Risk Alerts</h3><p>Review and manage invoice risk findings</p></div><span className="risk-alert-count">{filteredRisks.length} alerts</span></div>
        <div className="invoice-controls">
          <div className="invoice-search"><span>⌕</span><input type="text" placeholder="Search invoice, vendor or issue..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
          <select className="invoice-filter" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="All">All Risk Levels</option><option value="High">High Risk</option><option value="Medium">Medium Risk</option><option value="Low">Low Risk</option></select>
        </div>

        <div className="risk-table-wrapper">
          <table className="risk-table">
            <thead><tr><th>INVOICE</th><th>VENDOR</th><th>RISK TYPE</th><th>AMOUNT</th><th>RISK LEVEL</th><th>REVIEW STATUS</th><th>ACTION</th></tr></thead>
            <tbody>
              {filteredRisks.map((risk) => (
                <tr key={risk.id}>
                  <td><strong>{risk.id}</strong><small>{risk.date}</small></td>
                  <td>{risk.vendor}</td>
                  <td>{risk.issue}</td>
                  <td>{formatAmount(risk.amount)}</td>
                  <td><span className={`risk-level ${risk.risk.toLowerCase()}`}>{risk.risk}</span></td>
                  <td><span className={`risk-review-status ${risk.reviewed ? "reviewed" : "not-reviewed"}`}>{risk.reviewed ? "Reviewed" : "Pending"}</span></td>
                  <td><button className="risk-view-button" onClick={() => setSelectedRisk(risk)}>Review</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredRisks.length === 0 && <div className="risk-empty-state"><span>⌕</span><h3>No risk alerts found</h3><p>Try changing your search or risk filter.</p></div>}
        </div>
      </div>

      {selectedRisk && (
        <div className="modal-overlay" onClick={() => setSelectedRisk(null)}>
          <div className="invoice-modal risk-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="risk-modal-heading"><div><span className="period-label">AI RISK REPORT</span><h2>{selectedRisk.id}</h2></div><button className="modal-close" onClick={() => setSelectedRisk(null)}>×</button></div>
            <div className="risk-modal-level"><span className={`risk-level ${selectedRisk.risk.toLowerCase()}`}>{selectedRisk.risk} Risk</span><span className="risk-modal-date">{selectedRisk.date}</span></div>
            <div className="risk-detail-block"><span>Vendor</span><strong>{selectedRisk.vendor}</strong></div>
            <div className="risk-detail-block"><span>Detected Issue</span><strong>{selectedRisk.issue}</strong><p>{selectedRisk.description}</p></div>
            <div className="risk-detail-block"><span>Invoice Amount</span><strong>{formatAmount(selectedRisk.amount)}</strong></div>
            <div className="risk-recommendation"><strong>✦ Recommended Action</strong><p>{selectedRisk.recommendation}</p></div>
            <div className="risk-modal-actions">
              <button className="risk-secondary-button" onClick={() => setSelectedRisk(null)}>Close</button>
              <button className="upload-button" onClick={() => markReviewed(selectedRisk.id)} disabled={selectedRisk.reviewed}>{selectedRisk.reviewed ? "Already Reviewed" : "Mark as Reviewed"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =====================================
// APPROVAL CENTER (SYNCED WITH INVOICES & MEMORY)
// =====================================

function ApprovalCenter({ approvals = [], onDecisionSaved }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [remarks, setRemarks] = useState("");
  const [saving, setSaving] = useState(false);

  const formatAmount = (amount) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

  const pending = approvals.filter((a) => a.status === "Pending");
  const approved = approvals.filter((a) => a.status === "Approved");
  const rejected = approvals.filter((a) => a.status === "Rejected");

  const filteredApprovals = approvals.filter((item) => {
    const q = search.toLowerCase();
    return (item.id.toLowerCase().includes(q) || item.vendor.toLowerCase().includes(q)) && (filter === "All" || item.status === filter);
  });

  const handleDecision = async (item, status) => {
    if (saving) return;
    setSaving(true);
    try {
      await onDecisionSaved?.(item, status, remarks.trim());
    } finally {
      setSaving(false);
      setSelected(null);
      setRemarks("");
    }
  };

  return (
    <div className="approval-page">
      <div className="invoice-welcome"><div><span className="period-label">FINANCIAL CONTROL CENTER</span><h1>Approval Center</h1><p>Review invoices, manage approval decisions and sync status with Invoices & Memory.</p></div><div className="approval-header-label"><span>✓</span> Approval Workspace</div></div>
      <div className="approval-summary">
        <div className="approval-stat"><div className="approval-stat-top"><span>Total Requests</span><span className="approval-icon">▤</span></div><h2>{approvals.length}</h2><p>All invoice requests</p></div>
        <div className="approval-stat"><div className="approval-stat-top"><span>Pending</span><span className="approval-icon pending-icon">◷</span></div><h2>{pending.length}</h2><p>Awaiting decision</p></div>
        <div className="approval-stat"><div className="approval-stat-top"><span>Approved</span><span className="approval-icon approved-icon">✓</span></div><h2>{approved.length}</h2><p>Successfully approved</p></div>
        <div className="approval-stat"><div className="approval-stat-top"><span>Rejected</span><span className="approval-icon rejected-icon">×</span></div><h2>{rejected.length}</h2><p>Rejected requests</p></div>
      </div>

      <div className="panel approval-panel">
        <div className="approval-panel-heading"><div><h3>Invoice Approval Requests</h3><p>Review and take action on submitted invoices.</p></div><span className="approval-count">{pending.length} Pending</span></div>
        <div className="invoice-controls">
          <div className="invoice-search"><span>⌕</span><input type="text" placeholder="Search invoice or vendor..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
          <select className="invoice-filter" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="All">All Status</option><option value="Pending">Pending</option><option value="Approved">Approved</option><option value="Rejected">Rejected</option><option value="Changes Requested">Changes Requested</option></select>
        </div>

        <div className="approval-table-wrapper">
          <table className="approval-table">
            <thead><tr><th>INVOICE</th><th>VENDOR</th><th>DEPARTMENT</th><th>AMOUNT</th><th>PRIORITY</th><th>STATUS</th><th>ACTION</th></tr></thead>
            <tbody>
              {filteredApprovals.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.id}</strong><small>{item.date}</small></td>
                  <td>{item.vendor}</td>
                  <td>{item.department}</td>
                  <td className="approval-amount">{formatAmount(item.amount)}</td>
                  <td><span className={`approval-priority ${item.priority.toLowerCase()}`}>{item.priority}</span></td>
                  <td><span className={`approval-status ${item.status.toLowerCase().replaceAll(" ", "-")}`}>{item.status}</span></td>
                  <td><button className="approval-review-button" onClick={() => { setSelected(item); setRemarks(item.remarks || ""); }}>{item.status === "Pending" ? "Review" : "View"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredApprovals.length === 0 && <div className="approval-empty"><span>⌕</span><h3>No approval requests found</h3><p>Try another search or status filter.</p></div>}
        </div>
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="invoice-modal approval-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="approval-modal-heading"><div><span className="period-label">INVOICE REVIEW</span><h2>{selected.id}</h2></div><button className="modal-close" onClick={() => setSelected(null)}>×</button></div>
            <div className="approval-modal-status"><span className={`approval-status ${selected.status.toLowerCase().replaceAll(" ", "-")}`}>{selected.status}</span><span className={`approval-priority ${selected.priority.toLowerCase()}`}>{selected.priority} Priority</span></div>
            <div className="approval-detail-grid">
              <div><span>Vendor</span><strong>{selected.vendor}</strong></div>
              <div><span>Invoice Amount</span><strong>{formatAmount(selected.amount)}</strong></div>
              <div><span>Invoice Date</span><strong>{selected.date}</strong></div>
              <div><span>Due Date</span><strong>{selected.dueDate}</strong></div>
              <div><span>Department</span><strong>{selected.department}</strong></div>
              <div><span>Priority</span><strong>{selected.priority}</strong></div>
            </div>
            <div className="approval-description"><span>Description</span><p>{selected.description}</p></div>
            {selected.remarks && <div className="approval-description"><span>Previous Remarks</span><p>{selected.remarks}</p></div>}
            {selected.status === "Pending" ? (
              <>
                <div className="approval-remarks"><label htmlFor="approval-remarks">Review Remarks</label><textarea id="approval-remarks" rows="3" placeholder="Add your review comments..." value={remarks} onChange={(e) => setRemarks(e.target.value)} /></div>
                <div className="approval-actions">
                  <button className="approval-reject-button" disabled={saving} onClick={() => handleDecision(selected, "Rejected")}>Reject</button>
                  <button className="approval-changes-button" disabled={saving} onClick={() => handleDecision(selected, "Changes Requested")}>Request Changes</button>
                  <button className="approval-approve-button" disabled={saving} onClick={() => handleDecision(selected, "Approved")}>✓ Approve</button>
                </div>
              </>
            ) : (
              <div className="approval-actions"><button className="risk-secondary-button" onClick={() => setSelected(null)}>Close</button></div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// =====================================
// MEMORY CENTER (SYNCED WITH DECISIONS)
// =====================================

function MemoryCenter({ customMemories = [], onAddCustomMemory, onDeleteCustomMemory }) {
  const memories = [...customMemories, ...initialMemories];

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMemory, setNewMemory] = useState({ title: "", category: "Vendor History", vendor: "", description: "", importance: "Medium" });

  const categories = ["All", "Vendor History", "Risk Pattern", "Approval History", "Payment History"];

  const filteredMemories = memories.filter((m) => {
    const q = search.toLowerCase();
    return (m.title.toLowerCase().includes(q) || m.vendor.toLowerCase().includes(q) || m.description.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)) && (category === "All" || m.category === category);
  });

  const highImportance = memories.filter((m) => m.importance === "High").length;

  const addMemory = (e) => {
    e.preventDefault();
    if (!newMemory.title.trim() || !newMemory.vendor.trim() || !newMemory.description.trim()) return;
    onAddCustomMemory?.({
      ...newMemory,
      id: Date.now(),
      insight: "Saved to local workspace memory.",
      date: new Date().toISOString().slice(0, 10),
      source: "Manual Entry",
    });
    setNewMemory({ title: "", category: "Vendor History", vendor: "", description: "", importance: "Medium" });
    setShowAddForm(false);
  };

  const deleteMemory = (id) => {
    onDeleteCustomMemory?.(id);
    setSelectedMemory(null);
  };

  const formatDate = (date) => new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  return (
    <div className="memory-page">
      <div className="invoice-welcome"><div><span className="period-label">HINDSIGHT MEMORY SYSTEM</span><h1>Memory Center</h1><p>Explore historical context, vendor behavior and insights used to support intelligent invoice decisions.</p></div><button className="memory-add-button" onClick={() => setShowAddForm(true)}>+ Add Memory</button></div>
      <div className="memory-hero"><div className="memory-hero-content"><div className="memory-hero-icon">◉</div><div><span className="memory-hero-label">AI CONTEXTUAL MEMORY</span><h2>Remember. Learn. Improve.</h2><p>Historical business context helps the AI agent make more informed decisions during invoice processing.</p></div></div><div className="memory-system-status"><span className="memory-status-dot"></span><span>Synced Memory</span></div></div>
      <div className="memory-summary">
        <div className="memory-stat"><div className="memory-stat-top"><span>Total Memories</span><span className="memory-stat-icon">◉</span></div><h2>{memories.length}</h2><p>Stored context records</p></div>
        <div className="memory-stat"><div className="memory-stat-top"><span>Vendor Memories</span><span className="memory-stat-icon vendor-memory-icon">♙</span></div><h2>{memories.filter((m) => m.category === "Vendor History").length}</h2><p>Vendor-related context</p></div>
        <div className="memory-stat"><div className="memory-stat-top"><span>Risk Memories</span><span className="memory-stat-icon risk-memory-icon">!</span></div><h2>{memories.filter((m) => m.category === "Risk Pattern").length}</h2><p>Historical risk patterns</p></div>
        <div className="memory-stat"><div className="memory-stat-top"><span>High Importance</span><span className="memory-stat-icon high-memory-icon">★</span></div><h2>{highImportance}</h2><p>Important context records</p></div>
      </div>

      <div className="panel memory-management-panel">
        <div className="memory-panel-heading"><div><h3>Stored Memories</h3><p>Search and explore historical context records.</p></div><span className="memory-record-count">{filteredMemories.length} Memories</span></div>
        <div className="memory-controls">
          <div className="invoice-search"><span>⌕</span><input type="text" placeholder="Search memories, vendors or insights..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
          <select className="invoice-filter" value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((item) => <option key={item} value={item}>{item === "All" ? "All Categories" : item}</option>)}</select>
        </div>

        <div className="memory-list">
          {filteredMemories.map((memory) => (
            <div className="memory-item" key={memory.id}>
              <div className="memory-item-icon">{memory.category === "Vendor History" ? "♙" : memory.category === "Risk Pattern" ? "!" : memory.category === "Approval History" ? "✓" : "₹"}</div>
              <div className="memory-item-content">
                <div className="memory-item-top"><h4>{memory.title}</h4><span className={`memory-importance ${memory.importance.toLowerCase()}`}>{memory.importance} Importance</span></div>
                <p className="memory-vendor-name">{memory.vendor}</p>
                <p className="memory-description">{memory.description}</p>
                <div className="memory-item-footer"><span>{memory.category}</span><span>{formatDate(memory.date)}</span><span>Source: {memory.source}</span></div>
              </div>
              <button className="memory-view-button" onClick={() => setSelectedMemory(memory)}>View</button>
            </div>
          ))}
          {filteredMemories.length === 0 && <div className="memory-empty"><span>◉</span><h3>No memories found</h3><p>Try a different search term or category.</p></div>}
        </div>
      </div>

      {selectedMemory && (
        <div className="modal-overlay" onClick={() => setSelectedMemory(null)}>
          <div className="invoice-modal memory-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="memory-modal-heading"><div><span className="period-label">MEMORY DETAILS</span><h2>{selectedMemory.title}</h2></div><button className="modal-close" onClick={() => setSelectedMemory(null)}>×</button></div>
            <div className="memory-modal-tags"><span className="memory-category-tag">{selectedMemory.category}</span><span className={`memory-importance ${selectedMemory.importance.toLowerCase()}`}>{selectedMemory.importance} Importance</span></div>
            <div className="memory-detail-row"><span>Vendor</span><strong>{selectedMemory.vendor}</strong></div>
            <div className="memory-detail-row"><span>Description</span><p>{selectedMemory.description}</p></div>
            <div className="memory-detail-row"><span>AI Insight</span><strong>{selectedMemory.insight}</strong></div>
            <div className="memory-detail-row"><span>Source</span><strong>{selectedMemory.source}</strong></div>
            <div className="memory-detail-row"><span>Created Date</span><strong>{formatDate(selectedMemory.date)}</strong></div>
            <div className="memory-modal-actions">
              {customMemories.some((m) => m.id === selectedMemory.id) && (
                <button className="memory-delete-button" onClick={() => deleteMemory(selectedMemory.id)}>Delete Memory</button>
              )}
              <button className="risk-secondary-button" onClick={() => setSelectedMemory(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {showAddForm && (
        <div className="modal-overlay" onClick={() => setShowAddForm(false)}>
          <div className="invoice-modal memory-add-modal" onClick={(e) => e.stopPropagation()}>
            <div className="memory-modal-heading"><div><span className="period-label">MEMORY MANAGEMENT</span><h2>Add New Memory</h2></div><button className="modal-close" onClick={() => setShowAddForm(false)}>×</button></div>
            <form className="memory-form" onSubmit={addMemory}>
              <label>Memory Title</label><input type="text" placeholder="Enter memory title" value={newMemory.title} onChange={(e) => setNewMemory({ ...newMemory, title: e.target.value })} required />
              <label>Category</label><select value={newMemory.category} onChange={(e) => setNewMemory({ ...newMemory, category: e.target.value })}>{categories.filter((item) => item !== "All").map((item) => <option key={item} value={item}>{item}</option>)}</select>
              <label>Vendor Name</label><input type="text" placeholder="Enter vendor name" value={newMemory.vendor} onChange={(e) => setNewMemory({ ...newMemory, vendor: e.target.value })} required />
              <label>Memory Description</label><textarea rows="4" placeholder="Describe the historical context or observation..." value={newMemory.description} onChange={(e) => setNewMemory({ ...newMemory, description: e.target.value })} required />
              <label>Importance</label><select value={newMemory.importance} onChange={(e) => setNewMemory({ ...newMemory, importance: e.target.value })}><option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option></select>
              <div className="memory-form-actions"><button type="button" className="risk-secondary-button" onClick={() => setShowAddForm(false)}>Cancel</button><button type="submit" className="memory-save-button">Save Memory</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =====================================
// REPORTS
// =====================================

function Reports() {
  const [period, setPeriod] = useState("All");
  const [reportType, setReportType] = useState("All");

  const reportData = [
    { id: "INV-001", vendor: "Tech Solutions Pvt Ltd", amount: 125000, status: "Approved", date: "2026-01-12" },
    { id: "INV-002", vendor: "Global Supplies", amount: 85000, status: "Pending", date: "2026-01-18" },
    { id: "INV-003", vendor: "ABC Enterprises", amount: 64000, status: "Paid", date: "2026-02-05" },
    { id: "INV-004", vendor: "Digital Systems", amount: 210000, status: "Rejected", date: "2026-02-14" },
    { id: "INV-005", vendor: "Smart Office Solutions", amount: 45000, status: "Pending", date: "2026-03-03" },
    { id: "INV-006", vendor: "Tech Solutions Pvt Ltd", amount: 95000, status: "Paid", date: "2026-03-15" },
    { id: "INV-007", vendor: "Global Supplies", amount: 72000, status: "Approved", date: "2026-04-08" },
    { id: "INV-008", vendor: "ABC Enterprises", amount: 110000, status: "Pending", date: "2026-04-20" },
  ];

  const filteredData = reportData.filter((invoice) => {
    const month = new Date(invoice.date).getMonth() + 1;
    const matchesPeriod = period === "All" || (period === "Q1" && month >= 1 && month <= 3) || (period === "Q2" && month >= 4 && month <= 6) || (period === "Q3" && month >= 7 && month <= 9) || (period === "Q4" && month >= 10 && month <= 12);
    return matchesPeriod && (reportType === "All" || invoice.status === reportType);
  });

  const totalAmount = filteredData.reduce((sum, item) => sum + item.amount, 0);
  const paidAmount = filteredData.filter((i) => i.status === "Paid").reduce((sum, i) => sum + i.amount, 0);
  const pendingAmount = filteredData.filter((i) => i.status === "Pending").reduce((sum, i) => sum + i.amount, 0);
  const approvedCount = filteredData.filter((i) => i.status === "Approved").length;
  const rejectedCount = filteredData.filter((i) => i.status === "Rejected").length;

  const monthlyData = [
    { month: "Jan", amount: 210000 },
    { month: "Feb", amount: 274000 },
    { month: "Mar", amount: 140000 },
    { month: "Apr", amount: 182000 },
    { month: "May", amount: 95000 },
    { month: "Jun", amount: 160000 },
  ];
  const maxMonthlyAmount = Math.max(...monthlyData.map((i) => i.amount));

  const vendorTotals = Object.values(
    filteredData.reduce((acc, inv) => {
      if (!acc[inv.vendor]) acc[inv.vendor] = { vendor: inv.vendor, amount: 0, count: 0 };
      acc[inv.vendor].amount += inv.amount;
      acc[inv.vendor].count += 1;
      return acc;
    }, {})
  ).sort((a, b) => b.amount - a.amount);

  const exportCSV = () => {
    const headers = ["Invoice ID", "Vendor", "Amount", "Status", "Date"];
    const rows = filteredData.map((i) => [i.id, i.vendor, i.amount, i.status, i.date]);
    const csv = [headers, ...rows].map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "finance-ai-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="reports-page">
      <div className="reports-header"><div><span className="reports-eyebrow">FINANCIAL OVERVIEW</span><h1>Reports & Analytics</h1><p>Track invoice performance and financial activity.</p></div><button className="reports-export-btn" onClick={exportCSV}>↓ Export CSV</button></div>
      <div className="reports-filters">
        <div><label>Reporting Period</label><select value={period} onChange={(e) => setPeriod(e.target.value)}><option value="All">All Periods</option><option value="Q1">Quarter 1</option><option value="Q2">Quarter 2</option><option value="Q3">Quarter 3</option><option value="Q4">Quarter 4</option></select></div>
        <div><label>Invoice Status</label><select value={reportType} onChange={(e) => setReportType(e.target.value)}><option value="All">All Statuses</option><option value="Approved">Approved</option><option value="Pending">Pending</option><option value="Paid">Paid</option><option value="Rejected">Rejected</option></select></div>
      </div>

      <div className="reports-summary">
        <div className="report-stat-card"><div className="report-stat-icon purple">₹</div><span>Total Invoice Value</span><h2>₹{totalAmount.toLocaleString("en-IN")}</h2><small>Based on selected filters</small></div>
        <div className="report-stat-card"><div className="report-stat-icon green">✓</div><span>Paid Amount</span><h2>₹{paidAmount.toLocaleString("en-IN")}</h2><small>Successfully paid</small></div>
        <div className="report-stat-card"><div className="report-stat-icon orange">◷</div><span>Pending Amount</span><h2>₹{pendingAmount.toLocaleString("en-IN")}</h2><small>Awaiting payment</small></div>
        <div className="report-stat-card"><div className="report-stat-icon blue">▤</div><span>Total Invoices</span><h2>{filteredData.length}</h2><small>{approvedCount} approved · {rejectedCount} rejected</small></div>
      </div>

      <div className="reports-charts-grid">
        <div className="report-panel monthly-panel">
          <div className="report-panel-heading"><div><h3>Monthly Invoice Spending</h3><p>Invoice value across the first six months</p></div><span className="report-chart-tag">2026</span></div>
          <div className="monthly-chart">
            {monthlyData.map((item) => (
              <div className="monthly-chart-column" key={item.month}><span className="chart-value">₹{(item.amount / 1000).toFixed(0)}K</span><div className="chart-bar-area"><div className="chart-bar" style={{ height: `${(item.amount / maxMonthlyAmount) * 100}%` }} /></div><span className="chart-month">{item.month}</span></div>
            ))}
          </div>
        </div>
        <div className="report-panel status-panel">
          <div className="report-panel-heading"><div><h3>Invoice Status Overview</h3><p>Current status distribution</p></div></div>
          {["Approved", "Pending", "Paid", "Rejected"].map((st) => {
            const count = filteredData.filter((i) => i.status === st).length;
            const pct = filteredData.length ? (count / filteredData.length) * 100 : 0;
            return (<div className="status-progress-item" key={st}><div className="status-progress-heading"><span>{st}</span><strong>{count} ({pct.toFixed(0)}%)</strong></div><div className="status-progress-track"><div className={`status-progress-fill ${st.toLowerCase()}`} style={{ width: `${pct}%` }} /></div></div>);
          })}
        </div>
      </div>

      <div className="report-panel vendor-report-panel">
        <div className="report-panel-heading"><div><h3>Vendor-wise Spending</h3><p>Invoice value grouped by vendor</p></div></div>
        <div className="report-table-wrapper">
          <table className="reports-table">
            <thead><tr><th>Vendor Name</th><th>Invoice Count</th><th>Total Amount</th><th>Share of Total</th></tr></thead>
            <tbody>{vendorTotals.length > 0 ? vendorTotals.map((v) => { const share = totalAmount ? (v.amount / totalAmount) * 100 : 0; return (<tr key={v.vendor}><td><strong>{v.vendor}</strong></td><td>{v.count}</td><td className="report-amount">₹{v.amount.toLocaleString("en-IN")}</td><td><div className="vendor-share"><div className="vendor-share-track"><div className="vendor-share-fill" style={{ width: `${share}%` }} /></div><span>{share.toFixed(1)}%</span></div></td></tr>); }) : <tr><td colSpan="4" className="reports-empty">No report data found for these filters.</td></tr>}</tbody>
          </table>
        </div>
      </div>

      <div className="report-panel invoice-report-panel">
        <div className="report-panel-heading"><div><h3>Invoice Report Details</h3><p>Detailed invoice records for the selected filters</p></div><span className="report-record-count">{filteredData.length} Records</span></div>
        <div className="report-table-wrapper">
          <table className="reports-table">
            <thead><tr><th>Invoice ID</th><th>Vendor</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>{filteredData.length > 0 ? filteredData.map((inv) => (<tr key={inv.id}><td><strong>{inv.id}</strong></td><td>{inv.vendor}</td><td>{inv.date}</td><td className="report-amount">₹{inv.amount.toLocaleString("en-IN")}</td><td><span className={`report-status ${inv.status.toLowerCase()}`}>{inv.status}</span></td></tr>)) : <tr><td colSpan="5" className="reports-empty">No invoices available.</td></tr>}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// =====================================
// AUTH (REAL API + EYE ICON + OTP RESET + NO AUTOFILL MESS)
// =====================================

function EyeIcon({ open }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      {open ? (
        <>
          <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C5 20 1 12 1 12a21.77 21.77 0 0 1 5.06-5.94" />
          <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.85 21.85 0 0 1-2.16 3.19" />
          <line x1="1" y1="1" x2="23" y2="23" />
        </>
      ) : (
        <>
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );
}

function PasswordInput({ value, onChange, placeholder, autoComplete = "current-password" }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: "relative", width: "100%" }}>
      <input
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        style={{ width: "100%", paddingRight: "42px" }}
      />
      <button
        type="button"
        onClick={() => setShow((prev) => !prev)}
        aria-label={show ? "Hide password" : "Show password"}
        style={{
          position: "absolute",
          right: "10px",
          top: "50%",
          transform: "translateY(-50%)",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          color: "#64748b",
          display: "flex",
          alignItems: "center",
          padding: 0,
        }}
      >
        <EyeIcon open={show} />
      </button>
    </div>
  );
}

function Login({ onNavigate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const [mode, setMode] = useState("login");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await loginUser({ email, password });
      localStorage.setItem("finora_user", JSON.stringify(res.user));
      onNavigate("Dashboard");
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your registered email.");
      return;
    }
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await forgotPassword(email);
      setInfo(
        res.demo_otp
          ? `OTP generated for testing: ${res.demo_otp} (Configure SMTP in .env for real email)`
          : "OTP sent to your email. Check your inbox."
      );
      setOtp("");
      setNewPassword("");
      setMode("reset");
    } catch (err) {
      setError(err.message || "Could not send OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otp || !newPassword) {
      setError("Please enter the OTP and new password.");
      return;
    }
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await resetPassword({ email, otp, new_password: newPassword });
      setInfo("Password updated! Please sign in.");
      setMode("login");
      setOtp("");
      setNewPassword("");
      setPassword("");
    } catch (err) {
      setError(err.message || "Password reset failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <button className="auth-brand" onClick={() => onNavigate("Landing")}>
          <span className="auth-brand-icon">F</span>FINANCE <span>AI</span>
        </button>
        <div className="auth-left-content">
          <span className="auth-eyebrow">INTELLIGENT FINANCE PLATFORM</span>
          <h1>Smarter finance.<br /><span>Better decisions.</span></h1>
          <p>Automate accounts payable, reduce invoice risks, and manage your financial workflow with AI.</p>
          <div className="auth-feature"><span>✓</span>Intelligent invoice processing</div>
          <div className="auth-feature"><span>✓</span>AI-powered risk detection</div>
          <div className="auth-feature"><span>✓</span>Smart vendor memory with Hindsight</div>
        </div>
        <div className="auth-left-footer">© 2026 FINANCE AI. All rights reserved.</div>
      </div>

      <div className="auth-right">
        <button className="auth-back" onClick={() => onNavigate("Landing")}>← Back to Home</button>
        <div className="auth-form-wrapper">
          <div className="auth-mobile-brand">
            <span className="auth-brand-icon">F</span>FINANCE <span>AI</span>
          </div>

          {mode === "login" && (
            <>
              <span className="auth-form-eyebrow">WELCOME BACK</span>
              <h2>Sign in to your account</h2>
              <p className="auth-subtitle">Enter your credentials to access your workspace.</p>
              <form onSubmit={handleLogin}>
                <label>Email Address</label>
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <div className="auth-password-heading">
                  <label>Password</label>
                  <button type="button" onClick={() => { setError(""); setInfo(""); setMode("forgot"); }}>
                    Forgot password?
                  </button>
                </div>
                <PasswordInput
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                {error && <p className="auth-error">{error}</p>}
                {info && <p style={{ color: "#15803d", fontSize: "13px", marginTop: "6px" }}>{info}</p>}
                <button type="submit" className="auth-submit" disabled={loading}>
                  {loading ? "Signing in..." : "Sign In"} <span>→</span>
                </button>
              </form>
              <div className="auth-switch">
                Don't have an account?
                <button onClick={() => onNavigate("Register")}>Create account</button>
              </div>
            </>
          )}

          {mode === "forgot" && (
            <>
              <span className="auth-form-eyebrow">PASSWORD RESET</span>
              <h2>Forgot your password?</h2>
              <p className="auth-subtitle">Enter your email to receive a 6-digit OTP.</p>
              <form onSubmit={handleSendOtp}>
                <label>Registered Email</label>
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {error && <p className="auth-error">{error}</p>}
                <button type="submit" className="auth-submit" disabled={loading}>
                  {loading ? "Sending OTP..." : "Send OTP"} <span>→</span>
                </button>
              </form>
              <div className="auth-switch">
                Remembered your password?
                <button onClick={() => { setError(""); setMode("login"); }}>Back to Sign In</button>
              </div>
            </>
          )}

          {mode === "reset" && (
            <>
              <span className="auth-form-eyebrow">VERIFY OTP</span>
              <h2>Set new password</h2>
              <p className="auth-subtitle">Enter the OTP sent to {email}</p>
              <form onSubmit={handleResetPassword}>
                <label>6-Digit OTP</label>
                <input
                  type="text"
                  name="otp_code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
                <label>New Password</label>
                <PasswordInput
                  autoComplete="new-password"
                  placeholder="Create new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                {error && <p className="auth-error">{error}</p>}
                {info && <p style={{ color: "#15803d", fontSize: "13px", marginTop: "6px" }}>{info}</p>}
                <button type="submit" className="auth-submit" disabled={loading}>
                  {loading ? "Resetting..." : "Reset Password"} <span>→</span>
                </button>
              </form>
              <div className="auth-switch">
                Didn't receive it?
                <button onClick={() => setMode("forgot")}>Resend OTP</button>
              </div>
            </>
          )}

          <div className="auth-security"><span>♢</span> Secure access to your finance workspace</div>
        </div>
      </div>
    </div>
  );
}

function Register({ onNavigate }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!name || !email || !company || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await registerUser({ name, email, company, password });
      onNavigate("Login");
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left register-left">
        <button className="auth-brand" onClick={() => onNavigate("Landing")}>
          <span className="auth-brand-icon">F</span>FINANCE <span>AI</span>
        </button>
        <div className="auth-left-content">
          <span className="auth-eyebrow">YOUR FINANCE JOURNEY STARTS HERE</span>
          <h1>Take control of<br /><span>your payables.</span></h1>
          <p>Bring invoices, approvals, vendor intelligence, and payment tracking into one intelligent workspace.</p>
          <div className="register-highlight">
            <div className="register-highlight-icon">✦</div>
            <div><strong>One intelligent workspace</strong><small>Everything your finance team needs.</small></div>
          </div>
        </div>
        <div className="auth-left-footer">© 2026 FINANCE AI. All rights reserved.</div>
      </div>

      <div className="auth-right register-right">
        <button className="auth-back" onClick={() => onNavigate("Landing")}>← Back to Home</button>
        <div className="auth-form-wrapper register-form-wrapper">
          <div className="auth-mobile-brand">
            <span className="auth-brand-icon">F</span>FINANCE <span>AI</span>
          </div>
          <span className="auth-form-eyebrow">GET STARTED</span>
          <h2>Create your account</h2>
          <p className="auth-subtitle">Set up your finance workspace in a few steps.</p>
          <form onSubmit={handleRegister}>
            <label>Full Name</label>
            <input type="text" autoComplete="name" placeholder="Enter your full name" value={name} onChange={(e) => setName(e.target.value)} />
            <label>Work Email</label>
            <input type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <label>Company Name</label>
            <input type="text" autoComplete="organization" placeholder="Your company name" value={company} onChange={(e) => setCompany(e.target.value)} />
            <label>Password</label>
            <PasswordInput autoComplete="new-password" placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <label>Confirm Password</label>
            <PasswordInput autoComplete="new-password" placeholder="Confirm your password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            {error && <p className="auth-error">{error}</p>}
            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Creating..." : "Create Account"} <span>→</span>
            </button>
          </form>
          <div className="auth-switch">
            Already have an account?
            <button onClick={() => onNavigate("Login")}>Sign in</button>
          </div>
          <div className="auth-security"><span>♢</span> Your workspace starts here</div>
        </div>
      </div>
    </div>
  );
}

export default App;