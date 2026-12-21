import { destroySession } from "@/server/auth";
import { assertSameOrigin, errorResponse, json } from "@/server/http";

export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    await destroySession();
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
