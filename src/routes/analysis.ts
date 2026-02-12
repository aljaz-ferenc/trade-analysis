import type { FastifyPluginAsync } from "fastify";
import { queue } from "../background/queue";
import type { AnalysisJobData } from "../background/queue/types";
import { createAnalysisRun } from "../db/neon/queries/createAnalysisRun";
import type { InferInsertModel } from "drizzle-orm";
import type { analysisRuns } from "../db/neon/schema";

const analysisRoute: FastifyPluginAsync = async (fastify) => {
	fastify.post<{ Body: AnalysisJobData }>(
		"/analysis",
		async (request, reply) => {
			console.log("AAAAAAAAAAAAAAAAAAAAaa");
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

			queue.add("analysis", { userId, analysisRun });

			return reply.status(200).send({ runId: newRun.id });
		},
	);
};

export default analysisRoute;
