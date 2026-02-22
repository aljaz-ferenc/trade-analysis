import { eq, inArray, InferSelectModel } from "drizzle-orm";
import { getDb } from "../client";
import { analysisRuns, trades } from "../schema";

export async function updateAnalysisRun(
	runId: string,
	updates: Partial<InferSelectModel<typeof analysisRuns>>,
) {
	const { db, cleanup } = await getDb();
	try {
		const result = await db
			.update(analysisRuns)
			.set({ ...updates })
			.where(eq(analysisRuns.id, runId))
			.returning();

		console.log('Update result:', result);
		return result;
	} catch (err) {
		console.log('Error updating analysis run:', err);
		throw err;
	} finally {
		await cleanup();
	}
}


export async function updatePositions(positionsIds: string[], updates: Partial<InferSelectModel<typeof trades>>) {
	const { db, cleanup } = await getDb()
	try {
		const result = await db.update(trades)
			.set({ ...updates })
			.where(inArray(trades.id, positionsIds))
			.returning()

		return result
	} catch (err) {
		console.log('Error updating positions:', err)
		throw err
	} finally {
		await cleanup()
	}
}