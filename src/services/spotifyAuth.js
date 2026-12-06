// Spotify login with Authorization Code + PKCE: works from the browser
// without a backend and without exposing a client secret.
const CLIENT_ID = process.env.REACT_APP_SPOTIFY_CLIENT_ID;
const SCOPES = [
  'user-read-private',
  'user-top-read',
  'playlist-read-private',
  'user-library-read',
].join(' ');

const TOKEN_KEY = 'spotify_token';
const VERIFIER_KEY = 'spotify_code_verifier';
const STATE_KEY = 'spotify_auth_state';

const redirectUri = () =>
  process.env.REACT_APP_SPOTIFY_REDIRECT_URI || `${window.location.origin}/callback`;

export const isConfigured = () => Boolean(CLIENT_ID);

function randomString(length) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const values = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(values, (v) => chars[v % chars.length]).join('');
}

async function codeChallenge(verifier) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export async function login() {
  if (!isConfigured()) {
    alert(
      'Login com Spotify não configurado.\n\n' +
        'Crie um app em developer.spotify.com e coloque o Client ID em ' +
        'REACT_APP_SPOTIFY_CLIENT_ID no arquivo .env.local (veja o README).'
    );
    return;
  }

  // Spotify does not accept "localhost" as a redirect URI, only 127.0.0.1.
  if (window.location.hostname === 'localhost') {
    window.location.href = window.location.href.replace('localhost', '127.0.0.1');
    return;
  }

  const verifier = randomString(64);
  const state = randomString(16);
  localStorage.setItem(VERIFIER_KEY, verifier);
  localStorage.setItem(STATE_KEY, state);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    scope: SCOPES,
    redirect_uri: redirectUri(),
    code_challenge_method: 'S256',
    code_challenge: await codeChallenge(verifier),
    state,
  });
  window.location.href = `https://accounts.spotify.com/authorize?${params}`;
}

function saveToken(data) {
  const previous = readToken();
  const token = {
    accessToken: data.access_token,
    // Spotify may or may not send a new refresh token when refreshing.
    refreshToken: data.refresh_token || previous?.refreshToken,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  };
  localStorage.setItem(TOKEN_KEY, JSON.stringify(token));
  return token;
}

function readToken() {
  try {
    return JSON.parse(localStorage.getItem(TOKEN_KEY));
  } catch {
    return null;
  }
}

async function requestToken(body) {
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: CLIENT_ID, ...body }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error_description || 'Falha no login');
  return saveToken(data);
}

// React StrictMode runs effects twice in development; a code can only be
// exchanged once, so the same promise is reused for the same code.
let pendingExchange = null;

export function handleCallback(code, state) {
  if (pendingExchange?.code === code) return pendingExchange.promise;

  const verifier = localStorage.getItem(VERIFIER_KEY);
  const expectedState = localStorage.getItem(STATE_KEY);
  const promise =
    !verifier || state !== expectedState
      ? Promise.reject(new Error('Sessão de login inválida, tente novamente.'))
      : requestToken({
          grant_type: 'authorization_code',
          code,
          redirect_uri: redirectUri(),
          code_verifier: verifier,
        }).finally(() => {
          localStorage.removeItem(VERIFIER_KEY);
          localStorage.removeItem(STATE_KEY);
        });

  pendingExchange = { code, promise };
  return promise;
}

let pendingRefresh = null;

export async function getAccessToken() {
  const token = readToken();
  if (!token) return null;
  if (Date.now() < token.expiresAt) return token.accessToken;
  if (!token.refreshToken) return null;

  pendingRefresh =
    pendingRefresh ||
    requestToken({ grant_type: 'refresh_token', refresh_token: token.refreshToken })
      .catch((error) => {
        logout();
        throw error;
      })
      .finally(() => {
        pendingRefresh = null;
      });
  return (await pendingRefresh).accessToken;
}

export const hasSession = () => Boolean(readToken());

export function logout() {
  localStorage.removeItem(TOKEN_KEY);
}
