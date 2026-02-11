import type { FastifyPluginAsync } from "fastify";
import { queue } from "../background/queue";
import type { AnalysisJobData } from "../background/queue/types";

const analysisRoute: FastifyPluginAsync = async (fastify) => {
	fastify.post<{ Body: AnalysisJobData }>(
		"/analysis",
		async (request, reply) => {
			const { userId } = request.body;
			queue.add("analysis", { userId });

			return reply.status(200).send({ status: "queued" });
		},
	);
};

export default analysisRoute;
