import {
  collection,
  doc,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

export const ENQUIRIES_COLLECTION = "chatbotEnquiries";
export const HR_CONTACTS_COLLECTION = "hrContacts";
export const ENQUIRY_STATUSES = Object.freeze(["New", "Contacted", "Follow-up", "Converted"]);

const MAX_MAILTO_BODY_LEN = 1800;

const state = {
  db: null,
  requireAdminUser: null,
  onNotify: null,
  enquiries: [],
  hrContacts: [],
  selectedEnquiryId: null,
  sharingEnquiryId: null,
  editingHrId: null,
  isInitialized: false
};

function $(id) {
  return document.getElementById(id);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function toJsDate(tsOrIso) {
  if (!tsOrIso) return null;
  if (typeof tsOrIso?.toDate === "function") return tsOrIso.toDate();
  if (typeof tsOrIso?.seconds === "number") return new Date(tsOrIso.seconds * 1000);
  const parsed = new Date(tsOrIso);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function normalizePhone(value) {
  return String(value || "").replace(/[\s\-()]/g, "").trim();
}

function formatConversationLines(conversation) {
  if (!Array.isArray(conversation) || conversation.length === 0) {
    return "No conversation recorded.";
  }
  return conversation
    .map((entry) => {
      const who = entry.sender === "user" ? "Student" : "Chatbot";
      const d = toJsDate(entry.timestamp);
      const timeLabel = d
        ? d.toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })
        : String(entry.timestamp || "");
      return `[${timeLabel}] ${who}: ${String(entry.text || "").trim()}`;
    })
    .join("\n");
}

/**
 * Formats an enquiry strictly according to the required Rohil NextGen HR share format.
 */
export function buildHrShareMessage(enquiry, options = {}) {
  const includeConversation = options.includeConversation !== false;
  const conversationText = includeConversation
    ? formatConversationLines(enquiry.conversation)
    : "(Conversation omitted — contact admin for full transcript.)";

  return [
    "New Student Enquiry – Rohil NextGen",
    "",
    `Enquiry ID: ${enquiry.enquiryId || "—"}`,
    "",
    `Student Name: ${enquiry.fullName || "—"}`,
    "",
    `Mobile Number: ${enquiry.mobile || "—"}`,
    "",
    `Email Address: ${enquiry.email || "—"}`,
    "",
    `Interested Course: ${enquiry.interestedCourse || "—"}`,
    "",
    `Enquiry Date: ${enquiry.enquiryDate || "—"}`,
    "",
    `Enquiry Time: ${enquiry.enquiryTime || "—"}`,
    "",
    `Enquiry Status: ${enquiry.status || "New"}`,
    "",
    "Chat Conversation:",
    conversationText,
    "",
    "Shared By: Rohil NextGen Admin"
  ].join("\n");
}

function showBanner(el, message, type = "error") {
  if (!el) return;
  if (!message) {
    el.classList.add("rn-hidden");
    el.innerHTML = "";
    return;
  }
  el.classList.remove("rn-hidden");
  const icon =
    type === "success"
      ? "fa-check-circle"
      : type === "info"
        ? "fa-circle-info"
        : "fa-circle-exclamation";
  el.innerHTML = `<i class="fas ${icon}" aria-hidden="true"></i><div>${escapeHtml(message)}</div>`;
}

function statusBadgeClass(status) {
  switch (status) {
    case "Contacted":
      return "rn-enq-badge rn-enq-contacted";
    case "Follow-up":
      return "rn-enq-badge rn-enq-followup";
    case "Converted":
      return "rn-enq-badge rn-enq-converted";
    default:
      return "rn-enq-badge rn-enq-new";
  }
}

function sanitizeEnquiryDoc(docSnap) {
  const data = docSnap.data() || {};
  return {
    id: docSnap.id,
    enquiryId: String(data.enquiryId || docSnap.id),
    fullName: String(data.fullName || ""),
    mobile: String(data.mobile || ""),
    email: String(data.email || ""),
    interestedCourse: String(data.interestedCourse || ""),
    conversation: Array.isArray(data.conversation) ? data.conversation : [],
    enquiryDate: String(data.enquiryDate || ""),
    enquiryTime: String(data.enquiryTime || ""),
    status: ENQUIRY_STATUSES.includes(data.status) ? data.status : "New",
    consentGiven: data.consentGiven === true,
    consentTimestamp: String(data.consentTimestamp || ""),
    source: String(data.source || "chatbot"),
    createdAt: data.createdAt || null,
    updatedAt: data.updatedAt || null
  };
}

function sanitizeHrContactDoc(docSnap) {
  const data = docSnap.data() || {};
  return {
    id: docSnap.id,
    name: String(data.name || ""),
    role: String(data.role || ""),
    email: String(data.email || ""),
    phone: String(data.phone || ""),
    isActive: data.isActive !== false,
    createdAt: data.createdAt || null,
    updatedAt: data.updatedAt || null
  };
}

function sortEnquiriesByCreatedDesc(list) {
  list.sort((a, b) => {
    const tA = toJsDate(a.createdAt)?.getTime() || toJsDate(a.enquiryDate)?.getTime() || 0;
    const tB = toJsDate(b.createdAt)?.getTime() || toJsDate(b.enquiryDate)?.getTime() || 0;
    return tB - tA;
  });
}

function getFilteredEnquiries() {
  const search = String($("enqSearchInput")?.value || "").trim().toLowerCase();
  const course = String($("enqCourseFilter")?.value || "").trim().toLowerCase();
  const dateVal = String($("enqDateFilter")?.value || "").trim();
  const statusVal = String($("enqStatusFilter")?.value || "").trim();
  const sortOrder = String($("enqSortSelect")?.value || "newest");

  const filtered = state.enquiries.filter((e) => {
    if (search) {
      const hay = `${e.fullName} ${e.mobile} ${e.email} ${e.enquiryId}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    if (course && e.interestedCourse.toLowerCase() !== course) return false;
    if (dateVal && e.enquiryDate !== dateVal) return false;
    if (statusVal && e.status !== statusVal) return false;
    return true;
  });

  filtered.sort((a, b) => {
    const tA = toJsDate(a.createdAt)?.getTime() || toJsDate(a.enquiryDate)?.getTime() || 0;
    const tB = toJsDate(b.createdAt)?.getTime() || toJsDate(b.enquiryDate)?.getTime() || 0;
    return sortOrder === "oldest" ? tA - tB : tB - tA;
  });

  return filtered;
}

function renderEnquiryKpis() {
  const total = state.enquiries.length;
  const countNew = state.enquiries.filter((e) => e.status === "New").length;
  const countFollowup = state.enquiries.filter((e) => e.status === "Follow-up").length;
  const countConverted = state.enquiries.filter((e) => e.status === "Converted").length;

  if ($("enqKpiTotal")) $("enqKpiTotal").textContent = String(total);
  if ($("enqKpiNew")) $("enqKpiNew").textContent = String(countNew);
  if ($("enqKpiFollowup")) $("enqKpiFollowup").textContent = String(countFollowup);
  if ($("enqKpiConverted")) $("enqKpiConverted").textContent = String(countConverted);
}

function populateEnquiryCourseFilter() {
  const select = $("enqCourseFilter");
  if (!select) return;
  const prev = select.value;
  const seen = new Set();
  state.enquiries.forEach((e) => {
    if (e.interestedCourse) seen.add(e.interestedCourse);
  });
  const sorted = Array.from(seen).sort((a, b) => a.localeCompare(b));
  select.innerHTML =
    '<option value="">All Courses</option>' +
    sorted.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
  if (prev && sorted.includes(prev)) select.value = prev;
}

function renderEnquiriesTable() {
  const wrap = $("enquiriesTableWrap");
  if (!wrap) return;
  const rows = getFilteredEnquiries();

  if (rows.length === 0) {
    wrap.innerHTML =
      '<div class="rn-empty-state">' +
      '<i class="fas fa-comments" aria-hidden="true"></i>' +
      "<p>No chatbot enquiries match the selected filters.</p>" +
      "</div>";
    return;
  }

  const bodyHtml = rows
    .map(
      (e) => `
      <tr>
        <td><code>${escapeHtml(e.enquiryId)}</code></td>
        <td><strong>${escapeHtml(e.fullName)}</strong></td>
        <td>${escapeHtml(e.mobile)}</td>
        <td>${escapeHtml(e.email)}</td>
        <td>${escapeHtml(e.interestedCourse)}</td>
        <td>${escapeHtml(e.enquiryDate || "—")}</td>
        <td><span class="${statusBadgeClass(e.status)}">${escapeHtml(e.status)}</span></td>
        <td>
          <div class="rn-enq-actions">
            <button type="button" class="rn-btn rn-btn-secondary rn-btn-sm" data-enq-action="view" data-enq-id="${escapeHtml(e.id)}">
              <i class="fas fa-eye" aria-hidden="true"></i> View
            </button>
            <button type="button" class="rn-btn rn-btn-primary rn-btn-sm" data-enq-action="share" data-enq-id="${escapeHtml(e.id)}">
              <i class="fas fa-share-nodes" aria-hidden="true"></i> Share
            </button>
          </div>
        </td>
      </tr>`
    )
    .join("");

  wrap.innerHTML = `
    <table class="rn-table">
      <thead>
        <tr>
          <th>Enquiry ID</th>
          <th>Name</th>
          <th>Mobile</th>
          <th>Email</th>
          <th>Course</th>
          <th>Date</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>${bodyHtml}</tbody>
    </table>`;
}

export async function loadEnquiriesData() {
  if (!state.db) return;
  const errEl = $("enquiriesErrorBanner");
  showBanner(errEl, "");

  try {
    if (typeof state.requireAdminUser === "function") {
      await state.requireAdminUser();
    }
    const [enqSnap, hrSnap] = await Promise.all([
      getDocs(collection(state.db, ENQUIRIES_COLLECTION)),
      getDocs(collection(state.db, HR_CONTACTS_COLLECTION))
    ]);

    state.enquiries = enqSnap.docs.map(sanitizeEnquiryDoc);
    sortEnquiriesByCreatedDesc(state.enquiries);

    state.hrContacts = hrSnap.docs.map(sanitizeHrContactDoc);
    state.hrContacts.sort((a, b) => a.name.localeCompare(b.name));

    renderEnquiryKpis();
    populateEnquiryCourseFilter();
    renderEnquiriesTable();
    renderHrContactsList();
  } catch (err) {
    showBanner(
      errEl,
      err?.code === "permission-denied"
        ? "Permission denied reading Chatbot Enquiries or HR Contacts. Confirm Firestore rules are deployed and your account has admin: true."
        : err?.message || "Failed to load chatbot enquiries."
    );
  }
}

export function resetEnquiriesState() {
  state.enquiries = [];
  state.hrContacts = [];
  state.selectedEnquiryId = null;
  state.sharingEnquiryId = null;
  state.editingHrId = null;
  closeEnquiryDetailModal();
  closeShareHrModal();
  closeHrContactsModal();
  renderEnquiryKpis();
  renderEnquiriesTable();
}

function getEnquiryById(id) {
  return state.enquiries.find((e) => e.id === id) || null;
}

function openEnquiryDetailModal(id) {
  const enquiry = getEnquiryById(id);
  if (!enquiry) return;
  state.selectedEnquiryId = id;

  if ($("enqModalTitle")) $("enqModalTitle").textContent = enquiry.fullName || "Enquiry Details";
  if ($("enqModalSubtitle")) $("enqModalSubtitle").textContent = `Enquiry ID: ${enquiry.enquiryId}`;
  if ($("enqModalStatusSelect")) $("enqModalStatusSelect").value = enquiry.status;
  showBanner($("enqModalAlert"), "");

  const grid = $("enqModalDetailsGrid");
  if (grid) {
    grid.innerHTML = `
      <div class="rn-detail-box"><span>Enquiry ID</span><strong>${escapeHtml(enquiry.enquiryId)}</strong></div>
      <div class="rn-detail-box"><span>Full Name</span><strong>${escapeHtml(enquiry.fullName)}</strong></div>
      <div class="rn-detail-box"><span>Mobile Number</span><strong>${escapeHtml(enquiry.mobile)}</strong></div>
      <div class="rn-detail-box"><span>Email Address</span><strong>${escapeHtml(enquiry.email)}</strong></div>
      <div class="rn-detail-box"><span>Interested Course</span><strong>${escapeHtml(enquiry.interestedCourse)}</strong></div>
      <div class="rn-detail-box"><span>Date &amp; Time</span><strong>${escapeHtml(enquiry.enquiryDate)} ${escapeHtml(enquiry.enquiryTime)}</strong></div>
      <div class="rn-detail-box"><span>Current Status</span><strong><span class="${statusBadgeClass(enquiry.status)}">${escapeHtml(enquiry.status)}</span></strong></div>
      <div class="rn-detail-box"><span>Consent Recorded</span><strong>${enquiry.consentGiven ? "Yes" : "No"}${enquiry.consentTimestamp ? " (" + escapeHtml(toJsDate(enquiry.consentTimestamp)?.toLocaleString() || enquiry.consentTimestamp) + ")" : ""}</strong></div>
    `;
  }

  const chatWrap = $("enqModalConversationWrap");
  if (chatWrap) {
    if (!enquiry.conversation.length) {
      chatWrap.innerHTML = '<p style="color:var(--rn-muted);font-size:0.9rem;">No conversation messages were attached to this enquiry.</p>';
    } else {
      chatWrap.innerHTML = enquiry.conversation
        .map((m) => {
          const isUser = m.sender === "user";
          const d = toJsDate(m.timestamp);
          const timeText = d
            ? d.toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })
            : String(m.timestamp || "");
          return `
            <div class="rn-conv-msg ${isUser ? "rn-conv-user" : "rn-conv-bot"}">
              <div class="rn-conv-meta"><strong>${isUser ? "Student" : "Chatbot"}</strong><span>${escapeHtml(timeText)}</span></div>
              <div class="rn-conv-text">${escapeHtml(m.text)}</div>
            </div>`;
        })
        .join("");
    }
  }

  $("enquiryDetailModal")?.classList.remove("rn-hidden");
}

function closeEnquiryDetailModal() {
  state.selectedEnquiryId = null;
  $("enquiryDetailModal")?.classList.add("rn-hidden");
}

async function handleSaveEnquiryStatus() {
  const enquiry = getEnquiryById(state.selectedEnquiryId);
  if (!enquiry || !state.db) return;

  const newStatus = String($("enqModalStatusSelect")?.value || "");
  if (!ENQUIRY_STATUSES.includes(newStatus)) {
    showBanner($("enqModalAlert"), "Please choose a valid enquiry status.");
    return;
  }

  const btn = $("saveEnqStatusBtn");
  if (btn) btn.disabled = true;
  showBanner($("enqModalAlert"), "");

  try {
    await state.requireAdminUser?.();
    await updateDoc(doc(state.db, ENQUIRIES_COLLECTION, enquiry.id), {
      status: newStatus,
      updatedAt: serverTimestamp()
    });
    enquiry.status = newStatus;
    renderEnquiryKpis();
    renderEnquiriesTable();
    openEnquiryDetailModal(enquiry.id);
    showBanner($("enqModalAlert"), `Status updated to "${newStatus}".`, "success");
  } catch (err) {
    showBanner($("enqModalAlert"), err?.message || "Failed to update enquiry status.");
  } finally {
    if (btn) btn.disabled = false;
  }
}

function populateShareHrSelect() {
  const select = $("shareHrContactSelect");
  if (!select) return;
  const active = state.hrContacts.filter((c) => c.isActive);
  if (active.length === 0) {
    select.innerHTML = '<option value="">-- No saved HR contacts (enter manually below or add HR contact) --</option>';
    return;
  }
  select.innerHTML =
    '<option value="">-- Select HR Recipient --</option>' +
    active
      .map(
        (c) =>
          `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}${c.role ? " – " + escapeHtml(c.role) : ""} (${escapeHtml(c.email)})</option>`
      )
      .join("");
}

function refreshShareMessagePreview() {
  const enquiry = getEnquiryById(state.sharingEnquiryId);
  if (!enquiry) return;
  const includeConv = $("shareIncludeConversation")?.checked !== false;
  const message = buildHrShareMessage(enquiry, { includeConversation: includeConv });
  if ($("shareHrMessagePreview")) $("shareHrMessagePreview").value = message;
}

function openShareHrModal(id) {
  const enquiry = getEnquiryById(id);
  if (!enquiry) return;
  state.sharingEnquiryId = id;

  if ($("shareHrSubtitle")) {
    $("shareHrSubtitle").textContent = `${enquiry.enquiryId} — ${enquiry.fullName} (${enquiry.interestedCourse})`;
  }
  if ($("shareHrEmailInput")) $("shareHrEmailInput").value = "";
  if ($("shareHrPhoneInput")) $("shareHrPhoneInput").value = "";
  if ($("shareHrEmailSubject")) {
    $("shareHrEmailSubject").value = `New Student Enquiry (${enquiry.enquiryId}) – ${enquiry.interestedCourse}`;
  }
  if ($("shareIncludeConversation")) $("shareIncludeConversation").checked = true;
  populateShareHrSelect();
  refreshShareMessagePreview();
  showBanner($("shareHrAlert"), "");

  $("shareHrModal")?.classList.remove("rn-hidden");
}

function closeShareHrModal() {
  state.sharingEnquiryId = null;
  $("shareHrModal")?.classList.add("rn-hidden");
}

function handleShareHrContactChange() {
  const selectedId = $("shareHrContactSelect")?.value || "";
  const contact = state.hrContacts.find((c) => c.id === selectedId);
  if (contact) {
    if ($("shareHrEmailInput")) $("shareHrEmailInput").value = contact.email;
    if ($("shareHrPhoneInput")) $("shareHrPhoneInput").value = contact.phone || "";
  }
}

function handleShareWhatsApp() {
  const rawPhone = normalizePhone($("shareHrPhoneInput")?.value || "").replace(/^\+/, "");
  const message = String($("shareHrMessagePreview")?.value || "").trim();
  if (!message) {
    showBanner($("shareHrAlert"), "Enquiry message is empty.");
    return;
  }
  if (rawPhone && !/^[0-9]{10,15}$/.test(rawPhone)) {
    showBanner($("shareHrAlert"), "Please enter a valid HR WhatsApp number (with country code, 10–15 digits) or leave blank to choose in WhatsApp.");
    return;
  }
  const baseUrl = rawPhone ? `https://wa.me/${rawPhone}` : "https://wa.me/";
  const url = `${baseUrl}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
  showBanner($("shareHrAlert"), "WhatsApp opened with the pre-filled enquiry details.", "success");
}

function handleShareEmail() {
  const email = String($("shareHrEmailInput")?.value || "").trim();
  const subject = String($("shareHrEmailSubject")?.value || "New Student Enquiry – Rohil NextGen").trim();
  const body = String($("shareHrMessagePreview")?.value || "").trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showBanner($("shareHrAlert"), "Please select or enter a valid HR email address before sending.");
    return;
  }
  if (body.length > MAX_MAILTO_BODY_LEN) {
    showBanner(
      $("shareHrAlert"),
      "The full conversation is long for a mailto link. Opening your email client with the summary — or click 'Copy Enquiry Details' to paste the complete transcript.",
      "info"
    );
    const trimmedBody = body.slice(0, MAX_MAILTO_BODY_LEN) + "\n\n[Truncated — paste full copied conversation if needed.]";
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(trimmedBody)}`;
    return;
  }
  window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  showBanner($("shareHrAlert"), `Prepared email draft to ${email} for your review before sending.`, "success");
}

async function handleCopyEnquiry() {
  const text = String($("shareHrMessagePreview")?.value || "").trim();
  if (!text) return;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    showBanner($("shareHrAlert"), "Enquiry details copied to clipboard.", "success");
  } catch (err) {
    showBanner($("shareHrAlert"), "Could not copy automatically. Please select and copy the message text above.");
  }
}

function resetHrForm() {
  state.editingHrId = null;
  if ($("hrContactIdInput")) $("hrContactIdInput").value = "";
  if ($("hrNameInput")) $("hrNameInput").value = "";
  if ($("hrRoleInput")) $("hrRoleInput").value = "";
  if ($("hrEmailInput")) $("hrEmailInput").value = "";
  if ($("hrPhoneInput")) $("hrPhoneInput").value = "";
  if ($("hrActiveCheckbox")) $("hrActiveCheckbox").checked = true;
  if ($("saveHrContactBtn")) {
    $("saveHrContactBtn").innerHTML = '<i class="fas fa-plus" aria-hidden="true"></i> Add HR Contact';
  }
  $("cancelHrEditBtn")?.classList.add("rn-hidden");
}

function renderHrContactsList() {
  const wrap = $("hrContactsListWrap");
  if (!wrap) return;
  if (state.hrContacts.length === 0) {
    wrap.innerHTML =
      '<p style="color:var(--rn-muted);font-size:0.9rem;padding:12px 0;">No HR contacts configured yet. Add an authorized HR recipient above.</p>';
    return;
  }

  wrap.innerHTML = `
    <table class="rn-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Role</th>
          <th>Email</th>
          <th>WhatsApp / Phone</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${state.hrContacts
          .map(
            (c) => `
          <tr>
            <td><strong>${escapeHtml(c.name)}</strong></td>
            <td>${escapeHtml(c.role || "—")}</td>
            <td>${escapeHtml(c.email)}</td>
            <td>${escapeHtml(c.phone || "—")}</td>
            <td><span class="rn-enq-badge ${c.isActive ? "rn-enq-converted" : "rn-enq-inactive"}">${c.isActive ? "Active" : "Inactive"}</span></td>
            <td>
              <div class="rn-enq-actions">
                <button type="button" class="rn-btn rn-btn-secondary rn-btn-sm" data-hr-action="edit" data-hr-id="${escapeHtml(c.id)}">
                  <i class="fas fa-pen" aria-hidden="true"></i>
                </button>
                <button type="button" class="rn-btn rn-btn-secondary rn-btn-sm" data-hr-action="toggle" data-hr-id="${escapeHtml(c.id)}">
                  ${c.isActive ? "Disable" : "Enable"}
                </button>
                <button type="button" class="rn-btn rn-btn-danger rn-btn-sm" data-hr-action="delete" data-hr-id="${escapeHtml(c.id)}">
                  <i class="fas fa-trash" aria-hidden="true"></i>
                </button>
              </div>
            </td>
          </tr>`
          )
          .join("")}
      </tbody>
    </table>`;
}

function openHrContactsModal() {
  resetHrForm();
  showBanner($("hrContactsAlert"), "");
  renderHrContactsList();
  $("hrContactsModal")?.classList.remove("rn-hidden");
}

function closeHrContactsModal() {
  resetHrForm();
  $("hrContactsModal")?.classList.add("rn-hidden");
}

async function handleSaveHrContact(e) {
  e.preventDefault();
  if (!state.db) return;

  const name = String($("hrNameInput")?.value || "").trim();
  const role = String($("hrRoleInput")?.value || "").trim();
  const email = String($("hrEmailInput")?.value || "").trim().toLowerCase();
  const phone = normalizePhone($("hrPhoneInput")?.value || "");
  const isActive = $("hrActiveCheckbox")?.checked !== false;

  if (!name || name.length < 2 || name.length > 120) {
    showBanner($("hrContactsAlert"), "Please enter the HR contact name (2–120 characters).");
    return;
  }
  if (!email || email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showBanner($("hrContactsAlert"), "Please enter a valid HR email address.");
    return;
  }
  if (phone && !/^\+?[0-9]{10,15}$/.test(phone)) {
    showBanner($("hrContactsAlert"), "Please enter a valid phone/WhatsApp number (10–15 digits) or leave blank.");
    return;
  }

  const btn = $("saveHrContactBtn");
  if (btn) btn.disabled = true;
  showBanner($("hrContactsAlert"), "");

  try {
    await state.requireAdminUser?.();
    if (state.editingHrId) {
      await updateDoc(doc(state.db, HR_CONTACTS_COLLECTION, state.editingHrId), {
        name,
        role,
        email,
        phone,
        isActive,
        updatedAt: serverTimestamp()
      });
      const existing = state.hrContacts.find((c) => c.id === state.editingHrId);
      if (existing) Object.assign(existing, { name, role, email, phone, isActive });
      showBanner($("hrContactsAlert"), "HR contact updated.", "success");
    } else {
      const ref = await addDoc(collection(state.db, HR_CONTACTS_COLLECTION), {
        name,
        role,
        email,
        phone,
        isActive,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      state.hrContacts.push({ id: ref.id, name, role, email, phone, isActive });
      showBanner($("hrContactsAlert"), "HR contact added.", "success");
    }
    state.hrContacts.sort((a, b) => a.name.localeCompare(b.name));
    resetHrForm();
    renderHrContactsList();
    populateShareHrSelect();
  } catch (err) {
    showBanner($("hrContactsAlert"), err?.message || "Failed to save HR contact.");
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function handleHrTableAction(e) {
  const btn = e.target.closest("[data-hr-action]");
  if (!btn || !state.db) return;
  const action = btn.getAttribute("data-hr-action");
  const id = btn.getAttribute("data-hr-id");
  const contact = state.hrContacts.find((c) => c.id === id);
  if (!contact) return;

  if (action === "edit") {
    state.editingHrId = id;
    if ($("hrContactIdInput")) $("hrContactIdInput").value = id;
    if ($("hrNameInput")) $("hrNameInput").value = contact.name;
    if ($("hrRoleInput")) $("hrRoleInput").value = contact.role || "";
    if ($("hrEmailInput")) $("hrEmailInput").value = contact.email;
    if ($("hrPhoneInput")) $("hrPhoneInput").value = contact.phone || "";
    if ($("hrActiveCheckbox")) $("hrActiveCheckbox").checked = contact.isActive;
    if ($("saveHrContactBtn")) {
      $("saveHrContactBtn").innerHTML = '<i class="fas fa-save" aria-hidden="true"></i> Update HR Contact';
    }
    $("cancelHrEditBtn")?.classList.remove("rn-hidden");
    return;
  }

  try {
    await state.requireAdminUser?.();
    if (action === "toggle") {
      const next = !contact.isActive;
      await updateDoc(doc(state.db, HR_CONTACTS_COLLECTION, id), {
        name: contact.name,
        role: contact.role || "",
        email: contact.email,
        phone: contact.phone || "",
        isActive: next,
        updatedAt: serverTimestamp()
      });
      contact.isActive = next;
      renderHrContactsList();
      populateShareHrSelect();
      showBanner($("hrContactsAlert"), `HR contact ${next ? "enabled" : "disabled"}.`, "success");
    } else if (action === "delete") {
      if (!window.confirm(`Delete HR contact "${contact.name}" (${contact.email})?`)) return;
      await deleteDoc(doc(state.db, HR_CONTACTS_COLLECTION, id));
      state.hrContacts = state.hrContacts.filter((c) => c.id !== id);
      renderHrContactsList();
      populateShareHrSelect();
      showBanner($("hrContactsAlert"), "HR contact removed.", "success");
    }
  } catch (err) {
    showBanner($("hrContactsAlert"), err?.message || "Failed to update HR contact.");
  }
}

export function initEnquiriesAdmin({ db, requireAdminUser, onNotify } = {}) {
  state.db = db;
  state.requireAdminUser = requireAdminUser;
  state.onNotify = onNotify;

  if (state.isInitialized) return;
  state.isInitialized = true;

  // Filters & search
  ["enqSearchInput", "enqCourseFilter", "enqDateFilter", "enqStatusFilter", "enqSortSelect"].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener("input", renderEnquiriesTable);
    el.addEventListener("change", renderEnquiriesTable);
  });

  $("resetEnqFiltersBtn")?.addEventListener("click", () => {
    if ($("enqSearchInput")) $("enqSearchInput").value = "";
    if ($("enqCourseFilter")) $("enqCourseFilter").value = "";
    if ($("enqDateFilter")) $("enqDateFilter").value = "";
    if ($("enqStatusFilter")) $("enqStatusFilter").value = "";
    if ($("enqSortSelect")) $("enqSortSelect").value = "newest";
    renderEnquiriesTable();
  });

  $("refreshEnquiriesBtn")?.addEventListener("click", loadEnquiriesData);
  $("manageHrContactsBtn")?.addEventListener("click", openHrContactsModal);
  $("shareOpenHrManagerBtn")?.addEventListener("click", () => {
    openHrContactsModal();
  });

  // Table row actions
  $("enquiriesTableWrap")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-enq-action]");
    if (!btn) return;
    const action = btn.getAttribute("data-enq-action");
    const id = btn.getAttribute("data-enq-id");
    if (action === "view") openEnquiryDetailModal(id);
    else if (action === "share") openShareHrModal(id);
  });

  // Enquiry Details modal
  $("closeEnquiryModalBtn")?.addEventListener("click", closeEnquiryDetailModal);
  $("saveEnqStatusBtn")?.addEventListener("click", handleSaveEnquiryStatus);
  $("shareFromDetailBtn")?.addEventListener("click", () => {
    if (state.selectedEnquiryId) openShareHrModal(state.selectedEnquiryId);
  });

  // Share with HR modal
  $("closeShareHrModalBtn")?.addEventListener("click", closeShareHrModal);
  $("shareHrContactSelect")?.addEventListener("change", handleShareHrContactChange);
  $("shareIncludeConversation")?.addEventListener("change", refreshShareMessagePreview);
  $("shareViaWhatsappBtn")?.addEventListener("click", handleShareWhatsApp);
  $("shareViaEmailBtn")?.addEventListener("click", handleShareEmail);
  $("copyEnquiryBtn")?.addEventListener("click", handleCopyEnquiry);

  // HR Contacts modal
  $("closeHrContactsModalBtn")?.addEventListener("click", closeHrContactsModal);
  $("hrContactForm")?.addEventListener("submit", handleSaveHrContact);
  $("cancelHrEditBtn")?.addEventListener("click", resetHrForm);
  $("hrContactsListWrap")?.addEventListener("click", handleHrTableAction);

  // Close modals on backdrop click
  ["enquiryDetailModal", "shareHrModal", "hrContactsModal"].forEach((id) => {
    $(id)?.addEventListener("click", (e) => {
      if (e.target && e.target.id === id) {
        if (id === "enquiryDetailModal") closeEnquiryDetailModal();
        if (id === "shareHrModal") closeShareHrModal();
        if (id === "hrContactsModal") closeHrContactsModal();
      }
    });
  });
}
