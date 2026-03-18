import axios, { AxiosInstance } from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const PROCORE_BASE_URL = process.env.PROCORE_BASE_URL || 'https://api.procore.com';
const TOKEN_URL = 'https://login.procore.com/oauth/token';

interface ProcoreTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  created_at?: number;
}

interface CachedToken {
  token: string;
  expiresAt: number; // epoch ms
}

let cachedToken: CachedToken | null = null;

function getClientCredentials() {
  const clientId = process.env.PROCORE_CLIENT_ID;
  const clientSecret = process.env.PROCORE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Missing PROCORE_CLIENT_ID or PROCORE_CLIENT_SECRET environment variables.');
  }

  return { clientId, clientSecret };
}

async function fetchNewToken(): Promise<CachedToken> {
  const { clientId, clientSecret } = getClientCredentials();

  const response = await axios.post<ProcoreTokenResponse>(
    TOKEN_URL,
    {
      grant_type: 'client_credentials',
      client_id: clientId,
      client_secret: clientSecret,
    },
    {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    },
  );

  const data = response.data;
  const now = Date.now();
  const expiresInMs = (data.expires_in ?? 3600) * 1000;

  // Subtract 60 seconds as a safety buffer
  const token: CachedToken = {
    token: data.access_token,
    expiresAt: now + expiresInMs - 60_000,
  };

  cachedToken = token;
  return token;
}

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.token;
  }

  const token = await fetchNewToken();
  return token.token;
}

export async function createProcoreClient(): Promise<AxiosInstance> {
  const instance = axios.create({
    baseURL: PROCORE_BASE_URL,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
  });

  // Attach bearer token to each request
  instance.interceptors.request.use(async (config) => {
    const token = await getAccessToken();
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  return instance;
}

export function getBaseUrl(): string {
  return PROCORE_BASE_URL;
}

