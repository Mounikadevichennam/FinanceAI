import React, { useEffect, useState } from "react";
import {
  createReminder,
  deleteReminder,
  getReminders,
  sendReminderEmail,
  toggleReminder,
} from "./services/api";

export default function RemindersPanel({ defaultInvoiceNumber = "" }) {
  const [reminders, setReminders] = useState([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("2026-12-26");
  const [dueTime, setDueTime] = useState("09:00");
  const [invoiceNumber, setInvoiceNumber] = useState(defaultInvoiceNumber);
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sendingId, setSendingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadReminders = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getReminders();
      setReminders(Array.isArray(data.reminders) ? data.reminders : []);
    } catch (err) {
      setError(err.message || "Could not load reminders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReminders();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;

    const cleanEmail = email.trim();
    const combinedNotes = [
      cleanEmail ? `Email: ${cleanEmail}` : "",
      notes.trim(),
    ]
      .filter(Boolean)
      .join(" · ");

    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      const res = await createReminder({
        title: title.trim(),
        due_date: dueDate,
        due_time: dueTime || "09:00",
        invoice_number: invoiceNumber.trim(),
        notes: combinedNotes,
      });
      if (res?.reminder) {
        setReminders((prev) => [res.reminder, ...prev]);
      } else {
        await loadReminders();
      }
      setTitle("");
      setEmail("");
      setNotes("");
      setSuccess("Reminder saved with date & time.");
    } catch (err) {
      setError(err.message || "Failed to save reminder.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (id) => {
    setError("");
    setSuccess("");
    try {
      const res = await toggleReminder(id);
      setReminders((prev) =>
        prev.map((item) =>
          item.id === id
            ? res.reminder || { ...item, completed: !item.completed }
            : item
        )
      );
    } catch (err) {
      setError(err.message || "Could not update reminder.");
    }
  };

  const handleSendEmail = async (item) => {
    const defaultEmail =
      item.notes?.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/)?.[0] || "";
    const toEmail = window.prompt(
      "Enter recipient email for this reminder:",
      defaultEmail
    );
    if (!toEmail || !toEmail.trim()) return;

    setSendingId(item.id);
    setError("");
    setSuccess("");
    try {
      const res = await sendReminderEmail(item.id, toEmail.trim());
      setSuccess(res?.message || `Email sent to ${toEmail.trim()}`);
    } catch (err) {
      setError(err.message || "Could not send reminder email.");
    } finally {
      setSendingId(null);
    }
  };

  const handleDelete = async (id) => {
    setError("");
    setSuccess("");
    try {
      await deleteReminder(id);
      setReminders((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message || "Could not delete reminder.");
    }
  };

  return (
    <section className="panel" style={{ marginTop: "20px", padding: "20px" }}>
      <div className="panel-header" style={{ marginBottom: "14px" }}>
        <div>
          <h3>Payment Reminders</h3>
          <p>Synced with backend (`backend/data/reminders.json`)</p>
        </div>
        <span className="period-label">{reminders.length} Reminders</span>
      </div>

      <form
        onSubmit={handleAdd}
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr 0.9fr 1fr auto",
          gap: "10px",
          marginBottom: "14px",
        }}
      >
        <input
          className="invoice-search"
          type="text"
          placeholder="Reminder title (e.g., Follow up GST payment)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          className="invoice-filter"
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          required
        />
        <input
          className="invoice-filter"
          type="time"
          value={dueTime}
          onChange={(e) => setDueTime(e.target.value)}
          required
        />
        <input
          className="invoice-search"
          type="text"
          placeholder="Invoice ID (optional)"
          value={invoiceNumber}
          onChange={(e) => setInvoiceNumber(e.target.value)}
        />
        <button type="submit" className="upload-button" disabled={submitting}>
          {submitting ? "Saving..." : "Save Reminder"}
        </button>
      </form>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1.5fr",
          gap: "10px",
          marginBottom: "14px",
        }}
      >
        <input
          className="invoice-search"
          type="email"
          placeholder="Recipient Email (optional)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="invoice-search"
          type="text"
          placeholder="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {error && (
        <div className="upload-error" style={{ marginBottom: "12px" }}>
          <span>!</span>
          {error}
        </div>
      )}

      {success && (
        <div
          style={{
            marginBottom: "12px",
            padding: "10px 12px",
            borderRadius: "8px",
            background: "#f0fdf4",
            color: "#15803d",
            fontSize: "13px",
            border: "1px solid #bbf7d0",
          }}
        >
          ✓ {success}
        </div>
      )}

      {loading ? (
        <p style={{ color: "#64748b" }}>Loading reminders...</p>
      ) : reminders.length === 0 ? (
        <p style={{ color: "#64748b" }}>No reminders yet. Save one above.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {reminders.map((item) => (
            <div
              key={item.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px",
                padding: "12px 14px",
                borderRadius: "10px",
                border: "1px solid #e2e8f0",
                background: item.completed ? "#f8fafc" : "#ffffff",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <input
                  type="checkbox"
                  checked={Boolean(item.completed)}
                  onChange={() => handleToggle(item.id)}
                />
                <div>
                  <strong style={{ textDecoration: item.completed ? "line-through" : "none" }}>
                    {item.title}
                  </strong>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>
                    Due: {item.due_date || "-"}
                    {item.due_time ? ` at ${item.due_time}` : ""}
                    {item.invoice_number ? ` · ${item.invoice_number}` : ""}
                    {item.notes ? ` · ${item.notes}` : ""}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <button
                  type="button"
                  className="view-button"
                  disabled={sendingId === item.id}
                  onClick={() => handleSendEmail(item)}
                >
                  {sendingId === item.id ? "Sending..." : "✉ Send Email"}
                </button>
                <button
                  type="button"
                  className="remove-file"
                  onClick={() => handleDelete(item.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}