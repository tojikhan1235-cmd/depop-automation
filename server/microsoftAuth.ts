import crypto from 'node:crypto';
import type { DeviceCodeSession, PlayerAccount } from '../shared/types.js';

interface PendingDeviceAuth {
  deviceCode: string;
  clientId: string;
  interval: number;
  expiresAt: number;
}

let pendingAuth: PendingDeviceAuth | null = null;

/**
 * Starts the Microsoft OAuth2 Device Code flow for Minecraft: Java Edition.
 * Requires a registered Azure App Client ID (public client with XboxLive.signin scope).
 */
export async function startMicrosoftDeviceLogin(clientId: string): Promise<DeviceCodeSession> {
  const effectiveClientId = clientId.trim() || process.env.MS_CLIENT_ID || '';
  if (!effectiveClientId) {
    throw new Error(
      'Set your Azure App Client ID in Settings → Game & Java (or MS_CLIENT_ID env var) to sign in with Microsoft.'
    );
  }

  const body = new URLSearchParams({
    client_id: effectiveClientId,
    scope: 'XboxLive.signin offline_access',
  });

  const res = await fetch(
    'https://login.microsoftonline.com/consumers/oauth2/v2.0/devicecode',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Microsoft OAuth device code request failed (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as {
    device_code: string;
    user_code: string;
    verification_uri: string;
    expires_in: number;
    interval: number;
    message: string;
  };

  pendingAuth = {
    deviceCode: data.device_code,
    clientId: effectiveClientId,
    interval: data.interval || 5,
    expiresAt: Date.now() + (data.expires_in || 900) * 1000,
  };

  return {
    userCode: data.user_code,
    verificationUri: data.verification_uri,
    message: data.message,
    expiresIn: data.expires_in,
    interval: data.interval || 5,
  };
}

/**
 * Polls Microsoft OAuth2 token endpoint and completes Xbox Live -> XSTS -> Minecraft auth.
 */
export async function pollMicrosoftDeviceLogin(): Promise<
  { status: 'pending' } | { status: 'complete'; account: PlayerAccount }
> {
  if (!pendingAuth) {
    throw new Error('No active Microsoft login session.');
  }
  if (Date.now() > pendingAuth.expiresAt) {
    pendingAuth = null;
    throw new Error('Microsoft login code expired. Please try again.');
  }

  const tokenRes = await fetch(
    'https://login.microsoftonline.com/consumers/oauth2/v2.0/token',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
        client_id: pendingAuth.clientId,
        device_code: pendingAuth.deviceCode,
      }),
    }
  );

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };

  if (tokenData.error === 'authorization_pending' || tokenData.error === 'slow_down') {
    return { status: 'pending' };
  }
  if (!tokenRes.ok || !tokenData.access_token) {
    pendingAuth = null;
    throw new Error(tokenData.error_description || tokenData.error || 'Microsoft sign-in failed.');
  }

  // Step 2: Xbox Live Authentication
  const xblRes = await fetch('https://user.auth.xboxlive.com/user/authenticate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      Properties: {
        AuthMethod: 'RPS',
        SiteName: 'user.auth.xboxlive.com',
        RpsTicket: `d=${tokenData.access_token}`,
      },
      RelyingParty: 'http://auth.xboxlive.com',
      TokenType: 'JWT',
    }),
  });
  const xbl = (await xblRes.json()) as {
    Token: string;
    DisplayClaims: { xui: Array<{ uhs: string }> };
  };
  const uhs = xbl.DisplayClaims.xui[0].uhs;

  // Step 3: XSTS Token
  const xstsRes = await fetch('https://xsts.auth.xboxlive.com/xsts/authorize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      Properties: { SandboxId: 'RETAIL', UserTokens: [xbl.Token] },
      RelyingParty: 'rp://api.minecraftservices.com/',
      TokenType: 'JWT',
    }),
  });
  const xsts = (await xstsRes.json()) as { Token: string };

  // Step 4: Minecraft Services Login
  const mcAuthRes = await fetch(
    'https://api.minecraftservices.com/authentication/login_with_xbox',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identityToken: `XBL3.0 x=${uhs};${xsts.Token}` }),
    }
  );
  const mcAuth = (await mcAuthRes.json()) as { access_token: string };

  // Step 5: Fetch Minecraft Profile
  const profileRes = await fetch('https://api.minecraftservices.com/minecraft/profile', {
    headers: { Authorization: `Bearer ${mcAuth.access_token}` },
  });
  if (!profileRes.ok) {
    pendingAuth = null;
    throw new Error('This Microsoft account does not own Minecraft: Java Edition.');
  }
  const profile = (await profileRes.json()) as {
    id: string;
    name: string;
    skins?: Array<{ url: string; variant?: string }>;
  };

  pendingAuth = null;
  const formattedUuid = profile.id.replace(
    /^(.{8})(.{4})(.{4})(.{4})(.{12})$/,
    '$1-$2-$3-$4-$5'
  );

  const account: PlayerAccount = {
    id: `msa-${crypto.randomBytes(4).toString('hex')}`,
    type: 'microsoft',
    username: profile.name,
    uuid: formattedUuid,
    accessToken: mcAuth.access_token,
    skinUrl: profile.skins?.[0]?.url ?? null,
    skinModel: profile.skins?.[0]?.variant === 'SLIM' ? 'slim' : 'classic',
    capeUrl: null,
    addedAt: new Date().toISOString(),
  };

  return { status: 'complete', account };
}
