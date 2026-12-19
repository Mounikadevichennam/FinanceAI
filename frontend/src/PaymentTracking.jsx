import React, { useState } from "react";
import "./PaymentTracking.css";
import RemindersPanel from "./RemindersPanel";
import { createReminder } from "./services/api";

const initialPayments = [
  {
    id: 1,
    invoice: "INV-2026-001",
    vendor: "Tech Solutions Pvt Ltd",
    amount: 45000,
    dueDate: "2026-12-10",
    status: "Pending",
    email: "accounts@techsolutions.com",
  },
  {
    id: 2,
    invoice: "INV-2026-002",
    vendor: "Global Systems",
    amount: 28000,
    dueDate: "2026-12-19",
    status: "Pending",
    email: "finance@globalsystems.com",
  },
  {
    id: 3,
    invoice: "INV-2026-003",
    vendor: "Digital Services",
    amount: 65000,
    dueDate: "2026-12-25",
    status: "Pending",
    email: "billing@digitalservices.com",
  },
  {
    id: 4,
    invoice: "INV-2026-004",
    vendor: "Cloud Networks",
    amount: 32000,
    dueDate: "2026-12-05",
    status: "Paid",
    email: "payments@cloudnetworks.com",
  },
];

function getPaymentStatus(payment) {
  if (payment.status === "Paid") return "Paid";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const due = new Date(payment.dueDate + "T00:00:00");
  const diff = Math.ceil((due - today) / (1000 * 60 * 60 * 24));

  if (diff < 0) return "Overdue";
  if (diff === 0) return "Due Today";
  return "Upcoming";
}

