const API_BASE_URL = "http://127.0.0.1:8000";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed (${res.status})`);
  }

  return res.json();
}

export function getInvoices() {
  return request("/api/invoices");
}

export async function extractInvoice(file) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE_URL}/api/invoices/extract`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Extract failed (${res.status})`);
  }

  return res.json();
}

export function verifyInvoice(invoiceData) {
  return request("/api/invoices/verify", {
    method: "POST",
    body: JSON.stringify(invoiceData),
  });
}

export function saveDecision(decisionData) {
  return request("/api/invoices/decide", {
    method: "POST",
    body: JSON.stringify(decisionData),
  });
}

export function getMemories() {
  return request("/api/memory");
}

export function addMemoryNote(noteData) {
  return request("/api/memory/note", {
    method: "POST",
    body: JSON.stringify(noteData),
  });
}

export function registerUser(userData) {
  return request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}

export function loginUser(credentials) {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export function forgotPassword(email) {
  return request("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(payload) {
  return request("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getReminders() {
  return request("/api/reminders");
}

export function createReminder(reminderData) {
  return request("/api/reminders", {
    method: "POST",
    body: JSON.stringify(reminderData),
  });
}

export function toggleReminder(reminderId) {
  return request(`/api/reminders/${reminderId}/toggle`, {
    method: "PATCH",
  });
}

export function sendReminderEmail(reminderId, toEmail) {
  return request(`/api/reminders/${reminderId}/send-email`, {
    method: "POST",
    body: JSON.stringify({ to_email: toEmail }),
  });
}

export function deleteReminder(reminderId) {
  return request(`/api/reminders/${reminderId}`, {
    method: "DELETE",
  });
}

export function sendChatMessage(message, history = [], contextData = null) {
  return request("/api/chat", {
    method: "POST",
    body: JSON.stringify({ message, history, context_data: contextData }),
  });
}