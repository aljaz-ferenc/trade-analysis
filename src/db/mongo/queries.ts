import type { PerformanceReviewResult } from "../../ai/types/PerformanceReview";
import type { TechnicalAnalysisResult } from "../../ai/types/TechnicalAgentInput";
import type { BehavioralAnalysisResult } from "../../ai/types/BehavioralAgentInput";
import { getDb } from "./client";
import type { AnalysisInsert } from "../../ai/types/Analysis";

export async function insertPerformanceReview(
	userId: string,
	{
		performanceReview,
		technicalAnalysis,
		behavioralAnalysis,
	}: {
		performanceReview: PerformanceReviewResult;
		technicalAnalysis: TechnicalAnalysisResult;
		behavioralAnalysis: BehavioralAnalysisResult;
	},
) {
	const { db, cleanup } = await getDb();
	const now = new Date();

	const analysis = {
		userId,
		performanceReview,
		technicalAnalysis,
		behavioralAnalysis,
		createdAt: now,
		updatedAt: now,
	} satisfies AnalysisInsert;

	try {
		await db.collection("analyses").insertOne(analysis);
	} catch (err) {
		console.error(err);
		throw err;
	} finally {
		await cleanup();
	}
}
