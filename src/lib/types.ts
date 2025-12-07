import { z } from "zod";

export const ProductSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  bank: z.string(),
  type: z.enum(['personal','education','vehicle','home','credit_line','debt_consolidation']),
  rate_apr: z.number(),
  min_income: z.number(),
  min_credit_score: z.number(),
  tenure_min_months: z.number(),
  tenure_max_months: z.number(),
  processing_fee_pct: z.number().default(0),
  prepayment_allowed: z.boolean().default(true),
  disbursal_speed: z.string().default('standard'),
  docs_level: z.string().default('standard'),
  summary: z.string().nullable(),
  faq: z.any(), // JSONB
});

export type Product = z.infer<typeof ProductSchema>;

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};