export default function PaymentTracking() {
  const [payments, setPayments] = useState(initialPayments);
  const [reminders, setReminders] = useState([]);
  const [filter, setFilter] = useState("All");
  const [autoReminder, setAutoReminder] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const getDaysOverdue = (dueDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate + "T00:00:00");

    return Math.max(
      0,
      Math.floor((today - due) / (1000 * 60 * 60 * 24))
    );
  };

  const enrichedPayments = payments.map((payment) => ({
    ...payment,
    paymentStatus: getPaymentStatus(payment),
  }));

  const overduePayments = enrichedPayments.filter(
    (p) => p.paymentStatus === "Overdue"
  );

  const dueTodayPayments = enrichedPayments.filter(
    (p) => p.paymentStatus === "Due Today"
  );

  const pendingAmount = enrichedPayments
    .filter((p) => p.paymentStatus !== "Paid")
    .reduce((sum, p) => sum + p.amount, 0);

  const overdueAmount = overduePayments.reduce(
    (sum, p) => sum + p.amount,
    0
  );

  const sendReminder = async (payment) => {
    if (payment.paymentStatus === "Paid") return;

    const nowTime = new Date().toTimeString().slice(0, 5);

    try {
      await createReminder({
        title: `Follow up payment: ${payment.vendor}`,
        due_date: payment.dueDate,
        due_time: nowTime,
        invoice_number: payment.invoice,
        notes: `${payment.email} · ₹${Number(payment.amount).toLocaleString("en-IN")}`,
      });
      setRefreshKey((k) => k + 1);
    } catch {
      // fallback to session history if backend is offline
    }

    const reminder = {
      id: Date.now(),
      invoice: payment.invoice,
      vendor: payment.vendor,
      email: payment.email,
      amount: payment.amount,
      date: new Date().toLocaleString(),
      status: `Saved (${nowTime})`,
    };

    setReminders((previous) => [reminder, ...previous]);
  };

  const markAsPaid = (id) => {
    setPayments((previous) =>
      previous.map((payment) =>
        payment.id === id
          ? { ...payment, status: "Paid" }
          : payment
      )
    );
  };

  const filteredPayments = enrichedPayments.filter((payment) => {
    if (filter === "All") return true;
    return payment.paymentStatus === filter;
  });

  return (
    <div className="payment-page">
      <div className="payment-header">
        <div>
          <span className="payment-eyebrow">FINANCE MANAGEMENT</span>
          <h1>Payment Tracking</h1>
          <p>Monitor payments and manage overdue reminders.</p>
        </div>

        <div className="payment-header-badge">
          <span>●</span> Payment Monitoring Active
        </div>
      </div>

      <div className="payment-stats">
        <div className="payment-stat-card">
          <div className="stat-icon purple">₹</div>
          <div>
            <span>Total Pending</span>
            <h2>{formatCurrency(pendingAmount)}</h2>
          </div>
        </div>

        <div className="payment-stat-card">
          <div className="stat-icon red">!</div>
          <div>
            <span>Overdue Amount</span>
            <h2>{formatCurrency(overdueAmount)}</h2>
          </div>
        </div>

        <div className="payment-stat-card">
          <div className="stat-icon orange">◷</div>
          <div>
            <span>Overdue Invoices</span>
            <h2>{overduePayments.length}</h2>
          </div>
        </div>

        <div className="payment-stat-card">
          <div className="stat-icon green">✓</div>
          <div>
            <span>Due Today</span>
            <h2>{dueTodayPayments.length}</h2>
          </div>
        </div>
      </div>

      <div className="reminder-banner">
        <div className="reminder-banner-icon">🔔</div>

        <div className="reminder-banner-content">
          <h3>Automated Reminder System</h3>
          <p>
            Monitor due dates and remind your finance team about
            pending and overdue vendor payments.
          </p>
        </div>

        <label className="reminder-toggle">
          <input
            type="checkbox"
            checked={autoReminder}
            onChange={(e) => setAutoReminder(e.target.checked)}
          />
          <span className="toggle-slider"></span>
          <strong>{autoReminder ? "Enabled" : "Disabled"}</strong>
        </label>
      </div>

      {overduePayments.length > 0 && (
        <div className="overdue-alert">
          <div className="alert-icon">⚠</div>
          <div>
            <h3>{overduePayments.length} Overdue Payment(s) Detected</h3>
            <p>
              {formatCurrency(overdueAmount)} in vendor payments
              require attention. Send reminders to follow up.
            </p>
          </div>
        </div>
      )}

      <div className="payment-section">
        <div className="payment-section-heading">
          <div>
            <h2>Payment Overview</h2>
            <p>Track invoices and their payment deadlines.</p>
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="payment-filter"
          >
            <option value="All">All Payments</option>
            <option value="Overdue">Overdue</option>
            <option value="Due Today">Due Today</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Paid">Paid</option>
          </select>
        </div>

        <div className="payment-table-wrapper">
          <table className="payment-table">
            <thead>
              <tr>
                <th>INVOICE</th>
                <th>VENDOR</th>
                <th>AMOUNT</th>
                <th>DUE DATE</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment.id}>
                  <td>
                    <strong>{payment.invoice}</strong>
                  </td>

                  <td>
                    <div className="payment-vendor">
                      <strong>{payment.vendor}</strong>
                      <small>{payment.email}</small>
                    </div>
                  </td>

                  <td className="payment-amount">
                    {formatCurrency(payment.amount)}
                  </td>

                  <td>
                    {new Date(
                      payment.dueDate + "T00:00:00"
                    ).toLocaleDateString("en-IN")}
                    {payment.paymentStatus === "Overdue" && (
                      <small className="overdue-days">
                        {getDaysOverdue(payment.dueDate)} days overdue
                      </small>
                    )}
                  </td>

                  <td>
                    <span
                      className={`payment-status ${payment.paymentStatus
                        .toLowerCase()
                        .replace(" ", "-")}`}
                    >
                      {payment.paymentStatus}
                    </span>
                  </td>

                  <td>
                    {payment.paymentStatus === "Paid" ? (
                      <span className="paid-label">✓ Completed</span>
                    ) : (
                      <div className="payment-actions">
                        <button
                          className="send-reminder-btn"
                          onClick={() => sendReminder(payment)}
                        >
                          🔔 Remind
                        </button>

                        <button
                          className="mark-paid-btn"
                          onClick={() => markAsPaid(payment.id)}
                        >
                          Mark Paid
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}

              {filteredPayments.length === 0 && (
                <tr>
                  <td colSpan="6" className="empty-payments">
                    No payments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="reminder-history-section">
        <div className="payment-section-heading">
          <div>
            <h2>Reminder History</h2>
            <p>Previously created payment reminders.</p>
          </div>
          <span className="history-count">
            {reminders.length} Reminders
          </span>
        </div>

        {reminders.length === 0 ? (
          <div className="empty-reminders">
            <div>📨</div>
            <h3>No reminders yet</h3>
            <p>
              Click Remind on a pending invoice to create a
              reminder entry.
            </p>
          </div>
        ) : (
          <div className="reminder-history-list">
            {reminders.map((reminder) => (
              <div className="reminder-history-item" key={reminder.id}>
                <div className="history-icon">🔔</div>

                <div className="history-details">
                  <strong>{reminder.vendor}</strong>
                  <span>
                    {reminder.invoice} · {reminder.email}
                  </span>
                  <small>{reminder.date}</small>
                </div>

                <div className="history-right">
                  <strong>{formatCurrency(reminder.amount)}</strong>
                  <span>{reminder.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="reminder-note">
        <strong>Reminder workflow:</strong>
        <span>Before due date → Upcoming reminder</span>
        <span>On due date → Due today alert</span>
        <span>After due date → Overdue follow-up</span>
        <span>When paid → Stop reminders</span>
      </div>

      <p className="payment-disclaimer">
        Reminders are persisted to backend storage via /api/reminders
        with session history fallback.
      </p>
      <RemindersPanel key={refreshKey} />
    </div>
  );
}