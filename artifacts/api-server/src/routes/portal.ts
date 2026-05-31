import { Router, type IRouter } from "express";
import { eq, gte, desc } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, staffTable, eventsTable, portalRequestsTable } from "@workspace/db";
import {
  PortalLoginBody,
  PortalMeResponse,
  PortalSetPasswordBody,
  PortalSubmitRequestBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeSession(m: typeof staffTable.$inferSelect) {
  return {
    id: m.id,
    name: m.name,
    role: m.role,
    department: m.department,
    departmentRole: m.departmentRole,
    bio: m.bio,
    avatarUrl: m.avatarUrl,
    discordUsername: m.discordUsername,
    discordUrl: m.discordUrl,
    robloxUsername: m.robloxUsername,
    robloxUrl: m.robloxUrl,
    twitterUrl: m.twitterUrl,
    youtubeUrl: m.youtubeUrl,
    twitchUrl: m.twitchUrl,
    githubUrl: m.githubUrl,
    websiteUrl: m.websiteUrl,
    portalUsername: m.portalUsername,
    shiftsCompleted: m.shiftsCompleted,
    trainingsCompleted: m.trainingsCompleted,
    awardsEarned: m.awardsEarned,
    warningCount: m.warningCount,
    timezone: m.timezone,
    favoriteRole: m.favoriteRole,
    isSpotlight: m.isSpotlight,
    createdAt: m.createdAt instanceof Date ? m.createdAt.toISOString() : m.createdAt,
  };
}

// ── Auth ─────────────────────────────────────────────────────────────────────

router.post("/portal/login", async (req, res): Promise<void> => {
  const parsed = PortalLoginBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid request" }); return; }
  const { username, password } = parsed.data;

  const [member] = await db.select().from(staffTable).where(eq(staffTable.portalUsername, username));
  if (!member || !member.portalEnabled || !member.passwordHash) {
    res.status(401).json({ error: "Invalid credentials" }); return;
  }
  const valid = await bcrypt.compare(password, member.passwordHash);
  if (!valid) { res.status(401).json({ error: "Invalid credentials" }); return; }

  req.session.staffId = member.id;
  res.json(PortalMeResponse.parse(serializeSession(member)));
});

router.post("/portal/logout", async (req, res): Promise<void> => {
  req.session.destroy(() => {});
  res.json({ ok: true });
});

router.get("/portal/me", async (req, res): Promise<void> => {
  if (!req.session.staffId) { res.status(401).json({ error: "Not authenticated" }); return; }
  const [member] = await db.select().from(staffTable).where(eq(staffTable.id, req.session.staffId));
  if (!member || !member.portalEnabled) {
    req.session.destroy(() => {});
    res.status(401).json({ error: "Not authenticated" }); return;
  }
  res.json(PortalMeResponse.parse(serializeSession(member)));
});

router.post("/portal/set-password", async (req, res): Promise<void> => {
  const parsed = PortalSetPasswordBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { staffId, username, password } = parsed.data;

  const [existing] = await db.select().from(staffTable).where(eq(staffTable.id, staffId));
  if (!existing) { res.status(404).json({ error: "Staff member not found" }); return; }

  const passwordHash = await bcrypt.hash(password, 12);
  await db.update(staffTable).set({ portalUsername: username, passwordHash, portalEnabled: true }).where(eq(staffTable.id, staffId));
  res.json({ ok: true });
});

// ── Events ────────────────────────────────────────────────────────────────────

router.get("/portal/events", async (req, res): Promise<void> => {
  const now = new Date();
  const events = await db
    .select()
    .from(eventsTable)
    .where(gte(eventsTable.startAt, now))
    .orderBy(eventsTable.startAt)
    .limit(15);
  res.json(
    events.map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description,
      type: e.type,
      startAt: e.startAt instanceof Date ? e.startAt.toISOString() : e.startAt,
      endAt: e.endAt instanceof Date ? e.endAt.toISOString() : (e.endAt ?? null),
      location: e.location,
      createdAt: e.createdAt instanceof Date ? e.createdAt.toISOString() : e.createdAt,
    }))
  );
});

// ── Recognition ───────────────────────────────────────────────────────────────

router.get("/portal/recognition", async (req, res): Promise<void> => {
  const staff = await db
    .select({
      id: staffTable.id,
      name: staffTable.name,
      role: staffTable.role,
      department: staffTable.department,
      avatarUrl: staffTable.avatarUrl,
      isSpotlight: staffTable.isSpotlight,
      awardsEarned: staffTable.awardsEarned,
    })
    .from(staffTable)
    .where(eq(staffTable.isSpotlight, true))
    .orderBy(desc(staffTable.awardsEarned));
  res.json(staff);
});

// ── Requests ──────────────────────────────────────────────────────────────────

router.get("/portal/requests", async (req, res): Promise<void> => {
  if (!req.session.staffId) { res.status(401).json({ error: "Not authenticated" }); return; }
  const requests = await db
    .select()
    .from(portalRequestsTable)
    .where(eq(portalRequestsTable.staffId, req.session.staffId))
    .orderBy(desc(portalRequestsTable.createdAt));
  res.json(
    requests.map((r) => ({
      id: r.id,
      staffId: r.staffId,
      type: r.type,
      message: r.message,
      status: r.status,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    }))
  );
});

router.post("/portal/requests", async (req, res): Promise<void> => {
  if (!req.session.staffId) { res.status(401).json({ error: "Not authenticated" }); return; }
  const parsed = PortalSubmitRequestBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid request" }); return; }
  const [request] = await db
    .insert(portalRequestsTable)
    .values({ staffId: req.session.staffId, type: parsed.data.type, message: parsed.data.message })
    .returning();
  res.status(201).json({
    id: request.id,
    staffId: request.staffId,
    type: request.type,
    message: request.message,
    status: request.status,
    createdAt: request.createdAt instanceof Date ? request.createdAt.toISOString() : request.createdAt,
  });
});

export default router;
