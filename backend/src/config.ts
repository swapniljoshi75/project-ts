/** Server configuration, read once from the environment (see .env.example). */
function list(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name} (see backend/.env.example).`);
  return value;
}

export type Config = {
  port: number;
  databaseUrl: string;
  jwtSecret: string;
  sessionTtlDays: number;
  googleClientIds: string[];
  allowDevSignIn: boolean;
  corsOrigins: string[];
  isProduction: boolean;
};

export function loadConfig(): Config {
  const isProduction = process.env.NODE_ENV === 'production';
  const jwtSecret = required('JWT_SECRET');
  if (jwtSecret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters.');
  return {
    port: Number(process.env.PORT ?? 4000),
    databaseUrl: required('DATABASE_URL'),
    jwtSecret,
    sessionTtlDays: Number(process.env.SESSION_TTL_DAYS ?? 30),
    googleClientIds: list(process.env.GOOGLE_CLIENT_IDS),
    // Never in production, whatever the variable says.
    allowDevSignIn: !isProduction && process.env.ALLOW_DEV_SIGN_IN === 'true',
    corsOrigins: list(process.env.CORS_ORIGINS),
    isProduction,
  };
}
