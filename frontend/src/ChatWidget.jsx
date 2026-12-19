import React, { useState } from "react";
import { sendChatMessage } from "./services/api";

export default function ChatWidget({ contextData = null }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! Ask me about invoices, pending approvals, memory rules, or reminders.",
    },
  ]);

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    const nextHistory = [...messages, { role: "user", content: text }];
    setMessages(nextHistory);
    setInput("");
    setSending(true);

    try {
      const res = await sendChatMessage(text, nextHistory, contextData);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res?.reply || "No response received." },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Error: ${err.message || "Could not reach backend."}`,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ position: "fixed", right: "24px", bottom: "24px", zIndex: 9999 }}>
      {open && (
        <div
          style={{
            width: "min(340px, calc(100vw - 32px))",
            height: "430px",
            marginBottom: "12px",
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            borderRadius: "16px",
            boxShadow: "0 18px 40px rgba(15, 23, 42, 0.18)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "12px 16px",
              background: "#4f46e5",
              color: "#ffffff",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <strong style={{ fontSize: "14px" }}>Finora Assistant</strong>
              <div style={{ fontSize: "11px", opacity: 0.9 }}>
                AP & Reminders Copilot
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                background: "transparent",
                border: "none",
                color: "#ffffff",
                fontSize: "18px",
                cursor: "pointer",
              }}
            >
              ×
            </button>
          </div>

          <div
            style={{
              flex: 1,
              padding: "12px",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              background: "#f8fafc",
            }}
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                  maxWidth: "82%",
                  padding: "9px 12px",
                  borderRadius: "12px",
                  fontSize: "13px",
                  lineHeight: 1.4,
                  background: m.role === "user" ? "#4f46e5" : "#ffffff",
                  color: m.role === "user" ? "#ffffff" : "#0f172a",
                  border: m.role === "user" ? "none" : "1px solid #e2e8f0",
                }}
              >
                {m.content}
              </div>
            ))}
            {sending && (
              <div style={{ fontSize: "12px", color: "#64748b" }}>Thinking...</div>
            )}
          </div>

          <form
            onSubmit={handleSend}
            style={{
              padding: "10px",
              borderTop: "1px solid #e2e8f0",
              display: "flex",
              gap: "8px",
              background: "#ffffff",
            }}
          >
            <input
              type="text"
              placeholder="Ask Finora..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{
                flex: 1,
                padding: "8px 10px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                fontSize: "13px",
              }}
            />
            <button
              type="submit"
              disabled={sending}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "none",
                background: "#4f46e5",
                color: "#ffffff",
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          marginLeft: "auto",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "12px 18px",
          borderRadius: "999px",
          border: "none",
          background: "#4f46e5",
          color: "#ffffff",
          fontWeight: 600,
          fontSize: "14px",
          boxShadow: "0 12px 28px rgba(79, 70, 229, 0.35)",
          cursor: "pointer",
        }}
      >
        <span>💬</span>
        <span>{open ? "Close Chat" : "Finora AI"}</span>
      </button>
    </div>
  );
}