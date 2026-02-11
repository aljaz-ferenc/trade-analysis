import type { FastifyPluginAsync } from "fastify";
import analysisRoute from "./routes/analysis";

const app: FastifyPluginAsync = async (fastify) => {
	fastify.register(analysisRoute);
};

export default app;
