import { eq, type InferInsertModel } from "drizzle-orm";
import type { FastifyPluginAsync } from "fastify";
import { queue } from "../background/queue";
import type { AnalysisJobData } from "../background/queue/types";
import { getDb } from "../db/neon/client";
import { createAnalysisRun } from "../db/neon/queries/createAnalysisRun";
import { analysisRuns } from "../db/neon/schema";

const analysisRoute: FastifyPluginAsync = async (fastify) => {
	fastify.post<{ Body: AnalysisJobData }>(
		"/analysis",
		async (request, reply) => {
			const { userId } = request.body;

			const analysisRun = {
				userId,
				status: "queued",
				version: "v1",
				tradesCount: 1,
				createdAt: new Date(),
				startedAt: null,
				completedAt: null,
				errorMessage: null,
			} satisfies InferInsertModel<typeof analysisRuns>;

			const newRun = await createAnalysisRun(analysisRun);
			queue.add("analysis", { userId, analysisRun: newRun });

			return reply.status(200).send({ runId: newRun.id });
		},
	);

	fastify.get<{ Params: { runId: string } }>(
		"/analysis/:runId",
		async (request, reply) => {
			const { runId } = request.params;

			try {
				const { db, cleanup } = await getDb();

				const run = await db.query.analysisRuns.findFirst({
					where: eq(analysisRuns.id, runId)
				});

				await cleanup();

				if (!run) {
					return reply.status(404).send({ error: "Analysis run not found" });
				}

				return reply.status(200).send({ run });
			} catch (err) {
				console.error("Error fetching analysis run:", err);
				return reply.status(500).send({ error: "Failed to fetch analysis run" });
			}
		}
	);
};

export default analysisRoute;
