import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db, staffTable } from "@workspace/db";
import {
  PortalLoginBody,
  PortalMeResponse,
  PortalSetPasswordBody,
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
    createdAt: m.createdAt instanceof Date ? m.createdAt.toISOString() : m.createdAt,
  };
}

router.post("/portal/login", async (req, res): Promise<void> => {
  const parsed = PortalLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const { username, password } = parsed.data;

  const [member] = await db
    .select()
    .from(staffTable)
    .where(eq(staffTable.portalUsername, username));

  if (!member || !member.portalEnabled || !member.passwordHash) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const valid = await bcrypt.compare(password, member.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  req.session.staffId = member.id;
  res.json(PortalMeResponse.parse(serializeSession(member)));
});

router.post("/portal/logout", async (req, res): Promise<void> => {
  req.session.destroy(() => {});
  res.json({ ok: true });
});

router.get("/portal/me", async (req, res): Promise<void> => {
  if (!req.session.staffId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [member] = await db
    .select()
    .from(staffTable)
    .where(eq(staffTable.id, req.session.staffId));

  if (!member || !member.portalEnabled) {
    req.session.destroy(() => {});
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  res.json(PortalMeResponse.parse(serializeSession(member)));
});

router.post("/portal/set-password", async (req, res): Promise<void> => {
  const parsed = PortalSetPasswordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { staffId, username, password } = parsed.data;

  const [existing] = await db
    .select()
    .from(staffTable)
    .where(eq(staffTable.id, staffId));

  if (!existing) {
    res.status(404).json({ error: "Staff member not found" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await db
    .update(staffTable)
    .set({ portalUsername: username, passwordHash, portalEnabled: true })
    .where(eq(staffTable.id, staffId));

  res.json({ ok: true });
});

export default router;
