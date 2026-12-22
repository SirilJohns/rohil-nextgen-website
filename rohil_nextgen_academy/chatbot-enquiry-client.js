import { doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { db } from "./assessment/firebase-config.js";

export const ENQUIRIES_COLLECTION = "chatbotEnquiries";

export function normalizeMobile(value) {
  return String(value || "").replace(/[\s\-()]/g, "").trim();
}

export function generateEnquiryId(dateObj) {
  const d = dateObj instanceof Date ? dateObj : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let rand = "";
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint8Array(6);
    crypto.getRandomValues(arr);
    for (let i = 0; i < 6; i++) rand += chars[arr[i] % chars.length];
  } else {
    for (let i = 0; i < 6; i++) rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `RNQ-${y}${m}${day}-${rand}`;
}

export function formatEnquiryDate(dateObj) {
  const d = dateObj instanceof Date ? dateObj : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatEnquiryTime(dateObj) {
  const d = dateObj instanceof Date ? dateObj : new Date();
  return d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  }).slice(0, 32);
}

export function buildDedupeKey(email, mobile, course, enquiryDate) {
  const raw = [
    String(email || "").trim().toLowerCase(),
    normalizeMobile(mobile),
    String(course || "").trim().toLowerCase().replace(/\s+/g, " "),
    String(enquiryDate || "").trim()
  ].join("|");
  return raw.slice(0, 220);
}

export function sanitizeConversation(entries) {
  if (!Array.isArray(entries)) return [];
  const cleaned = [];
  const recent = entries.slice(-100);
  for (const entry of recent) {
    if (!entry) continue;
    const sender = entry.sender === "user" ? "user" : "bot";
    const text = String(entry.text || "").replace(/\s+/g, " ").trim().slice(0, 1200);
    const timestamp = String(entry.timestamp || new Date().toISOString()).slice(0, 40);
    if (!text) continue;
    cleaned.push({ sender, text, timestamp });
  }
  return cleaned;
}

export function validateEnquiryPayload(raw) {
  const errors = {};
  const fullName = String(raw?.fullName || "").trim();
  const mobile = normalizeMobile(raw?.mobile);
  const email = String(raw?.email || "").trim().toLowerCase();
  const interestedCourse = String(raw?.interestedCourse || "").trim();
  const consentGiven = raw?.consentGiven === true;

  if (!fullName || fullName.length < 2 || fullName.length > 120) {
    errors.fullName = "Please enter your full name (2–120 characters).";
  }
  if (!/^\+?[0-9]{10,15}$/.test(mobile)) {
    errors.mobile = "Please enter a valid mobile number (10–15 digits).";
  }
  if (!email || email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Please enter a valid email address.";
  }
  if (!interestedCourse || interestedCourse.length < 2 || interestedCourse.length > 160) {
    errors.interestedCourse = "Please select or enter an interested course.";
  }
  if (!consentGiven) {
    errors.consent = "Please provide consent before submitting your details.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      fullName,
      mobile,
      email,
      interestedCourse,
      consentGiven
    }
  };
}

/**
 * Saves a validated chatbot enquiry to Cloud Firestore (`chatbotEnquiries/{enquiryId}`).
 * Uses the existing Firebase project (`rohil-nextgen-assessment`) with zero exposed credentials.
 */
export async function submitChatbotEnquiry(rawPayload) {
  const validation = validateEnquiryPayload(rawPayload);
  if (!validation.valid) {
    const err = new Error(Object.values(validation.errors)[0] || "Invalid enquiry details.");
    err.validationErrors = validation.errors;
    err.isValidationError = true;
    throw err;
  }

  const now = new Date();
  const enquiryDate = rawPayload?.enquiryDate || formatEnquiryDate(now);
  const enquiryTime = rawPayload?.enquiryTime || formatEnquiryTime(now);
  const enquiryId =
    typeof rawPayload?.enquiryId === "string" && /^RNQ-[0-9]{8}-[A-Z0-9]{6}$/.test(rawPayload.enquiryId)
      ? rawPayload.enquiryId
      : generateEnquiryId(now);
  const { fullName, mobile, email, interestedCourse, consentGiven } = validation.sanitized;
  const dedupeKey = buildDedupeKey(email, mobile, interestedCourse, enquiryDate);
  const conversation = sanitizeConversation(rawPayload?.conversation);

  const docData = {
    enquiryId,
    fullName,
    mobile,
    email,
    interestedCourse,
    conversation,
    enquiryDate,
    enquiryTime,
    status: "New",
    consentGiven,
    consentTimestamp: rawPayload?.consentTimestamp || now.toISOString(),
    source: "chatbot",
    dedupeKey,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  await setDoc(doc(db, ENQUIRIES_COLLECTION, enquiryId), docData);

  return {
    enquiryId,
    fullName,
    mobile,
    email,
    interestedCourse,
    enquiryDate,
    enquiryTime,
    status: "New",
    dedupeKey
  };
}
