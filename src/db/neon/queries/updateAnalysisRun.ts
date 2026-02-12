import { eq } from "drizzle-orm";
import type { AnalysisRun } from "../../../ai/types/AnalysisRun";
import { getDb } from "../client";
import { analysisRuns } from "../schema";

export async function updateAnalysisRun(
	runId: string,
	updates: Partial<AnalysisRun>,
) {
	const { db, cleanup } = await getDb();
	try {
		await db
			.update(analysisRuns)
			.set(updates)
			.where(eq(analysisRuns.id, runId));
	} catch (err) {
		console.log(err);
		throw err;
	} finally {
		await cleanup();
	}
}
