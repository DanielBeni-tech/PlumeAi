import { requireUser } from "@/server/auth";
import { getUsage } from "@/server/quota";
import { errorResponse, json } from "@/server/http";

export async function GET() {
  try {
    const user = await requireUser();
    return json(await getUsage(user.id));
  } catch (error) {
    return errorResponse(error);
  }
}
