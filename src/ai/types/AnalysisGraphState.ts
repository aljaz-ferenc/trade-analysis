import z from "zod";
import { technicalAnalysisResultSchema } from "./TechnicalAgentInput";
import { behavioralAnalysisResultSchema } from "./BehavioralAgentInput";
import { performanceReviewResultSchema } from "./PerformanceReview";

export const DBPositionSchema = z.object({
	id: z.string(),
	userId: z.string(),
	side: z.enum(["buy", "sell"]),
	symbol: z.string(),
	strategyId: z.string(),
	quantity: z.string(),
	entryPrice: z.string(),
	takeProfit: z.string(),
	stopLoss: z.string(),
	rrRatio: z.string(),
	size: z.string(),
	notes: z.string(),
	status: z.enum(["open", "closed", "canceled"]),
	outcome: z.enum(["open", "win", "loss"]),
	createdAt: z.string(),
	updatedAt: z.string(),
	analyzedAt: z.string().nullable(),
});

export const analysisGraphStateSchema = z.object({
	technicalAnalysis: technicalAnalysisResultSchema.nullable(),
	behavioralAnalysis: behavioralAnalysisResultSchema.nullable(),
	performanceReview: performanceReviewResultSchema.nullable(),
	positions: DBPositionSchema.array(),
	userId: z.string(),
	error: z.string().nullable(),
});

export type AnalysisGraphState = z.infer<typeof analysisGraphStateSchema>;
export type DBPosition = z.infer<typeof DBPositionSchema>;
