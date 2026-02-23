import { and, eq, isNull, not } from "drizzle-orm";
import { getDb } from "../client";
import { trades } from "../schema";

export async function getUnanalyzedPositions(userId: string) {
	const { db, cleanup } = await getDb();

	try {
		const result = await db
			.select()
			.from(trades)
			.where(
				and(
					eq(trades.userId, userId),
					isNull(trades.analyzedAt),
					not(eq(trades.outcome, "open")),
				),
			)
			.limit(10);
		return result;
	} catch (err) {
		console.log(err)
		throw new Error('Failed to fetch unanalyzed positions')
	} finally {
		await cleanup();
	}
}
