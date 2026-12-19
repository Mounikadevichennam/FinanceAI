import PaymentTracking from "./PaymentTracking";
import "./Auth.css";
import Landing from "./Landing";
import React, { useRef, useState } from "react";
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


function App() {
  const [active, setActive] = useState("Landing");

  const renderPage = () => {
    switch (active) {
      case "Dashboard":
        return <Dashboard onNavigate={setActive} />;

      case "Invoices":
        return <Invoices onNavigate={setActive} />;

      case "Upload Invoice":
        return <UploadInvoice />;

      case "Vendors":
        return <Vendors />;

      case "Purchase Orders":
        return <PurchaseOrders />;

      case "AI Risk Analysis":
        return <AIRiskAnalysis />;

      case "Approval Center":
        return <ApprovalCenter />;

      case "Payment Tracking":
        return <PaymentTracking />;

      case "Memory Center":
        return <MemoryCenter />;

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

  // Landing page without sidebar and topbar
  if (active === "Landing") {
  return <Landing onNavigate={setActive} />;
}

if (active === "Login") {
  return <Login onNavigate={setActive} />;
}

if (active === "Register") {
  return <Register onNavigate={setActive} />;
}

  // Existing main return continues below


  
return (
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
            className={`nav-item ${
              active === item.name ? "active" : ""
            }`}
            onClick={() => setActive(item.name)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.name}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="avatar">FA</div>
        <div>
          <strong>Finance Admin</strong>
          <span>Administrator</span>
        </div>
      </div>
    </aside>

    <main className="main-content">
      <header className="topbar">
        <div>
          <span className="breadcrumb">
            Workspace / {active}
          </span>
          <h2>{active}</h2>
        </div>

        <div className="topbar-right">
          <button className="icon-button" aria-label="Notifications">
            ♧
          </button>
          <div className="top-avatar">FA</div>
        </div>
      </header>

      <div className="page-content">
        {renderPage()}
      </div>
    </main>
  </div>
);
}

// =====================================
// DASHBOARD
// =====================================

function Dashboard({ onNavigate }) {
  const stats = [
    { title: "Total Invoices", value: "1,284", change: "+12.8%", icon: "▤", color: "blue" },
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
            <p className={stat.color === "red" ? "red-text" : "green-text"}>
              {stat.change}
            </p>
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
                {invoiceData.map((invoice) => (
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
            <div><h2>126</h2><p>Uploaded</p></div>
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

function Invoices({ onNavigate }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const records = [
    ...invoiceData,
    { id: "INV-2026-006", vendor: "Future Tech", date: "13 Dec 2026", amount: "₹55,000", status: "Approved" },
    { id: "INV-2026-007", vendor: "Office Mart", date: "12 Dec 2026", amount: "₹32,000", status: "Paid" },
  ];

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
        <div className="panel"><p>Pending</p><h2>{records.filter(i => i.status === "Pending").length}</h2></div>
        <div className="panel"><p>Approved</p><h2>{records.filter(i => i.status === "Approved").length}</h2></div>
        <div className="panel"><p>Paid</p><h2>{records.filter(i => i.status === "Paid").length}</h2></div>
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
// UPLOAD INVOICE
// =====================================

function UploadInvoice() {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const steps = [
    ["01", "Document Upload", "Securely upload invoice document"],
    ["02", "Data Extraction", "Read vendor and invoice details"],
    ["03", "Validation", "Check invoice information and totals"],
    ["04", "Risk Analysis", "Identify duplicate and suspicious invoices"],
    ["05", "Approval", "Send invoice for human review"],
  ];

  const validateFile = (file) => {
    setError("");
    setStatus("");
    setCompletedSteps([]);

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
  };

  const formatSize = (size) => {
    return size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleProcess = () => {
    if (!selectedFile || processing) return;

    setProcessing(true);
    setStatus("Preparing invoice for demo processing...");
    setCompletedSteps([]);

    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep += 1;
      setCompletedSteps((previous) => [...previous, currentStep]);

      if (currentStep >= steps.length) {
        clearInterval(timer);
        setProcessing(false);
        setStatus("Demo completed! Backend OCR and AI integration is pending.");
      }
    }, 700);
  };

  return (
    <div className="upload-page">
      <div className="upload-heading">
        <div>
          <h1>Upload Invoice</h1>
          <p>Upload your invoice and prepare it for AI-powered review.</p>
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
              validateFile(e.dataTransfer.files?.[0]);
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
            <span>Maximum file size: 10 MB</span>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              hidden
              onChange={(e) => {
                validateFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>

          {error && <div className="upload-error"><span>!</span>{error}</div>}

          {selectedFile && (
            <div className="selected-file">
              <div className="file-icon">
                {selectedFile.type === "application/pdf" ? "PDF" : "IMG"}
              </div>
              <div className="file-info">
                <strong>{selectedFile.name}</strong>
                <span>{formatSize(selectedFile.size)}</span>
              </div>
              <span className="file-ready">Ready</span>
              <button
                type="button"
                className="remove-file"
                disabled={processing}
                onClick={() => {
                  setSelectedFile(null);
                  setCompletedSteps([]);
                  setStatus("");
                  setError("");
                }}
              >
                Remove
              </button>
            </div>
          )}

          <button
            type="button"
            className="process-button"
            disabled={!selectedFile || processing}
            onClick={handleProcess}
          >
            {processing ? "Processing..." : "✦ Start AI Invoice Review"}
          </button>

          {status && (
            <div className="upload-success">
              <strong>{processing ? "Processing" : "Demo Status"}</strong>
              <p>{status}</p>
            </div>
          )}

          <div className="upload-security">
            <span>🔒</span>
            <p>
              This is currently a frontend demo. Actual backend upload,
              OCR and secure storage are not connected yet.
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
              const completed = completedSteps.includes(index + 1);
              const current = processing && completedSteps.length === index;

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
                </div>
              );
            })}
          </div>

          <div className="upload-info-footer">
            <span>✦</span>
            <div>
              <strong>Intelligent Invoice Review</strong>
              <p>OCR, validation, duplicate detection and risk assessment will run through the connected backend.</p>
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
          <div><h4>Automated Review</h4><p>Prepare invoices for extraction and validation.</p></div>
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
    {
      id: 1,
      name: "Tech Solutions Pvt Ltd",
      email: "accounts@techsolutions.in",
      phone: "+91 98765 43210",
      gstin: "29ABCDE1234F1Z5",
      address: "Hyderabad, Telangana",
      invoices: 24,
      pending: 45000,
      status: "Active",
    },
    {
      id: 2,
      name: "Global Supplies",
      email: "finance@globalsupplies.com",
      phone: "+91 98765 12345",
      gstin: "27FGHIJ5678K1Z2",
      address: "Mumbai, Maharashtra",
      invoices: 18,
      pending: 82500,
      status: "Active",
    },
    {
      id: 3,
      name: "ABC Enterprises",
      email: "abc.accounts@gmail.com",
      phone: "+91 99887 76655",
      gstin: "36KLMNO9012P1Z8",
      address: "Bengaluru, Karnataka",
      invoices: 12,
      pending: 26000,
      status: "Inactive",
    },
    {
      id: 4,
      name: "Digital Systems",
      email: "billing@digitalsystems.in",
      phone: "+91 91234 56780",
      gstin: "29PQRST3456U1Z4",
      address: "Chennai, Tamil Nadu",
      invoices: 31,
      pending: 63200,
      status: "Active",
    },
    {
      id: 5,
      name: "Smart Office Solutions",
      email: "support@smartoffice.in",
      phone: "+91 90000 12345",
      gstin: "36VWXYZ7890A1Z6",
      address: "Hyderabad, Telangana",
      invoices: 9,
      pending: 18500,
      status: "Active",
    },
  ]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    gstin: "",
    address: "",
  });

  const activeCount = vendors.filter(
    (vendor) => vendor.status === "Active"
  ).length;

  const inactiveCount = vendors.filter(
    (vendor) => vendor.status === "Inactive"
  ).length;

  const totalPending = vendors.reduce(
    (total, vendor) => total + vendor.pending,
    0
  );

  const filteredVendors = vendors.filter((vendor) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      vendor.name.toLowerCase().includes(searchText) ||
      vendor.email.toLowerCase().includes(searchText) ||
      vendor.gstin.toLowerCase().includes(searchText);

    const matchesFilter =
      filter === "All" || vendor.status === filter;

    return matchesSearch && matchesFilter;
  });

  const handleAddVendor = (e) => {
    e.preventDefault();

    const newVendor = {
      id: Date.now(),
      ...form,
      invoices: 0,
      pending: 0,
      status: "Active",
    };

    setVendors((previous) => [...previous, newVendor]);

    setForm({
      name: "",
      email: "",
      phone: "",
      gstin: "",
      address: "",
    });

    setShowForm(false);
  };

  const toggleVendorStatus = (id) => {
    setVendors((previous) =>
      previous.map((vendor) =>
        vendor.id === id
          ? {
              ...vendor,
              status:
                vendor.status === "Active" ? "Inactive" : "Active",
            }
          : vendor
      )
    );

    setSelected(null);
  };

  const formatAmount = (amount) =>
    "₹" + amount.toLocaleString("en-IN");

  return (
    <div className="vendors-page">

      {/* PAGE HEADING */}
      <div className="invoice-welcome">
        <div>
          <h1>Vendor Management</h1>
          <p>Manage your suppliers, vendor information and payable records.</p>
        </div>

        <button
          className="upload-button"
          onClick={() => setShowForm(true)}
        >
          ＋ Add New Vendor
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="vendor-summary">

        <div className="panel vendor-stat">
          <div className="vendor-stat-icon blue">♙</div>
          <p>Total Vendors</p>
          <h2>{vendors.length}</h2>
          <span>Registered suppliers</span>
        </div>

        <div className="panel vendor-stat">
          <div className="vendor-stat-icon green">✓</div>
          <p>Active Vendors</p>
          <h2>{activeCount}</h2>
          <span>Currently active</span>
        </div>

        <div className="panel vendor-stat">
          <div className="vendor-stat-icon orange">◷</div>
          <p>Inactive Vendors</p>
          <h2>{inactiveCount}</h2>
          <span>Currently inactive</span>
        </div>

        <div className="panel vendor-stat">
          <div className="vendor-stat-icon purple-bg">₹</div>
          <p>Total Pending Amount</p>
          <h2>{formatAmount(totalPending)}</h2>
          <span>Across all vendors</span>
        </div>

      </div>

      {/* VENDOR TABLE */}
      <div className="panel vendor-management-panel">

        <div className="panel-header">
          <div>
            <h3>All Vendors</h3>
            <p>View and manage your registered vendors.</p>
          </div>

          <span className="period-label">
            {filteredVendors.length} Vendors
          </span>
        </div>

        <div className="invoice-controls">

          <input
            className="invoice-search"
            type="text"
            placeholder="Search vendor name, email or GSTIN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="invoice-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Vendors</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

        </div>

        <div className="table-container">
          <table className="vendor-table">

            <thead>
              <tr>
                <th>VENDOR</th>
                <th>CONTACT</th>
                <th>GSTIN</th>
                <th>INVOICES</th>
                <th>PENDING AMOUNT</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredVendors.map((vendor) => (
                <tr key={vendor.id}>

                  <td>
                    <div className="vendor-name-cell">
                      <div className="vendor-avatar">
                        {vendor.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <strong>{vendor.name}</strong>
                        <span>{vendor.address}</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="vendor-contact">
                      <span>{vendor.email}</span>
                      <span>{vendor.phone}</span>
                    </div>
                  </td>

                  <td>{vendor.gstin}</td>

                  <td>
                    <strong>{vendor.invoices}</strong>
                  </td>

                  <td className="amount">
                    {formatAmount(vendor.pending)}
                  </td>

                  <td>
                    <span
                      className={`status ${
                        vendor.status === "Active"
                          ? "approved"
                          : "pending"
                      }`}
                    >
                      {vendor.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="view-button"
                      onClick={() => setSelected(vendor)}
                    >
                      View Details
                    </button>
                  </td>

                </tr>
              ))}

              {filteredVendors.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty-result">
                    No vendors found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* ADD VENDOR MODAL */}
      {showForm && (
        <div
          className="modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="invoice-modal vendor-form-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="panel-header">
              <div>
                <h3>Add New Vendor</h3>
                <p>Enter the vendor's business information.</p>
              </div>

              <button
                className="close-button"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddVendor}>

              <div className="vendor-form-group">
                <label>Vendor / Company Name *</label>
                <input
                  required
                  value={form.name}
                  placeholder="Enter company name"
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                />
              </div>

              <div className="vendor-form-group">
                <label>Email Address *</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  placeholder="company@example.com"
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                />
              </div>

              <div className="vendor-form-group">
                <label>Phone Number *</label>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  placeholder="Enter phone number"
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value })
                  }
                />
              </div>

              <div className="vendor-form-group">
                <label>GSTIN *</label>
                <input
                  required
                  value={form.gstin}
                  placeholder="Enter GSTIN"
                  onChange={(e) =>
                    setForm({ ...form, gstin: e.target.value.toUpperCase() })
                  }
                />
              </div>

              <div className="vendor-form-group">
                <label>Business Address *</label>
                <textarea
                  required
                  rows="3"
                  value={form.address}
                  placeholder="Enter business address"
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                />
              </div>

              <div className="vendor-form-actions">
                <button
                  type="button"
                  className="close-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="upload-button">
                  + Save Vendor
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* VENDOR DETAILS MODAL */}
      {selected && (
        <div
          className="modal-overlay"
          onClick={() => setSelected(null)}
        >
          <div
            className="invoice-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="panel-header">
              <div>
                <h3>Vendor Details</h3>
                <p>Vendor ID: VEN-{selected.id}</p>
              </div>

              <button
                className="close-button"
                onClick={() => setSelected(null)}
              >
                ✕
              </button>
            </div>

            <div className="vendor-detail-heading">
              <div className="vendor-detail-avatar">
                {selected.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3>{selected.name}</h3>
                <span className={`status ${
                  selected.status === "Active" ? "approved" : "pending"
                }`}>
                  {selected.status}
                </span>
              </div>
            </div>

            <div className="detail-row">
              <span>Email</span>
              <strong>{selected.email}</strong>
            </div>

            <div className="detail-row">
              <span>Phone</span>
              <strong>{selected.phone}</strong>
            </div>

            <div className="detail-row">
              <span>GSTIN</span>
              <strong>{selected.gstin}</strong>
            </div>

            <div className="detail-row">
              <span>Address</span>
              <strong>{selected.address}</strong>
            </div>

            <div className="detail-row">
              <span>Total Invoices</span>
              <strong>{selected.invoices}</strong>
            </div>

            <div className="detail-row">
              <span>Pending Amount</span>
              <strong>{formatAmount(selected.pending)}</strong>
            </div>

            <div className="vendor-form-actions">

              <button
                className="close-button"
                onClick={() => setSelected(null)}
              >
                Close
              </button>

              <button
                className="vendor-toggle-button"
                onClick={() => toggleVendorStatus(selected.id)}
              >
                {selected.status === "Active"
                  ? "Deactivate Vendor"
                  : "Activate Vendor"}
              </button>

            </div>

          </div>
        </div>
      )}

      <p className="demo-label">
        Frontend demo data · Backend database integration pending.
      </p>

    </div>
  );
}
// =====================================
// PURCHASE ORDERS MANAGEMENT
// =====================================

function PurchaseOrders() {
  const [orders, setOrders] = useState([
    {
      id: "PO-2026-001",
      vendor: "Tech Solutions Pvt Ltd",
      date: "18 Dec 2026",
      delivery: "28 Dec 2026",
      amount: 125000,
      items: 5,
      status: "Approved",
      description: "Computer systems and accessories",
    },
    {
      id: "PO-2026-002",
      vendor: "Global Supplies",
      date: "17 Dec 2026",
      delivery: "27 Dec 2026",
      amount: 85000,
      items: 8,
      status: "Pending",
      description: "Office stationery and supplies",
    },
    {
      id: "PO-2026-003",
      vendor: "ABC Enterprises",
      date: "16 Dec 2026",
      delivery: "25 Dec 2026",
      amount: 64000,
      items: 3,
      status: "Completed",
      description: "Electrical equipment",
    },
    {
      id: "PO-2026-004",
      vendor: "Digital Systems",
      date: "15 Dec 2026",
      delivery: "30 Dec 2026",
      amount: 210000,
      items: 6,
      status: "Approved",
      description: "IT infrastructure equipment",
    },
    {
      id: "PO-2026-005",
      vendor: "Smart Office Solutions",
      date: "14 Dec 2026",
      delivery: "24 Dec 2026",
      amount: 45000,
      items: 4,
      status: "Cancelled",
      description: "Office furniture",
    },
  ]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState(null);

  const [form, setForm] = useState({
    vendor: "",
    date: "2026-12-19",
    delivery: "",
    amount: "",
    items: "",
    description: "",
  });

  const totalValue = orders.reduce(
    (sum, order) => sum + order.amount,
    0
  );

  const pendingCount = orders.filter(
    (order) => order.status === "Pending"
  ).length;

  const approvedCount = orders.filter(
    (order) => order.status === "Approved"
  ).length;

  const filteredOrders = orders.filter((order) => {
    const text = search.toLowerCase();

    const matchesSearch =
      order.id.toLowerCase().includes(text) ||
      order.vendor.toLowerCase().includes(text);

    const matchesFilter =
      filter === "All" || order.status === filter;

    return matchesSearch && matchesFilter;
  });

  const formatAmount = (amount) =>
    "₹" + Number(amount).toLocaleString("en-IN");

  const addOrder = (e) => {
    e.preventDefault();

    const newOrder = {
      id: `PO-2026-${String(orders.length + 1).padStart(3, "0")}`,
      ...form,
      amount: Number(form.amount),
      items: Number(form.items),
      date: new Date(form.date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      delivery: new Date(form.delivery).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status: "Pending",
    };

    setOrders((previous) => [newOrder, ...previous]);

    setForm({
      vendor: "",
      date: "2026-12-19",
      delivery: "",
      amount: "",
      items: "",
      description: "",
    });

    setShowForm(false);
  };

  const updateStatus = (id, status) => {
    setOrders((previous) =>
      previous.map((order) =>
        order.id === id ? { ...order, status } : order
      )
    );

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

      {/* HEADER */}
      <div className="invoice-welcome">
        <div>
          <h1>Purchase Orders</h1>
          <p>Create, track and manage your purchase orders.</p>
        </div>

        <button
          className="upload-button"
          onClick={() => setShowForm(true)}
        >
          ＋ Create Purchase Order
        </button>
      </div>

      {/* SUMMARY */}
      <div className="po-summary">

        <div className="panel po-stat">
          <div className="po-stat-icon blue">▣</div>
          <p>Total Orders</p>
          <h2>{orders.length}</h2>
          <span>All purchase orders</span>
        </div>

        <div className="panel po-stat">
          <div className="po-stat-icon orange">◷</div>
          <p>Pending Orders</p>
          <h2>{pendingCount}</h2>
          <span>Awaiting approval</span>
        </div>

        <div className="panel po-stat">
          <div className="po-stat-icon green">✓</div>
          <p>Approved Orders</p>
          <h2>{approvedCount}</h2>
          <span>Ready for processing</span>
        </div>

        <div className="panel po-stat">
          <div className="po-stat-icon purple-bg">₹</div>
          <p>Total Order Value</p>
          <h2>{formatAmount(totalValue)}</h2>
          <span>Across all orders</span>
        </div>

      </div>

      {/* TABLE */}
      <div className="panel po-management-panel">

        <div className="panel-header">
          <div>
            <h3>All Purchase Orders</h3>
            <p>Monitor purchase order status and vendor details.</p>
          </div>

          <span className="period-label">
            {filteredOrders.length} Orders
          </span>
        </div>

        <div className="invoice-controls">

          <input
            className="invoice-search"
            placeholder="Search PO ID or vendor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="invoice-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

        </div>

        <div className="table-container">
          <table className="po-table">

            <thead>
              <tr>
                <th>PO NUMBER</th>
                <th>VENDOR</th>
                <th>ORDER DATE</th>
                <th>DELIVERY DATE</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>

                  <td className="invoice-id">{order.id}</td>
                  <td>{order.vendor}</td>
                  <td>{order.date}</td>
                  <td>{order.delivery}</td>
                  <td className="amount">{formatAmount(order.amount)}</td>

                  <td>
                    <span className={`status ${statusClass(order.status)}`}>
                      {order.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="view-button"
                      onClick={() => setSelected(order)}
                    >
                      View Details
                    </button>
                  </td>

                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty-result">
                    No purchase orders found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE PO MODAL */}
      {showForm && (
        <div
          className="modal-overlay"
          onClick={() => setShowForm(false)}
        >
          <div
            className="invoice-modal po-form-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="panel-header">
              <div>
                <h3>Create Purchase Order</h3>
                <p>Enter purchase order information.</p>
              </div>

              <button
                className="close-button"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={addOrder}>

              <div className="po-form-group">
                <label>Vendor Name *</label>
                <input
                  required
                  value={form.vendor}
                  placeholder="Enter vendor name"
                  onChange={(e) =>
                    setForm({ ...form, vendor: e.target.value })
                  }
                />
              </div>

              <div className="po-form-grid">

                <div className="po-form-group">
                  <label>Order Date *</label>
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm({ ...form, date: e.target.value })
                    }
                  />
                </div>

                <div className="po-form-group">
                  <label>Expected Delivery *</label>
                  <input
                    required
                    type="date"
                    min={form.date}
                    value={form.delivery}
                    onChange={(e) =>
                      setForm({ ...form, delivery: e.target.value })
                    }
                  />
                </div>

              </div>

              <div className="po-form-grid">

                <div className="po-form-group">
                  <label>Total Amount (₹) *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.amount}
                    placeholder="Enter amount"
                    onChange={(e) =>
                      setForm({ ...form, amount: e.target.value })
                    }
                  />
                </div>

                <div className="po-form-group">
                  <label>Number of Items *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.items}
                    placeholder="Enter quantity"
                    onChange={(e) =>
                      setForm({ ...form, items: e.target.value })
                    }
                  />
                </div>

              </div>

              <div className="po-form-group">
                <label>Order Description *</label>
                <textarea
                  required
                  rows="3"
                  value={form.description}
                  placeholder="Describe the products or services..."
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>

              <div className="vendor-form-actions">

                <button
                  type="button"
                  className="close-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="upload-button">
                  + Create Order
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* DETAILS MODAL */}
      {selected && (
        <div
          className="modal-overlay"
          onClick={() => setSelected(null)}
        >
          <div
            className="invoice-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="panel-header">
              <div>
                <h3>Purchase Order Details</h3>
                <p>{selected.id}</p>
              </div>

              <button
                className="close-button"
                onClick={() => setSelected(null)}
              >
                ✕
              </button>
            </div>

            <div className="detail-row">
              <span>Vendor</span>
              <strong>{selected.vendor}</strong>
            </div>

            <div className="detail-row">
              <span>Order Date</span>
              <strong>{selected.date}</strong>
            </div>

            <div className="detail-row">
              <span>Delivery Date</span>
              <strong>{selected.delivery}</strong>
            </div>

            <div className="detail-row">
              <span>Amount</span>
              <strong>{formatAmount(selected.amount)}</strong>
            </div>

            <div className="detail-row">
              <span>Items</span>
              <strong>{selected.items}</strong>
            </div>

            <div className="detail-row">
              <span>Description</span>
              <strong>{selected.description}</strong>
            </div>

            <div className="detail-row">
              <span>Status</span>
              <strong>{selected.status}</strong>
            </div>

            {selected.status !== "Completed" &&
              selected.status !== "Cancelled" && (
                <div className="po-status-actions">

                  <button
                    className="po-cancel-button"
                    onClick={() =>
                      updateStatus(selected.id, "Cancelled")
                    }
                  >
                    Cancel Order
                  </button>

                  {selected.status === "Pending" && (
                    <button
                      className="upload-button"
                      onClick={() =>
                        updateStatus(selected.id, "Approved")
                      }
                    >
                      ✓ Approve Order
                    </button>
                  )}

                  {selected.status === "Approved" && (
                    <button
                      className="upload-button"
                      onClick={() =>
                        updateStatus(selected.id, "Completed")
                      }
                    >
                      ✓ Mark Completed
                    </button>
                  )}

                </div>
              )}

          </div>
        </div>
      )}

      <p className="demo-label">
        Frontend demo data · Backend database and PO matching integration pending.
      </p>

    </div>
  );
}
function AIRiskAnalysis() {
  const [risks, setRisks] = useState([
    {
      id: "INV-2026-001",
      vendor: "Tech Solutions Pvt Ltd",
      issue: "Duplicate Invoice",
      description: "A similar invoice number and amount already exists.",
      amount: 125000,
      risk: "High",
      date: "2026-12-18",
      recommendation: "Verify the original invoice before approving this payment.",
      reviewed: false,
    },
    {
      id: "INV-2026-002",
      vendor: "Global Supplies",
      issue: "Amount Mismatch",
      description: "Invoice amount does not match the purchase order amount.",
      amount: 85000,
      risk: "High",
      date: "2026-12-17",
      recommendation: "Compare invoice line items with the purchase order.",
      reviewed: false,
    },
    {
      id: "INV-2026-003",
      vendor: "ABC Enterprises",
      issue: "Missing Information",
      description: "GSTIN or invoice date is missing from the invoice.",
      amount: 64000,
      risk: "Medium",
      date: "2026-12-16",
      recommendation: "Request a corrected invoice from the vendor.",
      reviewed: false,
    },
    {
      id: "INV-2026-004",
      vendor: "Digital Systems",
      issue: "Unusual Invoice Amount",
      description: "Invoice amount is higher than the vendor's usual billing pattern.",
      amount: 210000,
      risk: "Medium",
      date: "2026-12-15",
      recommendation: "Review previous invoices and confirm the billed amount.",
      reviewed: false,
    },
    {
      id: "INV-2026-005",
      vendor: "Smart Office Solutions",
      issue: "Vendor Verification",
      description: "Vendor details need verification before payment processing.",
      amount: 45000,
      risk: "Low",
      date: "2026-12-14",
      recommendation: "Confirm vendor registration and bank details.",
      reviewed: false,
    },
  ]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedRisk, setSelectedRisk] = useState(null);

  const filteredRisks = risks.filter((risk) => {
    const matchesSearch =
      risk.id.toLowerCase().includes(search.toLowerCase()) ||
      risk.vendor.toLowerCase().includes(search.toLowerCase()) ||
      risk.issue.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "All" || risk.risk === filter;

    return matchesSearch && matchesFilter;
  });

  const highCount = risks.filter((r) => r.risk === "High").length;
  const mediumCount = risks.filter((r) => r.risk === "Medium").length;
  const lowCount = risks.filter((r) => r.risk === "Low").length;
  const reviewedCount = risks.filter((r) => r.reviewed).length;

  const markReviewed = (id) => {
    setRisks((prev) =>
      prev.map((risk) =>
        risk.id === id ? { ...risk, reviewed: true } : risk
      )
    );

    setSelectedRisk(null);
  };

  const formatAmount = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="risk-page">
      <div className="invoice-welcome">
        <div>
          <span className="period-label">INTELLIGENT MONITORING</span>
          <h1>AI Risk Analysis</h1>
          <p>
            Identify suspicious invoices, payment mismatches and potential
            financial risks.
          </p>
        </div>

        <div className="risk-ai-label">
          <span>✦</span> AI Risk Monitor
        </div>
      </div>

      <div className="risk-summary">
        <div className="risk-stat">
          <div className="risk-stat-top">
            <span>Total Issues</span>
            <span className="risk-stat-icon">◈</span>
          </div>
          <h2>{risks.length}</h2>
          <p>Detected risk alerts</p>
        </div>

        <div className="risk-stat">
          <div className="risk-stat-top">
            <span>High Risk</span>
            <span className="risk-stat-icon high-icon">!</span>
          </div>
          <h2>{highCount}</h2>
          <p>Requires immediate review</p>
        </div>

        <div className="risk-stat">
          <div className="risk-stat-top">
            <span>Medium Risk</span>
            <span className="risk-stat-icon medium-icon">△</span>
          </div>
          <h2>{mediumCount}</h2>
          <p>Needs verification</p>
        </div>

        <div className="risk-stat">
          <div className="risk-stat-top">
            <span>Low Risk</span>
            <span className="risk-stat-icon low-icon">✓</span>
          </div>
          <h2>{lowCount}</h2>
          <p>For routine checking</p>
        </div>
      </div>

      <div className="risk-overview-grid">
        <div className="panel risk-overview-card">
          <div className="risk-section-heading">
            <div>
              <h3>Risk Distribution</h3>
              <p>Current invoice risk breakdown</p>
            </div>
            <span className="risk-heading-icon">◉</span>
          </div>

          <div className="risk-distribution">
            <div className="risk-distribution-row">
              <div>
                <span className="risk-dot high-dot"></span>
                High Risk
              </div>
              <strong>{highCount}</strong>
            </div>
            <div className="risk-progress">
              <div
                className="risk-progress-fill high-fill"
                style={{
                  width: `${risks.length ? (highCount / risks.length) * 100 : 0}%`,
                }}
              ></div>
            </div>

            <div className="risk-distribution-row">
              <div>
                <span className="risk-dot medium-dot"></span>
                Medium Risk
              </div>
              <strong>{mediumCount}</strong>
            </div>
            <div className="risk-progress">
              <div
                className="risk-progress-fill medium-fill"
                style={{
                  width: `${risks.length ? (mediumCount / risks.length) * 100 : 0}%`,
                }}
              ></div>
            </div>

            <div className="risk-distribution-row">
              <div>
                <span className="risk-dot low-dot"></span>
                Low Risk
              </div>
              <strong>{lowCount}</strong>
            </div>
            <div className="risk-progress">
              <div
                className="risk-progress-fill low-fill"
                style={{
                  width: `${risks.length ? (lowCount / risks.length) * 100 : 0}%`,
                }}
              ></div>
            </div>
          </div>
        </div>

        <div className="panel risk-review-card">
          <div className="risk-section-heading">
            <div>
              <h3>Review Progress</h3>
              <p>Risk alerts reviewed by your team</p>
            </div>
            <span className="risk-heading-icon">✓</span>
          </div>

          <div className="risk-review-number">
            {reviewedCount}
            <span> / {risks.length}</span>
          </div>

          <div className="risk-progress review-progress">
            <div
              className="risk-progress-fill reviewed-fill"
              style={{
                width: `${risks.length ? (reviewedCount / risks.length) * 100 : 0}%`,
              }}
            ></div>
          </div>

          <p className="risk-review-caption">
            {risks.length - reviewedCount} alerts remaining to review
          </p>
        </div>
      </div>

      <div className="panel risk-management-panel">
        <div className="risk-table-heading">
          <div>
            <h3>Detected Risk Alerts</h3>
            <p>Review and manage invoice risk findings</p>
          </div>
          <span className="risk-alert-count">{filteredRisks.length} alerts</span>
        </div>

        <div className="invoice-controls">
          <div className="invoice-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search invoice, vendor or issue..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="invoice-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Risk Levels</option>
            <option value="High">High Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="Low">Low Risk</option>
          </select>
        </div>

        <div className="risk-table-wrapper">
          <table className="risk-table">
            <thead>
              <tr>
                <th>INVOICE</th>
                <th>VENDOR</th>
                <th>RISK TYPE</th>
                <th>AMOUNT</th>
                <th>RISK LEVEL</th>
                <th>REVIEW STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredRisks.map((risk) => (
                <tr key={risk.id}>
                  <td>
                    <strong>{risk.id}</strong>
                    <small>{risk.date}</small>
                  </td>
                  <td>{risk.vendor}</td>
                  <td>{risk.issue}</td>
                  <td>{formatAmount(risk.amount)}</td>
                  <td>
                    <span className={`risk-level ${risk.risk.toLowerCase()}`}>
                      {risk.risk}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`risk-review-status ${
                        risk.reviewed ? "reviewed" : "not-reviewed"
                      }`}
                    >
                      {risk.reviewed ? "Reviewed" : "Pending"}
                    </span>
                  </td>
                  <td>
                    <button
                      className="risk-view-button"
                      onClick={() => setSelectedRisk(risk)}
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredRisks.length === 0 && (
            <div className="risk-empty-state">
              <span>⌕</span>
              <h3>No risk alerts found</h3>
              <p>Try changing your search or risk filter.</p>
            </div>
          )}
        </div>
      </div>

      <div className="risk-demo-note">
        <span>✦</span>
        <div>
          <strong>AI Analysis Demo</strong>
          <p>
            These are sample risk alerts for frontend demonstration. Live
            invoice analysis using Groq and Hindsight will be connected through
            the backend.
          </p>
        </div>
      </div>

      {selectedRisk && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedRisk(null)}
        >
          <div
            className="invoice-modal risk-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="risk-modal-heading">
              <div>
                <span className="period-label">AI RISK REPORT</span>
                <h2>{selectedRisk.id}</h2>
              </div>
              <button
                className="modal-close"
                onClick={() => setSelectedRisk(null)}
              >
                ×
              </button>
            </div>

            <div className="risk-modal-level">
              <span className={`risk-level ${selectedRisk.risk.toLowerCase()}`}>
                {selectedRisk.risk} Risk
              </span>
              <span className="risk-modal-date">{selectedRisk.date}</span>
            </div>

            <div className="risk-detail-block">
              <span>Vendor</span>
              <strong>{selectedRisk.vendor}</strong>
            </div>

            <div className="risk-detail-block">
              <span>Detected Issue</span>
              <strong>{selectedRisk.issue}</strong>
              <p>{selectedRisk.description}</p>
            </div>

            <div className="risk-detail-block">
              <span>Invoice Amount</span>
              <strong>{formatAmount(selectedRisk.amount)}</strong>
            </div>

            <div className="risk-recommendation">
              <strong>✦ Recommended Action</strong>
              <p>{selectedRisk.recommendation}</p>
            </div>

            <div className="risk-modal-actions">
              <button
                className="risk-secondary-button"
                onClick={() => setSelectedRisk(null)}
              >
                Close
              </button>
              <button
                className="upload-button"
                onClick={() => markReviewed(selectedRisk.id)}
                disabled={selectedRisk.reviewed}
              >
                {selectedRisk.reviewed ? "Already Reviewed" : "Mark as Reviewed"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ApprovalCenter() {
  const [approvals, setApprovals] = useState([
    {
      id: "INV-2026-001",
      vendor: "Tech Solutions Pvt Ltd",
      amount: 125000,
      date: "2026-12-18",
      dueDate: "2026-12-28",
      department: "IT Department",
      priority: "High",
      status: "Pending",
      description: "Purchase of computer equipment and accessories.",
    },
    {
      id: "INV-2026-002",
      vendor: "Global Supplies",
      amount: 85000,
      date: "2026-12-17",
      dueDate: "2026-12-30",
      department: "Operations",
      priority: "Medium",
      status: "Pending",
      description: "Office supplies and consumables.",
    },
    {
      id: "INV-2026-003",
      vendor: "ABC Enterprises",
      amount: 64000,
      date: "2026-12-16",
      dueDate: "2026-12-25",
      department: "Finance",
      priority: "Low",
      status: "Approved",
      description: "Business service invoice.",
    },
    {
      id: "INV-2026-004",
      vendor: "Digital Systems",
      amount: 210000,
      date: "2026-12-15",
      dueDate: "2026-12-27",
      department: "IT Department",
      priority: "High",
      status: "Pending",
      description: "Software infrastructure and licensing.",
    },
    {
      id: "INV-2026-005",
      vendor: "Smart Office Solutions",
      amount: 45000,
      date: "2026-12-14",
      dueDate: "2026-12-24",
      department: "Administration",
      priority: "Low",
      status: "Rejected",
      description: "Furniture and office accessories.",
    },
  ]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const [remarks, setRemarks] = useState("");

  const formatAmount = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const pending = approvals.filter((a) => a.status === "Pending");
  const approved = approvals.filter((a) => a.status === "Approved");
  const rejected = approvals.filter((a) => a.status === "Rejected");

  const filteredApprovals = approvals.filter((item) => {
    const matchesSearch =
      item.id.toLowerCase().includes(search.toLowerCase()) ||
      item.vendor.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "All" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  const updateStatus = (id, status) => {
    setApprovals((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              remarks: remarks.trim(),
              actionDate: new Date().toLocaleDateString("en-IN"),
            }
          : item
      )
    );

    setSelected(null);
    setRemarks("");
  };

  const requestChanges = (id) => {
    setApprovals((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: "Changes Requested",
              remarks: remarks.trim(),
              actionDate: new Date().toLocaleDateString("en-IN"),
            }
          : item
      )
    );

    setSelected(null);
    setRemarks("");
  };

  return (
    <div className="approval-page">
      <div className="invoice-welcome">
        <div>
          <span className="period-label">FINANCIAL CONTROL CENTER</span>
          <h1>Approval Center</h1>
          <p>
            Review invoices, manage approval decisions and maintain a clear
            financial audit trail.
          </p>
        </div>

        <div className="approval-header-label">
          <span>✓</span> Approval Workspace
        </div>
      </div>

      <div className="approval-summary">
        <div className="approval-stat">
          <div className="approval-stat-top">
            <span>Total Requests</span>
            <span className="approval-icon">▤</span>
          </div>
          <h2>{approvals.length}</h2>
          <p>All invoice requests</p>
        </div>

        <div className="approval-stat">
          <div className="approval-stat-top">
            <span>Pending</span>
            <span className="approval-icon pending-icon">◷</span>
          </div>
          <h2>{pending.length}</h2>
          <p>Awaiting decision</p>
        </div>

        <div className="approval-stat">
          <div className="approval-stat-top">
            <span>Approved</span>
            <span className="approval-icon approved-icon">✓</span>
          </div>
          <h2>{approved.length}</h2>
          <p>Successfully approved</p>
        </div>

        <div className="approval-stat">
          <div className="approval-stat-top">
            <span>Rejected</span>
            <span className="approval-icon rejected-icon">×</span>
          </div>
          <h2>{rejected.length}</h2>
          <p>Rejected requests</p>
        </div>
      </div>

      <div className="panel approval-panel">
        <div className="approval-panel-heading">
          <div>
            <h3>Invoice Approval Requests</h3>
            <p>Review and take action on submitted invoices.</p>
          </div>
          <span className="approval-count">
            {pending.length} Pending
          </span>
        </div>

        <div className="invoice-controls">
          <div className="invoice-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search invoice or vendor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="invoice-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Changes Requested">Changes Requested</option>
          </select>
        </div>

        <div className="approval-table-wrapper">
          <table className="approval-table">
            <thead>
              <tr>
                <th>INVOICE</th>
                <th>VENDOR</th>
                <th>DEPARTMENT</th>
                <th>AMOUNT</th>
                <th>PRIORITY</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredApprovals.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.id}</strong>
                    <small>{item.date}</small>
                  </td>
                  <td>{item.vendor}</td>
                  <td>{item.department}</td>
                  <td className="approval-amount">
                    {formatAmount(item.amount)}
                  </td>
                  <td>
                    <span
                      className={`approval-priority ${item.priority.toLowerCase()}`}
                    >
                      {item.priority}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`approval-status ${item.status
                        .toLowerCase()
                        .replaceAll(" ", "-")}`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="approval-review-button"
                      onClick={() => {
                        setSelected(item);
                        setRemarks(item.remarks || "");
                      }}
                    >
                      {item.status === "Pending" ? "Review" : "View"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredApprovals.length === 0 && (
            <div className="approval-empty">
              <span>⌕</span>
              <h3>No approval requests found</h3>
              <p>Try another search or status filter.</p>
            </div>
          )}
        </div>
      </div>

      <div className="approval-info-note">
        <span>ⓘ</span>
        <div>
          <strong>Approval Workflow</strong>
          <p>
            Review the invoice details before making a decision. Approved
            invoices can move to payment tracking after backend integration.
          </p>
        </div>
      </div>

      {selected && (
        <div
          className="modal-overlay"
          onClick={() => setSelected(null)}
        >
          <div
            className="invoice-modal approval-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="approval-modal-heading">
              <div>
                <span className="period-label">INVOICE REVIEW</span>
                <h2>{selected.id}</h2>
              </div>
              <button
                className="modal-close"
                onClick={() => setSelected(null)}
              >
                ×
              </button>
            </div>

            <div className="approval-modal-status">
              <span
                className={`approval-status ${selected.status
                  .toLowerCase()
                  .replaceAll(" ", "-")}`}
              >
                {selected.status}
              </span>
              <span
                className={`approval-priority ${selected.priority.toLowerCase()}`}
              >
                {selected.priority} Priority
              </span>
            </div>

            <div className="approval-detail-grid">
              <div>
                <span>Vendor</span>
                <strong>{selected.vendor}</strong>
              </div>
              <div>
                <span>Invoice Amount</span>
                <strong>{formatAmount(selected.amount)}</strong>
              </div>
              <div>
                <span>Invoice Date</span>
                <strong>{selected.date}</strong>
              </div>
              <div>
                <span>Due Date</span>
                <strong>{selected.dueDate}</strong>
              </div>
              <div>
                <span>Department</span>
                <strong>{selected.department}</strong>
              </div>
              <div>
                <span>Priority</span>
                <strong>{selected.priority}</strong>
              </div>
            </div>

            <div className="approval-description">
              <span>Description</span>
              <p>{selected.description}</p>
            </div>

            {selected.remarks && (
              <div className="approval-description">
                <span>Previous Remarks</span>
                <p>{selected.remarks}</p>
              </div>
            )}

            {selected.status === "Pending" ? (
              <>
                <div className="approval-remarks">
                  <label htmlFor="approval-remarks">Review Remarks</label>
                  <textarea
                    id="approval-remarks"
                    rows="3"
                    placeholder="Add your review comments..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>

                <div className="approval-actions">
                  <button
                    className="approval-reject-button"
                    onClick={() => updateStatus(selected.id, "Rejected")}
                  >
                    Reject
                  </button>

                  <button
                    className="approval-changes-button"
                    onClick={() => requestChanges(selected.id)}
                  >
                    Request Changes
                  </button>

                  <button
                    className="approval-approve-button"
                    onClick={() => updateStatus(selected.id, "Approved")}
                  >
                    ✓ Approve
                  </button>
                </div>
              </>
            ) : (
              <div className="approval-actions">
                <button
                  className="risk-secondary-button"
                  onClick={() => setSelected(null)}
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function MemoryCenter() {
  const [memories, setMemories] = useState([
    {
      id: 1,
      title: "Vendor Payment Behavior",
      category: "Vendor History",
      vendor: "Tech Solutions Pvt Ltd",
      description:
        "This vendor has a history of submitting invoices with consistent payment terms. Previous records show payments were generally completed within the agreed period.",
      insight: "Regular payment pattern observed.",
      date: "2026-12-18",
      importance: "High",
      source: "Vendor Records",
    },
    {
      id: 2,
      title: "Duplicate Invoice Pattern",
      category: "Risk Pattern",
      vendor: "Global Supplies",
      description:
        "A previous invoice from this vendor had a similar invoice number and amount. Future invoices should be checked against historical records.",
      insight: "Check invoice number and amount before approval.",
      date: "2026-12-17",
      importance: "High",
      source: "Risk Analysis",
    },
    {
      id: 3,
      title: "Previous Approval Decision",
      category: "Approval History",
      vendor: "ABC Enterprises",
      description:
        "A previous invoice was approved after the invoice amount and purchase order details were verified.",
      insight: "PO matching is important for this vendor.",
      date: "2026-12-16",
      importance: "Medium",
      source: "Approval Center",
    },
    {
      id: 4,
      title: "Payment Delay Observation",
      category: "Payment History",
      vendor: "Digital Systems",
      description:
        "Historical payment records indicate that this vendor's invoices may require additional follow-up before the due date.",
      insight: "Monitor upcoming due dates.",
      date: "2026-12-15",
      importance: "Medium",
      source: "Payment Tracking",
    },
    {
      id: 5,
      title: "Missing GST Details",
      category: "Risk Pattern",
      vendor: "Smart Office Solutions",
      description:
        "A previous invoice record was flagged because GST details were incomplete. Verify tax information in future submissions.",
      insight: "Validate GSTIN and tax fields.",
      date: "2026-12-14",
      importance: "High",
      source: "Invoice Validation",
    },
    {
      id: 6,
      title: "Vendor Purchase Preference",
      category: "Vendor History",
      vendor: "ABC Enterprises",
      description:
        "Previous purchase records indicate recurring business service invoices from this vendor.",
      insight: "Compare new service invoices with previous records.",
      date: "2026-12-12",
      importance: "Low",
      source: "Invoice Records",
    },
  ]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMemory, setNewMemory] = useState({
    title: "",
    category: "Vendor History",
    vendor: "",
    description: "",
    importance: "Medium",
  });

  const categories = [
    "All",
    "Vendor History",
    "Risk Pattern",
    "Approval History",
    "Payment History",
  ];

  const filteredMemories = memories.filter((memory) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      memory.title.toLowerCase().includes(searchText) ||
      memory.vendor.toLowerCase().includes(searchText) ||
      memory.description.toLowerCase().includes(searchText) ||
      memory.category.toLowerCase().includes(searchText);

    const matchesCategory =
      category === "All" || memory.category === category;

    return matchesSearch && matchesCategory;
  });

  const highImportance = memories.filter(
    (memory) => memory.importance === "High"
  ).length;

  const addMemory = (e) => {
    e.preventDefault();

    if (
      !newMemory.title.trim() ||
      !newMemory.vendor.trim() ||
      !newMemory.description.trim()
    ) {
      return;
    }

    const memory = {
      ...newMemory,
      id: Date.now(),
      insight: "Manually added memory. AI reflection is pending backend integration.",
      date: new Date().toISOString().slice(0, 10),
      source: "Manual Entry",
    };

    setMemories((prev) => [memory, ...prev]);

    setNewMemory({
      title: "",
      category: "Vendor History",
      vendor: "",
      description: "",
      importance: "Medium",
    });

    setShowAddForm(false);
  };

  const deleteMemory = (id) => {
    setMemories((prev) => prev.filter((memory) => memory.id !== id));
    setSelectedMemory(null);
  };

  const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="memory-page">
      <div className="invoice-welcome">
        <div>
          <span className="period-label">HINDSIGHT MEMORY SYSTEM</span>
          <h1>Memory Center</h1>
          <p>
            Explore historical context, vendor behavior and insights used
            to support intelligent invoice decisions.
          </p>
        </div>

        <button
          className="memory-add-button"
          onClick={() => setShowAddForm(true)}
        >
          + Add Memory
        </button>
      </div>

      <div className="memory-hero">
        <div className="memory-hero-content">
          <div className="memory-hero-icon">◉</div>
          <div>
            <span className="memory-hero-label">AI CONTEXTUAL MEMORY</span>
            <h2>Remember. Learn. Improve.</h2>
            <p>
              Historical business context helps the AI agent make more
              informed decisions during invoice processing.
            </p>
          </div>
        </div>

        <div className="memory-system-status">
          <span className="memory-status-dot"></span>
          <span>Demo Memory Data</span>
        </div>
      </div>

      <div className="memory-summary">
        <div className="memory-stat">
          <div className="memory-stat-top">
            <span>Total Memories</span>
            <span className="memory-stat-icon">◉</span>
          </div>
          <h2>{memories.length}</h2>
          <p>Stored context records</p>
        </div>

        <div className="memory-stat">
          <div className="memory-stat-top">
            <span>Vendor Memories</span>
            <span className="memory-stat-icon vendor-memory-icon">♙</span>
          </div>
          <h2>
            {memories.filter((m) => m.category === "Vendor History").length}
          </h2>
          <p>Vendor-related context</p>
        </div>

        <div className="memory-stat">
          <div className="memory-stat-top">
            <span>Risk Memories</span>
            <span className="memory-stat-icon risk-memory-icon">!</span>
          </div>
          <h2>
            {memories.filter((m) => m.category === "Risk Pattern").length}
          </h2>
          <p>Historical risk patterns</p>
        </div>

        <div className="memory-stat">
          <div className="memory-stat-top">
            <span>High Importance</span>
            <span className="memory-stat-icon high-memory-icon">★</span>
          </div>
          <h2>{highImportance}</h2>
          <p>Important context records</p>
        </div>
      </div>

      <div className="memory-section-heading">
        <div>
          <h3>Memory Insights</h3>
          <p>Context that can help guide future invoice decisions.</p>
        </div>
      </div>

      <div className="memory-insights-grid">
        <div className="memory-insight-card">
          <span className="memory-insight-icon purple">◈</span>
          <div>
            <strong>Vendor Intelligence</strong>
            <p>Use historical vendor records to understand recurring behavior.</p>
          </div>
        </div>

        <div className="memory-insight-card">
          <span className="memory-insight-icon orange">!</span>
          <div>
            <strong>Risk Context</strong>
            <p>Compare new invoice issues with previously observed risk patterns.</p>
          </div>
        </div>

        <div className="memory-insight-card">
          <span className="memory-insight-icon green">✓</span>
          <div>
            <strong>Decision History</strong>
            <p>Use previous approval outcomes as supporting context.</p>
          </div>
        </div>
      </div>

      <div className="panel memory-management-panel">
        <div className="memory-panel-heading">
          <div>
            <h3>Stored Memories</h3>
            <p>Search and explore historical context records.</p>
          </div>
          <span className="memory-record-count">
            {filteredMemories.length} Memories
          </span>
        </div>

        <div className="memory-controls">
          <div className="invoice-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search memories, vendors or insights..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="invoice-filter"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>
        </div>

        <div className="memory-list">
          {filteredMemories.map((memory) => (
            <div className="memory-item" key={memory.id}>
              <div className="memory-item-icon">
                {memory.category === "Vendor History"
                  ? "♙"
                  : memory.category === "Risk Pattern"
                  ? "!"
                  : memory.category === "Approval History"
                  ? "✓"
                  : "₹"}
              </div>

              <div className="memory-item-content">
                <div className="memory-item-top">
                  <h4>{memory.title}</h4>
                  <span
                    className={`memory-importance ${memory.importance.toLowerCase()}`}
                  >
                    {memory.importance} Importance
                  </span>
                </div>

                <p className="memory-vendor-name">{memory.vendor}</p>
                <p className="memory-description">{memory.description}</p>

                <div className="memory-item-footer">
                  <span>{memory.category}</span>
                  <span>{formatDate(memory.date)}</span>
                  <span>Source: {memory.source}</span>
                </div>
              </div>

              <button
                className="memory-view-button"
                onClick={() => setSelectedMemory(memory)}
              >
                View
              </button>
            </div>
          ))}

          {filteredMemories.length === 0 && (
            <div className="memory-empty">
              <span>◉</span>
              <h3>No memories found</h3>
              <p>Try a different search term or category.</p>
            </div>
          )}
        </div>
      </div>

      <div className="memory-architecture">
        <div className="memory-architecture-heading">
          <span>✦</span>
          <div>
            <h3>How Hindsight Fits Into FINANCE AI</h3>
            <p>
              The intended memory workflow for the Accounts Payable agent.
            </p>
          </div>
        </div>

        <div className="memory-flow">
          <div className="memory-flow-step">
            <span>01</span>
            <strong>Invoice Activity</strong>
            <p>Invoice, vendor and approval events</p>
          </div>
          <div className="memory-flow-arrow">→</div>
          <div className="memory-flow-step">
            <span>02</span>
            <strong>Hindsight</strong>
            <p>Retain and retrieve contextual memories</p>
          </div>
          <div className="memory-flow-arrow">→</div>
          <div className="memory-flow-step">
            <span>03</span>
            <strong>AI Reasoning</strong>
            <p>Use relevant history during analysis</p>
          </div>
          <div className="memory-flow-arrow">→</div>
          <div className="memory-flow-step">
            <span>04</span>
            <strong>Better Decisions</strong>
            <p>Support risk checks and approvals</p>
          </div>
        </div>
      </div>

      <div className="memory-demo-note">
        <span>ⓘ</span>
        <div>
          <strong>Hindsight Integration Status</strong>
          <p>
            This page currently uses sample frontend data. Actual Hindsight
            retain, recall and reflect operations must be connected through
            the backend. Adding a memory here does not yet save it to Hindsight.
          </p>
        </div>
      </div>

      {selectedMemory && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedMemory(null)}
        >
          <div
            className="invoice-modal memory-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="memory-modal-heading">
              <div>
                <span className="period-label">MEMORY DETAILS</span>
                <h2>{selectedMemory.title}</h2>
              </div>
              <button
                className="modal-close"
                onClick={() => setSelectedMemory(null)}
              >
                ×
              </button>
            </div>

            <div className="memory-modal-tags">
              <span className="memory-category-tag">
                {selectedMemory.category}
              </span>
              <span
                className={`memory-importance ${selectedMemory.importance.toLowerCase()}`}
              >
                {selectedMemory.importance} Importance
              </span>
            </div>

            <div className="memory-detail-row">
              <span>Vendor</span>
              <strong>{selectedMemory.vendor}</strong>
            </div>

            <div className="memory-detail-row">
              <span>Description</span>
              <p>{selectedMemory.description}</p>
            </div>

            <div className="memory-detail-row">
              <span>AI Insight</span>
              <strong>{selectedMemory.insight}</strong>
            </div>

            <div className="memory-detail-row">
              <span>Source</span>
              <strong>{selectedMemory.source}</strong>
            </div>

            <div className="memory-detail-row">
              <span>Created Date</span>
              <strong>{formatDate(selectedMemory.date)}</strong>
            </div>

            <div className="memory-modal-actions">
              <button
                className="memory-delete-button"
                onClick={() => deleteMemory(selectedMemory.id)}
              >
                Delete Demo Memory
              </button>
              <button
                className="risk-secondary-button"
                onClick={() => setSelectedMemory(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddForm && (
        <div
          className="modal-overlay"
          onClick={() => setShowAddForm(false)}
        >
          <div
            className="invoice-modal memory-add-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="memory-modal-heading">
              <div>
                <span className="period-label">MEMORY MANAGEMENT</span>
                <h2>Add New Memory</h2>
              </div>
              <button
                className="modal-close"
                onClick={() => setShowAddForm(false)}
              >
                ×
              </button>
            </div>

            <form className="memory-form" onSubmit={addMemory}>
              <label>Memory Title</label>
              <input
                type="text"
                placeholder="Enter memory title"
                value={newMemory.title}
                onChange={(e) =>
                  setNewMemory({ ...newMemory, title: e.target.value })
                }
                required
              />

              <label>Category</label>
              <select
                value={newMemory.category}
                onChange={(e) =>
                  setNewMemory({ ...newMemory, category: e.target.value })
                }
              >
                {categories
                  .filter((item) => item !== "All")
                  .map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
              </select>

              <label>Vendor Name</label>
              <input
                type="text"
                placeholder="Enter vendor name"
                value={newMemory.vendor}
                onChange={(e) =>
                  setNewMemory({ ...newMemory, vendor: e.target.value })
                }
                required
              />

              <label>Memory Description</label>
              <textarea
                rows="4"
                placeholder="Describe the historical context or observation..."
                value={newMemory.description}
                onChange={(e) =>
                  setNewMemory({
                    ...newMemory,
                    description: e.target.value,
                  })
                }
                required
              />

              <label>Importance</label>
              <select
                value={newMemory.importance}
                onChange={(e) =>
                  setNewMemory({
                    ...newMemory,
                    importance: e.target.value,
                  })
                }
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <div className="memory-form-actions">
                <button
                  type="button"
                  className="risk-secondary-button"
                  onClick={() => setShowAddForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="memory-save-button">
                  Save Demo Memory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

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
    { id: "INV-008", vendor: "ABC Enterprises", amount: 110000, status: "Pending", date: "2026-04-20" }
  ];

  const filteredData = reportData.filter((invoice) => {
    const month = new Date(invoice.date).getMonth() + 1;

    const matchesPeriod =
      period === "All" ||
      (period === "Q1" && month >= 1 && month <= 3) ||
      (period === "Q2" && month >= 4 && month <= 6) ||
      (period === "Q3" && month >= 7 && month <= 9) ||
      (period === "Q4" && month >= 10 && month <= 12);

    const matchesType =
      reportType === "All" || invoice.status === reportType;

    return matchesPeriod && matchesType;
  });

  const totalAmount = filteredData.reduce((sum, item) => sum + item.amount, 0);
  const paidAmount = filteredData
    .filter((item) => item.status === "Paid")
    .reduce((sum, item) => sum + item.amount, 0);

  const pendingAmount = filteredData
    .filter((item) => item.status === "Pending")
    .reduce((sum, item) => sum + item.amount, 0);

  const approvedCount = filteredData.filter(
    (item) => item.status === "Approved"
  ).length;

  const rejectedCount = filteredData.filter(
    (item) => item.status === "Rejected"
  ).length;

  const monthlyData = [
    { month: "Jan", amount: 210000 },
    { month: "Feb", amount: 274000 },
    { month: "Mar", amount: 140000 },
    { month: "Apr", amount: 182000 },
    { month: "May", amount: 95000 },
    { month: "Jun", amount: 160000 }
  ];

  const maxMonthlyAmount = Math.max(
    ...monthlyData.map((item) => item.amount)
  );

  const vendorTotals = Object.values(
    filteredData.reduce((acc, invoice) => {
      if (!acc[invoice.vendor]) {
        acc[invoice.vendor] = {
          vendor: invoice.vendor,
          amount: 0,
          count: 0
        };
      }

      acc[invoice.vendor].amount += invoice.amount;
      acc[invoice.vendor].count += 1;

      return acc;
    }, {})
  ).sort((a, b) => b.amount - a.amount);

  const exportCSV = () => {
    const headers = ["Invoice ID", "Vendor", "Amount", "Status", "Date"];

    const rows = filteredData.map((item) => [
      item.id,
      item.vendor,
      item.amount,
      item.status,
      item.date
    ]);

    const csvContent = [
      headers,
      ...rows
    ]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "finance-ai-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <span className="reports-eyebrow">FINANCIAL OVERVIEW</span>
          <h1>Reports & Analytics</h1>
          <p>Track invoice performance and financial activity.</p>
        </div>

        <button className="reports-export-btn" onClick={exportCSV}>
          ↓ Export CSV
        </button>
      </div>

      <div className="reports-filters">
        <div>
          <label>Reporting Period</label>
          <select value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="All">All Periods</option>
            <option value="Q1">Quarter 1</option>
            <option value="Q2">Quarter 2</option>
            <option value="Q3">Quarter 3</option>
            <option value="Q4">Quarter 4</option>
          </select>
        </div>

        <div>
          <label>Invoice Status</label>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="reports-summary">
        <div className="report-stat-card">
          <div className="report-stat-icon purple">₹</div>
          <span>Total Invoice Value</span>
          <h2>₹{totalAmount.toLocaleString("en-IN")}</h2>
          <small>Based on selected filters</small>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon green">✓</div>
          <span>Paid Amount</span>
          <h2>₹{paidAmount.toLocaleString("en-IN")}</h2>
          <small>Successfully paid</small>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon orange">◷</div>
          <span>Pending Amount</span>
          <h2>₹{pendingAmount.toLocaleString("en-IN")}</h2>
          <small>Awaiting payment</small>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-icon blue">▤</div>
          <span>Total Invoices</span>
          <h2>{filteredData.length}</h2>
          <small>{approvedCount} approved · {rejectedCount} rejected</small>
        </div>
      </div>

      <div className="reports-charts-grid">
        <div className="report-panel monthly-panel">
          <div className="report-panel-heading">
            <div>
              <h3>Monthly Invoice Spending</h3>
              <p>Invoice value across the first six months</p>
            </div>
            <span className="report-chart-tag">2026</span>
          </div>

          <div className="monthly-chart">
            {monthlyData.map((item) => (
              <div className="monthly-chart-column" key={item.month}>
                <span className="chart-value">
                  ₹{(item.amount / 1000).toFixed(0)}K
                </span>

                <div className="chart-bar-area">
                  <div
                    className="chart-bar"
                    style={{
                      height: `${(item.amount / maxMonthlyAmount) * 100}%`
                    }}
                  />
                </div>

                <span className="chart-month">{item.month}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="report-panel status-panel">
          <div className="report-panel-heading">
            <div>
              <h3>Invoice Status Overview</h3>
              <p>Current status distribution</p>
            </div>
          </div>

          {["Approved", "Pending", "Paid", "Rejected"].map((status) => {
            const count = filteredData.filter(
              (item) => item.status === status
            ).length;

            const percentage = filteredData.length
              ? (count / filteredData.length) * 100
              : 0;

            return (
              <div className="status-progress-item" key={status}>
                <div className="status-progress-heading">
                  <span>{status}</span>
                  <strong>{count} ({percentage.toFixed(0)}%)</strong>
                </div>

                <div className="status-progress-track">
                  <div
                    className={`status-progress-fill ${status.toLowerCase()}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="report-panel vendor-report-panel">
        <div className="report-panel-heading">
          <div>
            <h3>Vendor-wise Spending</h3>
            <p>Invoice value grouped by vendor</p>
          </div>
        </div>

        <div className="report-table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Vendor Name</th>
                <th>Invoice Count</th>
                <th>Total Amount</th>
                <th>Share of Total</th>
              </tr>
            </thead>

            <tbody>
              {vendorTotals.length > 0 ? (
                vendorTotals.map((vendor) => {
                  const share = totalAmount
                    ? (vendor.amount / totalAmount) * 100
                    : 0;

                  return (
                    <tr key={vendor.vendor}>
                      <td>
                        <strong>{vendor.vendor}</strong>
                      </td>
                      <td>{vendor.count}</td>
                      <td className="report-amount">
                        ₹{vendor.amount.toLocaleString("en-IN")}
                      </td>
                      <td>
                        <div className="vendor-share">
                          <div className="vendor-share-track">
                            <div
                              className="vendor-share-fill"
                              style={{ width: `${share}%` }}
                            />
                          </div>
                          <span>{share.toFixed(1)}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="4" className="reports-empty">
                    No report data found for these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="report-panel invoice-report-panel">
        <div className="report-panel-heading">
          <div>
            <h3>Invoice Report Details</h3>
            <p>Detailed invoice records for the selected filters</p>
          </div>
          <span className="report-record-count">
            {filteredData.length} Records
          </span>
        </div>

        <div className="report-table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Vendor</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((invoice) => (
                  <tr key={invoice.id}>
                    <td><strong>{invoice.id}</strong></td>
                    <td>{invoice.vendor}</td>
                    <td>{invoice.date}</td>
                    <td className="report-amount">
                      ₹{invoice.amount.toLocaleString("en-IN")}
                    </td>
                    <td>
                      <span className={`report-status ${invoice.status.toLowerCase()}`}>
                        {invoice.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="reports-empty">
                    No invoices available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="reports-demo-note">
        <span>✦</span>
        <div>
          <strong>Demo Report Data</strong>
          <p>
            These reports currently use frontend sample data. Real-time
            database analytics and backend report generation will be
            connected during integration.
          </p>
        </div>
      </div>
    </div>
  );
}

function Login({ onNavigate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    // Demo navigation only. Real authentication needs backend API.
    setError("");
    onNavigate("Dashboard");
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <button className="auth-brand" onClick={() => onNavigate("Landing")}>
          <span className="auth-brand-icon">F</span>
          FINANCE <span>AI</span>
        </button>

        <div className="auth-left-content">
          <span className="auth-eyebrow">INTELLIGENT FINANCE PLATFORM</span>
          <h1>Smarter finance.<br /><span>Better decisions.</span></h1>
          <p>
            Automate accounts payable, reduce invoice risks,
            and manage your financial workflow with AI.
          </p>

          <div className="auth-feature">
            <span>✓</span>
            Intelligent invoice processing
          </div>
          <div className="auth-feature">
            <span>✓</span>
            AI-powered risk detection
          </div>
          <div className="auth-feature">
            <span>✓</span>
            Smart vendor memory with Hindsight
          </div>
        </div>

        <div className="auth-left-footer">
          © 2026 FINANCE AI. All rights reserved.
        </div>
      </div>

      <div className="auth-right">
        <button
          className="auth-back"
          onClick={() => onNavigate("Landing")}
        >
          ← Back to Home
        </button>

        <div className="auth-form-wrapper">
          <div className="auth-mobile-brand">
            <span className="auth-brand-icon">F</span>
            FINANCE <span>AI</span>
          </div>

          <span className="auth-form-eyebrow">WELCOME BACK</span>
          <h2>Sign in to your account</h2>
          <p className="auth-subtitle">
            Enter your credentials to access your workspace.
          </p>

          <form onSubmit={handleLogin}>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <div className="auth-password-heading">
              <label>Password</label>
              <button type="button" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {error && <p className="auth-error">{error}</p>}

            <button type="submit" className="auth-submit">
              Sign In <span>→</span>
            </button>
          </form>

          <div className="auth-switch">
            Don't have an account?
            <button onClick={() => onNavigate("Register")}>
              Create account
            </button>
          </div>

          <div className="auth-security">
            <span>♢</span> Secure access to your finance workspace
          </div>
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

  const handleRegister = (e) => {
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

    // Demo navigation only. Real account creation needs backend API.
    setError("");
    onNavigate("Login");
  };

  return (
    <div className="auth-page">
      <div className="auth-left register-left">
        <button className="auth-brand" onClick={() => onNavigate("Landing")}>
          <span className="auth-brand-icon">F</span>
          FINANCE <span>AI</span>
        </button>

        <div className="auth-left-content">
          <span className="auth-eyebrow">YOUR FINANCE JOURNEY STARTS HERE</span>
          <h1>Take control of<br /><span>your payables.</span></h1>
          <p>
            Bring invoices, approvals, vendor intelligence,
            and payment tracking into one intelligent workspace.
          </p>

          <div className="register-highlight">
            <div className="register-highlight-icon">✦</div>
            <div>
              <strong>One intelligent workspace</strong>
              <small>Everything your finance team needs.</small>
            </div>
          </div>
        </div>

        <div className="auth-left-footer">
          © 2026 FINANCE AI. All rights reserved.
        </div>
      </div>

      <div className="auth-right register-right">
        <button
          className="auth-back"
          onClick={() => onNavigate("Landing")}
        >
          ← Back to Home
        </button>

        <div className="auth-form-wrapper register-form-wrapper">
          <div className="auth-mobile-brand">
            <span className="auth-brand-icon">F</span>
            FINANCE <span>AI</span>
          </div>

          <span className="auth-form-eyebrow">GET STARTED</span>
          <h2>Create your account</h2>
          <p className="auth-subtitle">
            Set up your finance workspace in a few steps.
          </p>

          <form onSubmit={handleRegister}>
            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <label>Work Email</label>
            <input
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label>Company Name</label>
            <input
              type="text"
              placeholder="Your company name"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <label>Confirm Password</label>
            <input
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            {error && <p className="auth-error">{error}</p>}

            <button type="submit" className="auth-submit">
              Create Account <span>→</span>
            </button>
          </form>

          <div className="auth-switch">
            Already have an account?
            <button onClick={() => onNavigate("Login")}>
              Sign in
            </button>
          </div>

          <div className="auth-security">
            <span>♢</span> Your workspace starts here
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
