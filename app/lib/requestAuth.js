import { auth } from "./firebaseAdmin";

function readSessionCookie(req) {
  const frameworkCookie = req.cookies?.get?.("__session");
  if (frameworkCookie?.value) return frameworkCookie.value;

  const header = req.headers.get("cookie") || "";
  for (const entry of header.split(";")) {
    const separator = entry.indexOf("=");
    if (separator < 0) continue;
    const name = entry.slice(0, separator).trim();
    if (name !== "__session") continue;
    const value = entry.slice(separator + 1).trim();
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }
  return null;
}

export async function getAuthenticatedUid(req) {
  const sessionCookie = readSessionCookie(req);
  if (!sessionCookie) return null;
  try {
    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    return decoded.uid || null;
  } catch {
    return null;
  }
}
