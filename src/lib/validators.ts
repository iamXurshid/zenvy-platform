import { z } from "zod";
export const registerSchema = z.object({
  email: z.string().email().max(254),
  username: z.string().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/),
  password: z.string().min(10).max(128),
  displayName: z.string().max(60).optional()
});
export const transferSchema = z.object({
  recipientUsername: z.string().min(3).max(24),
  amount: z.string().regex(/^(?:0|[1-9]\d{0,17})(?:\.\d{1,6})?$/),
  assetSymbol: z.literal("USDT"),
  idempotencyKey: z.string().min(12).max(100)
});
