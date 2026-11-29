import { NextResponse } from "next/server";
import { auth } from "../../../lib/firebaseAdmin";

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

export async function POST(req) {
  try {
    const { email, password } = await req.json();
    const apiKey = process.env.FIREBASE_WEB_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { message: "Account sign-in is not configured on this server." },
        { status: 503 }
      );
    }
    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return NextResponse.json({ message: "Email and password are required." }, { status: 400 });
    }

    const identityResponse = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
        cache: "no-store",
      }
    );
    const identity = await identityResponse.json().catch(() => ({}));
    if (!identityResponse.ok || !identity.idToken || !identity.localId) {
      return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
    }

    const sessionCookie = await auth.createSessionCookie(identity.idToken, {
      expiresIn: SESSION_DURATION_MS,
    });
    const response = NextResponse.json({ success: true, uid: identity.localId });
    response.cookies.set("__session", sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DURATION_MS / 1000,
    });
    return response;
  } catch (error) {
    console.error("[LOGIN_ERROR]", error);
    return NextResponse.json({ message: "Unable to sign in right now." }, { status: 500 });
  }
}
