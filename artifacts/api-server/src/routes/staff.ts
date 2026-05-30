import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, staffTable } from "@workspace/db";
import {
  CreateStaffBody,
  UpdateStaffBody,
  UpdateStaffParams,
  GetStaffParams,
  DeleteStaffParams,
  GetStaffResponse,
  UpdateStaffResponse,
  ListStaffResponse,
  GetStaffStatsResponse,
} from "@workspace/api-zod";

function serializeMember(m: typeof staffTable.$inferSelect) {
  return { ...m, createdAt: m.createdAt instanceof Date ? m.createdAt.toISOString() : m.createdAt };
}

const router: IRouter = Router();

router.get("/staff/stats", async (_req, res): Promise<void> => {
  const allStaff = await db.select().from(staffTable);
  const roleMap: Record<string, number> = {};
  for (const member of allStaff) {
    roleMap[member.role] = (roleMap[member.role] ?? 0) + 1;
  }
  const roleBreakdown = Object.entries(roleMap).map(([role, count]) => ({ role, count }));
  res.json(GetStaffStatsResponse.parse({ total: allStaff.length, roleBreakdown }));
});

router.get("/staff", async (_req, res): Promise<void> => {
  const staff = await db
    .select()
    .from(staffTable)
    .orderBy(asc(staffTable.sortOrder), asc(staffTable.createdAt));
  res.json(ListStaffResponse.parse(staff.map(serializeMember)));
});

router.post("/staff", async (req, res): Promise<void> => {
  const parsed = CreateStaffBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [member] = await db.insert(staffTable).values(parsed.data).returning();
  res.status(201).json(GetStaffResponse.parse(serializeMember(member)));
});

router.get("/staff/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetStaffParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [member] = await db
    .select()
    .from(staffTable)
    .where(eq(staffTable.id, params.data.id));
  if (!member) {
    res.status(404).json({ error: "Staff member not found" });
    return;
  }
  res.json(GetStaffResponse.parse(serializeMember(member)));
});

router.patch("/staff/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateStaffParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateStaffBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [member] = await db
    .update(staffTable)
    .set(parsed.data)
    .where(eq(staffTable.id, params.data.id))
    .returning();
  if (!member) {
    res.status(404).json({ error: "Staff member not found" });
    return;
  }
  res.json(UpdateStaffResponse.parse(serializeMember(member)));
});

router.delete("/staff/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteStaffParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [member] = await db
    .delete(staffTable)
    .where(eq(staffTable.id, params.data.id))
    .returning();
  if (!member) {
    res.status(404).json({ error: "Staff member not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
