import z from "zod";

export const performancePrioritySchema = z.object({
  domain: z
    .enum(["technical", "behavioral"])
    .describe("Area where this issue originates."),

  title: z
    .string()
    .describe("Short description of the high-impact performance issue."),

  severity: z.enum(["low", "medium", "high"]),

  impactScore: z
    .number()
    .min(1)
    .max(10)
    .describe(
      "Relative impact on overall performance (1–10). Used to rank priorities."
    ),

  reasoning: z
    .string()
    .describe(
      "Clear explanation of why this issue significantly affects overall performance."
    ),
});

export const performanceStrengthSchema = z.object({
  domain: z.enum(["technical", "behavioral"]),
  title: z
    .string()
    .describe("Core strength contributing positively to trading results."),
  whyItMatters: z
    .string()
    .describe(
      "Explanation of how this strength improves profitability, consistency, or discipline."
    ),
});

export const performanceReviewResultSchema = z.object({
  executiveSummary: z
    .string()
    .describe(
      "Concise high-level overview of overall trading performance combining technical and behavioral insights."
    ),

  overallScore: z
    .number()
    .min(0)
    .max(100)
    .describe(
      "Holistic trading performance score based on profitability, consistency, and behavioral discipline."
    ),

  performanceLevel: z
    .enum(["unstable", "developing", "consistent", "strong"])
    .describe("Overall trading maturity classification."),

  topPriorities: z
    .array(performancePrioritySchema)
    .min(1)
    .max(3)
    .describe(
      "Top 1–3 highest-impact issues across both technical and behavioral domains."
    ),

  keyStrengths: z
    .array(performanceStrengthSchema)
    .max(3)
    .describe(
      "Most meaningful strengths protecting or enhancing the trader’s edge."
    ),

  primaryFocus: z
    .string()
    .describe(
      "Single clear directive the trader should prioritize next (weekly or monthly focus)."
    ),

  riskProfile: z
    .enum(["low", "moderate", "elevated", "critical"])
    .describe(
      "Overall risk exposure level considering drawdowns, consistency, and behavioral discipline."
    ),
});

export type PerformanceReviewResult = z.infer<typeof performanceReviewResultSchema>;