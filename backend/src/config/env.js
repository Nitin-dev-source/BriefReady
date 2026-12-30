import dotenv from 'dotenv';

dotenv.config();

const parsedPort = Number.parseInt(process.env.PORT ?? '5000', 10);
const parsedTimeout = Number.parseInt(process.env.AI_TIMEOUT_MS ?? '30000', 10);

export const env = {
  port: Number.isNaN(parsedPort) ? 5000 : parsedPort,
  nodeEnv: process.env.NODE_ENV ?? 'development',
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  aiProvider: (process.env.AI_PROVIDER ?? '').trim().toLowerCase(),
  aiApiKey: (process.env.AI_API_KEY ?? '').trim(),
  aiModel: (process.env.AI_MODEL ?? '').trim(),
  aiBaseUrl: (process.env.AI_BASE_URL ?? '').trim(),
  aiTimeoutMs: Number.isNaN(parsedTimeout) ? 30000 : parsedTimeout,
};
