import { requireUser } from "@/server/auth";
import { deleteRow, updateRow } from "@/server/sheets";
import { assertSameOrigin, errorResponse, json, readJson, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const rowId = requireUuid((await ctx.params).id, "identifiant de ligne");
    const body = await readJson(req);
    const row = await updateRow(user.id, rowId, body.cells);
    return json({ row });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const rowId = requireUuid((await ctx.params).id, "identifiant de ligne");
    const result = await deleteRow(user.id, rowId);
    return json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
