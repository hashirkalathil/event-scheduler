const messages: Record<string, string> = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/email-already-in-use": "This email already has an account. Sign in instead.",
  "auth/weak-password": "Use at least 8 characters.",
  "auth/too-many-requests": "Too many attempts. Try again later.",
  "auth/network-request-failed": "No internet connection.",
  "auth/unauthorized-domain": "Sign-in isn't enabled for this website yet. Ask the admin to add this domain in Firebase.",
  "auth/operation-not-allowed": "This sign-in method isn't enabled yet. Ask the admin to turn it on in Firebase.",
};

export function authMessage(error: unknown) {
  const code = (error as { code?: string }).code ?? "";
  if (code === "auth/popup-closed-by-user") return "";
  return messages[code] ?? "Something went wrong. Try again.";
}
