import { eq } from "drizzle-orm";
import type { FastifyPluginAsync } from "fastify";
import { getDb } from "../db/client";
import { trades } from "../db/schema";

const analysisRoute: FastifyPluginAsync = async (fastify) => {
	fastify.post<{ Body: { userId: string } }>(
		"/analysis",
		async (req, reply) => {
			const { db, cleanup } = await getDb();
			const { userId } = req.body;

			try {
				const result = await db
					.select()
					.from(trades)
					.where(eq(trades.userId, userId));
				console.log(
					"Starting analysis for user:",
					userId,
					"Found trades:",
					result.length,
				);

				return { status: "queued", tradesCount: result.length };
			} catch (err) {
				console.log(err);
			} finally {
				await cleanup();
			}
		},
	);
};

export default analysisRoute;
