import { z } from "zod";
import { behavioralAnalysisResultSchema } from "./BehavioralAgentInput";
import { performanceReviewResultSchema } from "./PerformanceReview";
import { technicalAnalysisResultSchema } from "./TechnicalAgentInput";

export const analysisSchema = z.object({
	_id: z.string(),
	userId: z.string(),
	performanceReview: performanceReviewResultSchema,
	technicalAnalysis: technicalAnalysisResultSchema,
	behavioralAnalysis: behavioralAnalysisResultSchema,
	createdAt: z.date(),
	updatedAt: z.date(),
});

export type Analysis = z.infer<typeof analysisSchema>;
export type AnalysisInsert = Omit<Analysis, "_id">;
