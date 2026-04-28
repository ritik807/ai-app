import crypto from "crypto";
import { type Request, type Response } from "express";
import { SessionModel } from "@workspace/db";
import type { AuthUser } from "@workspace/api-zod";

// Cookie name and time-to-live used by the session.
export const SESSION_COOKIE = "sid";
export const SESSION_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days in ms

// What we keep in the sessions table per logged-in user. For email/password
// auth we only need the user object — there are no OAuth tokens to refresh.
export interface SessionData {
  user: AuthUser;
}

export async function createSession(data: SessionData): Promise<string> {
  // Random opaque session id (256 bits). Stored as the cookie value and the
  // primary key of the sessions row.
  const sid = crypto.randomBytes(32).toString("hex");
  await SessionModel.create({
    sid,
    sess: data as unknown as Record<string, unknown>,
    expire: new Date(Date.now() + SESSION_TTL),
  });
  return sid;
}

export async function getSession(sid: string): Promise<SessionData | null> {
  const row = await SessionModel.findOne({ sid }).lean();

  if (!row || row.expire < new Date()) {
    if (row) await deleteSession(sid);
    return null;
  }

  return row.sess as unknown as SessionData;
}

export async function deleteSession(sid: string): Promise<void> {
  await SessionModel.deleteOne({ sid });
}

export async function clearSession(
  res: Response,
  sid?: string,
): Promise<void> {
  if (sid) await deleteSession(sid);
  res.clearCookie(SESSION_COOKIE, { path: "/" });
}

// Resolve the session id from either the `sid` cookie (browser) or an
// `Authorization: Bearer <sid>` header (mobile/curl).
export function getSessionId(req: Request): string | undefined {
  const authHeader = req.headers["authorization"];
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  return req.cookies?.[SESSION_COOKIE];
}

// Helper used by the login/signup routes to set the session cookie.
export function setSessionCookie(res: Response, sid: string) {
  res.cookie(SESSION_COOKIE, sid, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL,
  });
}
