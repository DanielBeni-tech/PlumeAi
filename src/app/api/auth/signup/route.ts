import { query } from "@/server/db";
import {
  createSession,
  hashPassword,
  isValidEmail,
  normalizeEmail,
  toSessionUser,
  validatePassword,
} from "@/server/auth";
import { ApiError, assertSameOrigin, clientIp, errorResponse, json, rateLimit, readJson } from "@/server/http";

export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    await rateLimit(`signup:${clientIp(req)}`, 10, 60 * 60 * 1000);
    const body = await readJson(req);
    const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ").slice(0, 120) : "";
    if (name.length < 1) throw new ApiError(400, "invalid_input", "Indiquez votre nom.");
    const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
    if (!isValidEmail(email)) throw new ApiError(400, "invalid_input", "Adresse email invalide.");
    const password = validatePassword(body.password);
    const language = body.language === "en" ? "en" : "fr";
    const outputMode = body.defaultOutputMode === "pages" ? "pages" : "table";

    const existing = await query("select 1 from profiles where lower(email) = $1", [email]);
    if (existing[0]) throw new ApiError(409, "conflict", "Un compte existe déjà avec cet email.");

    const rows = await query<{
      id: string;
      email: string;
      name: string;
      language: "fr" | "en";
      default_output_mode: "table" | "pages";
      created_at: Date;
    }>(
      `insert into profiles (email, password_hash, name, language, default_output_mode)
       values ($1, $2, $3, $4, $5)
       returning id, email, name, language, default_output_mode, created_at`,
      [email, hashPassword(password), name, language, outputMode],
    );
    await createSession(rows[0].id);
    return json({ user: toSessionUser(rows[0]) }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
