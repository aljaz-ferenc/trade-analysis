import type { FastifyPluginAsync } from "fastify";
import analysisRoute from "./routes/analysis";

const app: FastifyPluginAsync = async (fastify) => {
	fastify.register(analysisRoute);
	fastify.get('/health', async () => {
		return { status: 'ok' }
	})
};

export default app;
