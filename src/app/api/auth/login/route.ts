import { query } from "@/server/db";
import {
  createSession,
  isValidEmail,
  normalizeEmail,
  toSessionUser,
  verifyPassword,
} from "@/server/auth";
import { ApiError, assertSameOrigin, clientIp, errorResponse, json, rateLimit, readJson } from "@/server/http";

export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    await rateLimit(`login-ip:${clientIp(req)}`, 30, 15 * 60 * 1000);
    const body = await readJson(req);
    const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!isValidEmail(email) || !password) {
      throw new ApiError(400, "invalid_input", "Renseignez votre email et votre mot de passe.");
    }
    await rateLimit(`login-email:${email}`, 10, 15 * 60 * 1000);

    const rows = await query<{
      id: string;
      email: string;
      name: string;
      language: "fr" | "en";
      default_output_mode: "table" | "pages";
      created_at: Date;
      password_hash: string;
    }>(
      `select id, email, name, language, default_output_mode, created_at, password_hash
         from profiles where lower(email) = $1`,
      [email],
    );
    const profile = rows[0];
    if (!profile || !verifyPassword(password, profile.password_hash)) {
      throw new ApiError(401, "unauthenticated", "Email ou mot de passe incorrect.");
    }
    await createSession(profile.id);
    return json({ user: toSessionUser(profile) });
  } catch (error) {
    return errorResponse(error);
  }
}
