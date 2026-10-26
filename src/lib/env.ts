import { z } from "zod";

export const envSchema = z.object({
  DATABASE_URL: z.string({
    error: (issue) => issue.input === undefined
      ? "DATABASE_URL is required"
      : "DATABASE_URL must be a string",
  }).min(1, "DATABASE_URL is required"),
  AUTH_SECRET: z.string({
    error: (issue) => issue.input === undefined
      ? "AUTH_SECRET is required"
      : "AUTH_SECRET must be a string",
  }).min(32, "AUTH_SECRET must be at least 32 characters long"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().optional(),
  OPEN_POOL_JOB_SECRET: z.string().optional(),
  WEBHOOK_SECRET: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(raw: Record<string, unknown> = process.env): Env {
  const result = envSchema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join(", ");
    throw new Error(`Environment validation failed: ${issues}`);
  }
  return result.data;
}

let cachedEnv: Env | null = null;

export const env: Env = new Proxy({} as Env, {
  get(_target, prop: string) {
    if (!cachedEnv) {
      cachedEnv = parseEnv(process.env);
    }
    return cachedEnv[prop as keyof Env];
  },
});
