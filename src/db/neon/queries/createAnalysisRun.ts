import type { InferInsertModel } from "drizzle-orm";
import { getDb } from "../client";
import { analysisRuns } from "../schema";

export async function createAnalysisRun(
	run: InferInsertModel<typeof analysisRuns>,
) {
	const { db, cleanup } = await getDb();
	try {
		const [newRun] = await db.insert(analysisRuns).values(run).returning();
		return newRun;
	} catch (err) {
		throw err;
	} finally {
		await cleanup();
	}
}
