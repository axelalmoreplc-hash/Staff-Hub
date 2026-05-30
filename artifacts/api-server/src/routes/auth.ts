import { Router, type IRouter } from "express";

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
  const raw = process.env.DISCORD_ADMIN_ROLE_IDS ?? "";
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

router.get("/auth/discord", (req, res): void => {
  const clientId = process.env.DISCORD_CLIENT_ID;
  if (!clientId) {
    res.status(500).send("DISCORD_CLIENT_ID is not configured.");
    return;
  }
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

  if (error) {
    res.redirect("/admin?error=discord_denied");
    return;
  }

  if (!state || state !== req.session.oauthState) {
    res.redirect("/admin?error=invalid_state");
    return;
  }
  req.session.oauthState = undefined;

  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  const guildId = process.env.DISCORD_GUILD_ID;

  if (!clientId || !clientSecret || !guildId) {
    res.redirect("/admin?error=not_configured");
    return;
  }

  // Exchange code for token
  const tokenRes = await fetch(`${DISCORD_API}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: getRedirectUri(),
    }),
  });
  if (!tokenRes.ok) {
    res.redirect("/admin?error=token_exchange_failed");
    return;
  }
  const tokenData = await tokenRes.json() as { access_token: string };
  const accessToken = tokenData.access_token;

  // Get user info
  const userRes = await fetch(`${DISCORD_API}/users/@me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!userRes.ok) {
    res.redirect("/admin?error=user_fetch_failed");
    return;
  }
  const user = await userRes.json() as { id: string; username: string; global_name?: string; avatar?: string };

  // Get guild member info (roles)
  const memberRes = await fetch(`${DISCORD_API}/users/@me/guilds/${guildId}/member`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!memberRes.ok) {
    // User isn't in the server
    res.redirect("/admin?error=not_in_server");
    return;
  }
  const member = await memberRes.json() as { roles: string[] };

  // Check admin roles
  const adminRoleIds = getAdminRoleIds();
  const hasAccess = adminRoleIds.length === 0 || member.roles.some((r) => adminRoleIds.includes(r));

  if (!hasAccess) {
    res.redirect("/admin?error=insufficient_permissions");
    return;
  }

  req.session.adminDiscordId = user.id;
  req.session.adminDiscordUsername = user.global_name ?? user.username;
  req.session.adminDiscordAvatar = user.avatar
    ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`
    : null;

  res.redirect("/admin");
});

router.get("/auth/admin/me", (req, res): void => {
  if (!req.session.adminDiscordId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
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

export default router;
