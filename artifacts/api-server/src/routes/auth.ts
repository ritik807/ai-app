import bcrypt from "bcryptjs";
import { Router, type IRouter, type Request, type Response } from "express";
import {
  GetCurrentAuthUserResponse,
  SignupWithEmailPasswordBody,
  LoginWithEmailPasswordBody,
  SignupWithEmailPasswordResponse,
} from "@workspace/api-zod";
import { UserModel } from "@workspace/db";
import {
  clearSession,
  getSessionId,
  createSession,
  setSessionCookie,
  type SessionData,
} from "../lib/auth";

const router: IRouter = Router();

// Cost factor for bcrypt. 10 is a good balance between security and speed
// for a server-side hash done on every signup/login.
const BCRYPT_COST = 10;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * GET /api/auth/user
 * Returns the currently authenticated user, or { user: null }.
 */
router.get("/auth/user", (req: Request, res: Response) => {
  res.json(
    GetCurrentAuthUserResponse.parse({
      user: req.isAuthenticated() ? req.user : null,
    }),
  );
});

/**
 * POST /api/auth/signup
 * Creates a new account from { email, password, firstName?, lastName? }
 * and immediately starts a session for the new user.
 */
router.post("/auth/signup", async (req: Request, res: Response) => {
  const parsed = SignupWithEmailPasswordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid signup payload",
    });
    return;
  }

  const email = normalizeEmail(parsed.data.email);
  const { password, firstName, lastName } = parsed.data;

  // Check whether an account already exists for this email.
  const existing = await UserModel.findOne({ email });

  if (existing) {
    res.status(409).json({ error: "An account with this email already exists" });
    return;
  }

  // Hash the password before storing it. Plain text passwords are never
  // written to the database.
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  const user = await UserModel.create({
    email,
    passwordHash,
    firstName: firstName ?? undefined,
    lastName: lastName ?? undefined,
  });

  // Start a session immediately so the user is logged in right after signup.
  const sessionData: SessionData = {
    user: {
      id: user._id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      profileImageUrl: user.profileImageUrl,
    },
  };
  const sid = await createSession(sessionData);
  setSessionCookie(res, sid);

  res.json(SignupWithEmailPasswordResponse.parse({ user: sessionData.user }));
});

/**
 * POST /api/auth/login
 * Verifies credentials and starts a session.
 */
router.post("/auth/login", async (req: Request, res: Response) => {
  const parsed = LoginWithEmailPasswordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid login payload",
    });
    return;
  }

  const email = normalizeEmail(parsed.data.email);
  const { password } = parsed.data;

  const user = await UserModel.findOne({ email });

  // Use the same generic error for "no such user" and "wrong password" so
  // we don't leak which emails are registered.
  const genericError = "Invalid email or password";

  if (!user || !user.passwordHash) {
    res.status(401).json({ error: genericError });
    return;
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    res.status(401).json({ error: genericError });
    return;
  }

  const sessionData: SessionData = {
    user: {
      id: user._id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      profileImageUrl: user.profileImageUrl,
    },
  };
  const sid = await createSession(sessionData);
  setSessionCookie(res, sid);

  res.json(SignupWithEmailPasswordResponse.parse({ user: sessionData.user }));
});

/**
 * POST /api/auth/logout
 * Clears the session and the session cookie.
 */
router.post("/auth/logout", async (req: Request, res: Response) => {
  const sid = getSessionId(req);
  await clearSession(res, sid);
  res.json({ success: true });
});

export default router;
