import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, eventsTable, portalRequestsTable, staffTable } from "@workspace/db";

const router: IRouter = Router();

function requireAdmin(
  req: Parameters<Parameters<typeof router.get>[1]>[0],
  res: Parameters<Parameters<typeof router.get>[1]>[1]
): boolean {
  if (!req.session.adminDiscordId) {
    res.status(401).json({ error: "Not authenticated" });
    return false;
  }
  return true;
}

function serializeEvent(e: typeof eventsTable.$inferSelect) {
  return {
    id: e.id,
    title: e.title,
    description: e.description,
    type: e.type,
    startAt: e.startAt instanceof Date ? e.startAt.toISOString() : e.startAt,
    endAt: e.endAt instanceof Date ? e.endAt.toISOString() : (e.endAt ?? null),
    location: e.location,
    createdAt: e.createdAt instanceof Date ? e.createdAt.toISOString() : e.createdAt,
  };
}

// ── Events CRUD ───────────────────────────────────────────────────────────────

router.get("/admin/events", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const events = await db.select().from(eventsTable).orderBy(eventsTable.startAt);
  res.json(events.map(serializeEvent));
});

router.post("/admin/events", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const { title, description, type, startAt, endAt, location } = req.body as Record<string, string>;
  if (!title?.trim() || !startAt) { res.status(400).json({ error: "title and startAt are required" }); return; }
  const [event] = await db
    .insert(eventsTable)
    .values({
      title: title.trim(),
      description: description?.trim() || null,
      type: type || "general",
      startAt: new Date(startAt),
      endAt: endAt ? new Date(endAt) : null,
      location: location?.trim() || null,
    })
    .returning();
  res.status(201).json(serializeEvent(event));
});

router.delete("/admin/events/:id", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(eventsTable).where(eq(eventsTable.id, id));
  res.sendStatus(204);
});

// ── Staff Requests (admin view) ───────────────────────────────────────────────

router.get("/admin/requests", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const rows = await db
    .select({
      id: portalRequestsTable.id,
      staffId: portalRequestsTable.staffId,
      staffName: staffTable.name,
      type: portalRequestsTable.type,
      message: portalRequestsTable.message,
      status: portalRequestsTable.status,
      createdAt: portalRequestsTable.createdAt,
    })
    .from(portalRequestsTable)
    .leftJoin(staffTable, eq(portalRequestsTable.staffId, staffTable.id))
    .orderBy(desc(portalRequestsTable.createdAt));
  res.json(
    rows.map((r) => ({
      ...r,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    }))
  );
});

router.patch("/admin/requests/:id", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { status } = req.body as { status: string };
  if (!["pending", "approved", "denied"].includes(status)) {
    res.status(400).json({ error: "status must be pending, approved, or denied" }); return;
  }
  await db.update(portalRequestsTable).set({ status }).where(eq(portalRequestsTable.id, id));
  res.json({ ok: true });
});

export default router;
