import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  deleteUser,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { auth } from "./firebase-config.js";
import { APPROVED_COURSES, saveStudentProfile } from "./firestore-service.js";

const ensurePersistenceReady = () =>
  auth?._rnPersistencePromise ? auth._rnPersistencePromise : Promise.resolve();

/**
 * Normalizes a phone string by removing spaces, hyphens, and parentheses.
 */
export function normalizePhone(value) {
  return String(value || "").replace(/[\s\-()]/g, "").trim();
}

/**
 * Validates registration input fields before calling Firebase Auth.
 * Aligned strictly with Cloud Firestore `students/{uid}` rules:
 * - fullName: 2..120 chars
 * - phone & alternatePhone: 10..15 total chars (including optional leading '+'), digits >= 10
 * Returns field-keyed `fieldErrors` alongside `errors` and `sanitized` values.
 */
export function validateRegistrationInput(formValues) {
  const fieldErrors = {};
  const fullName = String(formValues.fullName || "").trim();
  const email = String(formValues.email || "").trim().toLowerCase();
  const password = String(formValues.password || "");
  const confirmPassword = String(formValues.confirmPassword || "");
  const phone = normalizePhone(formValues.phone);
  const alternatePhone = normalizePhone(formValues.alternatePhone);
  const courseId = String(formValues.courseId || "").trim();

  if (!fullName) {
    fieldErrors.fullName = "Full name is required.";
  } else if (fullName.length < 2 || fullName.length > 120) {
    fieldErrors.fullName = "Full name must be between 2 and 120 characters.";
  }

  if (!email) {
    fieldErrors.email = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = "Enter a valid email address.";
  }

  if (!password) {
    fieldErrors.password = "Password is required.";
  } else if (password.length < 6) {
    fieldErrors.password = "Password must contain at least 6 characters.";
  }

  if (!confirmPassword) {
    fieldErrors.confirmPassword = "Confirm password is required.";
  } else if (password !== confirmPassword) {
    fieldErrors.confirmPassword = "Passwords do not match.";
  }

  const isValidPhone = (val) =>
    val.length >= 10 &&
    val.length <= 15 &&
    /^\+?[0-9]+$/.test(val) &&
    val.replace(/^\+/, "").length >= 10;

  if (!phone) {
    fieldErrors.phone = "Phone number is required.";
  } else if (!isValidPhone(phone)) {
    fieldErrors.phone = "Enter a valid phone number (10 to 15 characters).";
  }

  if (!alternatePhone) {
    fieldErrors.alternatePhone = "Alternate phone number is required.";
  } else if (!isValidPhone(alternatePhone)) {
    fieldErrors.alternatePhone = "Enter a valid alternate phone number (10 to 15 characters).";
  } else if (phone && alternatePhone === phone) {
    fieldErrors.alternatePhone = "Alternate phone number must be different from your primary phone number.";
  }

  const matchedCourse = APPROVED_COURSES.find((c) => c.courseId === courseId && c.isActive !== false);
  if (!courseId) {
    fieldErrors.courseId = "Please select a course.";
  } else if (!matchedCourse) {
    fieldErrors.courseId = "Please select a valid course from the approved list.";
  }

  const errors = Object.values(fieldErrors);

  return {
    valid: errors.length === 0,
    errors,
    fieldErrors,
    sanitized: {
      fullName,
      email,
      password,
      phone,
      alternatePhone,
      courseId: matchedCourse ? matchedCourse.courseId : "",
      courseTitle: matchedCourse ? matchedCourse.title : ""
    }
  };
}

/**
 * Validates a single registration field reusing `validateRegistrationInput`.
 */
export function validateRegistrationField(fieldKey, formValues) {
  const result = validateRegistrationInput(formValues);
  return result.fieldErrors[fieldKey] || "";
}

/**
 * Maps Firebase Auth and Firestore error codes to user-friendly messages.
 */
export function formatFirebaseError(error) {
  const code = error?.code || "";
  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/weak-password":
      return "Password must contain at least 6 characters.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Invalid email or password. Please check your credentials and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a few minutes before trying again.";
    case "auth/network-request-failed":
      return "Network connection error. Please check your internet connection and try again.";
    case "auth/operation-not-allowed":
      return "Email/Password registration is currently disabled.";
    case "permission-denied":
      return "Unable to save your student profile due to Firestore permissions.";
    default:
      return error?.message || "Unexpected registration error. Please try again.";
  }
}

/**
 * Registers a student in Firebase Email/Password Auth and stores their profile in Firestore (`students/{uid}`).
 * Rolls back the Firebase Auth user if Firestore profile creation fails so retry remains clean.
 */
export async function registerStudent(formValues) {
  const validation = validateRegistrationInput(formValues);
  if (!validation.valid) {
    const err = new Error(validation.errors[0]);
    err.validationErrors = validation.errors;
    err.fieldErrors = validation.fieldErrors;
    err.isValidationError = true;
    throw err;
  }

  const { fullName, email, password, phone, alternatePhone, courseId, courseTitle } = validation.sanitized;

  let credential;
  try {
    await ensurePersistenceReady();
    credential = await createUserWithEmailAndPassword(auth, email, password);
  } catch (authErr) {
    const mapped = new Error(formatFirebaseError(authErr));
    mapped.code = authErr?.code;
    throw mapped;
  }

  try {
    await updateProfile(credential.user, { displayName: fullName });
    const profile = await saveStudentProfile(credential.user.uid, {
      fullName,
      email,
      phone,
      alternatePhone,
      courseId,
      courseTitle
    });

    return {
      user: credential.user,
      profile,
      profileSaved: true
    };
  } catch (profileErr) {
    try {
      await deleteUser(credential.user);
    } catch {
      // Ignore rollback error if offline; surface primary profile failure
    }
    const err = new Error(
      profileErr?.code === "auth/network-request-failed" || profileErr?.code === "unavailable"
        ? "Network connection error while saving your student profile."
        : "Unable to save your student profile. Please try again."
    );
    err.code = profileErr?.code || "profile-save-failed";
    throw err;
  }
}

/**
 * Signs in an existing student with email and password.
 */
export async function loginStudent(email, password) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid email address.");
  }
  if (!password) {
    throw new Error("Please enter your password.");
  }
  await ensurePersistenceReady();
  const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
  return credential.user;
}

/**
 * Sends a Firebase password reset email.
 */
export async function resetStudentPassword(email) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid email address to reset your password.");
  }
  await sendPasswordResetEmail(auth, cleanEmail);
}

/**
 * Signs out the currently logged-in student.
 */
export async function logoutStudent() {
  await signOut(auth);
}

/**
 * Awaits initial Firebase Authentication session restoration before UI routing.
 */
export async function waitForStudentAuthReady() {
  if (typeof auth?._rnWaitReady === "function") {
    await auth._rnWaitReady();
  } else if (auth && typeof auth.authStateReady === "function") {
    try {
      await auth.authStateReady();
    } catch {
      // Ignore mock/offline readiness errors; onAuthStateChanged will settle
    }
  }
}

/**
 * Subscribes to Firebase Authentication state changes.
 */
export function subscribeToAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}
