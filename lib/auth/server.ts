import "server-only";

import { createNeonAuth } from "@neon/auth/next/server";

export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
});

type Resposta<T> = Promise<{ data: T | null; error: { status?: number; message?: string } | null }>;

// O SDK 0.9.0 tem estes dois métodos, mas os tipos não os declaram.
export const codigoPorEmail = auth as unknown as {
  emailOtp: { sendVerificationOtp(d: { email: string; type: "sign-in" }): Resposta<unknown> };
  signIn: { emailOtp(d: { email: string; otp: string }): Resposta<{ user: { id: string } }> };
};
