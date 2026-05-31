import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, adminAllowlistTable } from "@workspace/db";
import { logger } from "../lib/logger";

const router: IRouter = Router();
const DISCORD_API = "https://discord.com/api/v10";

function getRedirectUri(): string {
  const domains = process.env.REPLIT_DOMAINS;
  const devDomain = process.env.REPLIT_DEV_DOMAIN;
  if (domains) return `https://${domains.split(",")[0]}/api/auth/discord/callback`;
  if (devDomain) return `https://${devDomain}/api/auth/discord/callback`;
  return "http://localhost:80/api/auth/discord/callback";
}

function getAdminRoleIds(): string[] {
  return (process.env.DISCORD_ADMIN_ROLE_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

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

// ── OAuth flow ───────────────────────────────────────────────────────────────

router.get("/auth/discord", (req, res): void => {
  const clientId = process.env.DISCORD_CLIENT_ID;
  if (!clientId) { res.status(500).send("DISCORD_CLIENT_ID is not configured."); return; }
  const state = Math.random().toString(36).substring(2, 18);
  req.session.oauthState = state;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getRedirectUri(),
    response_type: "code",
    scope: "identify guilds.members.read",
    state,
  });
  res.redirect(`https://discord.com/oauth2/authorize?${params.toString()}`);
});

router.get("/auth/discord/callback", async (req, res): Promise<void> => {
  const { code, state, error } = req.query as Record<string, string>;

  if (error) { res.redirect("/admin?error=discord_denied"); return; }
  if (!state || state !== req.session.oauthState) {
    res.redirect("/admin?error=invalid_state"); return;
  }
  req.session.oauthState = undefined;

  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  const guildId = process.env.DISCORD_GUILD_ID;
  if (!clientId || !clientSecret || !guildId) {
    res.redirect("/admin?error=not_configured"); return;
  }

  // Exchange code for token
  const redirectUri = getRedirectUri();
  logger.info({ redirectUri }, "Discord token exchange starting");
  const tokenRes = await fetch(`${DISCORD_API}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId, client_secret: clientSecret,
      grant_type: "authorization_code", code, redirect_uri: redirectUri,
    }),
  });
  if (!tokenRes.ok) {
    const body = await tokenRes.text();
    logger.error({ status: tokenRes.status, body, redirectUri }, "Discord token exchange failed");
    res.redirect(`/admin?error=token_exchange_failed&detail=${encodeURIComponent(body)}`);
    return;
  }
  const { access_token: accessToken } = (await tokenRes.json()) as { access_token: string };

  // Get user identity
  const userRes = await fetch(`${DISCORD_API}/users/@me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!userRes.ok) { res.redirect("/admin?error=user_fetch_failed"); return; }
  const user = (await userRes.json()) as {
    id: string; username: string; global_name?: string; avatar?: string;
  };

  // Check allowlist first (fastest, no guild API call needed)
  const [allowedEntry] = await db
    .select()
    .from(adminAllowlistTable)
    .where(eq(adminAllowlistTable.discordId, user.id));

  if (allowedEntry) {
    // Update username/avatar in case it changed
    await db
      .update(adminAllowlistTable)
      .set({
        discordUsername: user.global_name ?? user.username,
        discordAvatar: user.avatar
          ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`
          : null,
      })
      .where(eq(adminAllowlistTable.discordId, user.id));
  } else {
    // Check guild roles
    const memberRes = await fetch(`${DISCORD_API}/users/@me/guilds/${guildId}/member`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!memberRes.ok) { res.redirect("/admin?error=not_in_server"); return; }
    const member = (await memberRes.json()) as { roles: string[] };
    const adminRoleIds = getAdminRoleIds();
    const hasRole = adminRoleIds.length === 0 || member.roles.some((r) => adminRoleIds.includes(r));
    if (!hasRole) { res.redirect("/admin?error=insufficient_permissions"); return; }
  }

  req.session.adminDiscordId = user.id;
  req.session.adminDiscordUsername = user.global_name ?? user.username;
  req.session.adminDiscordAvatar = user.avatar
    ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`
    : null;

  res.redirect("/admin");
});

// ── Session endpoints ────────────────────────────────────────────────────────

router.get("/auth/admin/me", (req, res): void => {
  if (!req.session.adminDiscordId) { res.status(401).json({ error: "Not authenticated" }); return; }
  res.json({
    id: req.session.adminDiscordId,
    username: req.session.adminDiscordUsername,
    avatar: req.session.adminDiscordAvatar ?? null,
  });
});

router.post("/auth/admin/logout", (req, res): void => {
  req.session.adminDiscordId = undefined;
  req.session.adminDiscordUsername = undefined;
  req.session.adminDiscordAvatar = undefined;
  res.json({ ok: true });
});

// ── Allowlist management (requires admin session) ────────────────────────────

router.get("/auth/admin/allowlist", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const rows = await db
    .select()
    .from(adminAllowlistTable)
    .orderBy(adminAllowlistTable.addedAt);
  res.json(
    rows.map((r) => ({
      discordId: r.discordId,
      discordUsername: r.discordUsername,
      discordAvatar: r.discordAvatar,
      addedAt: r.addedAt instanceof Date ? r.addedAt.toISOString() : r.addedAt,
    }))
  );
});

router.post("/auth/admin/allowlist", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const { discordId, discordUsername } = req.body as {
    discordId?: string; discordUsername?: string;
  };
  if (!discordId?.trim() || !discordUsername?.trim()) {
    res.status(400).json({ error: "discordId and discordUsername are required" }); return;
  }
  await db
    .insert(adminAllowlistTable)
    .values({ discordId: discordId.trim(), discordUsername: discordUsername.trim() })
    .onConflictDoUpdate({
      target: adminAllowlistTable.discordId,
      set: { discordUsername: discordUsername.trim() },
    });
  res.status(201).json({ ok: true });
});

router.delete("/auth/admin/allowlist/:discordId", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;
  const id = Array.isArray(req.params.discordId)
    ? req.params.discordId[0]
    : req.params.discordId;
  await db.delete(adminAllowlistTable).where(eq(adminAllowlistTable.discordId, id));
  res.sendStatus(204);
});

export default router;
