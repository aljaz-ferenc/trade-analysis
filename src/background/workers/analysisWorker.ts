import { Worker } from "bullmq";
import IORedis from "ioredis";
import { updateAnalysisRun } from "../../db/neon/queries/updateAnalysisRun";
import { analysisJob } from "../jobs/analysisJob";
import type { AnalysisJobData } from "../queue/types";

export const connection = new IORedis({ maxRetriesPerRequest: null });

const worker = new Worker<AnalysisJobData>("analysis", analysisJob, {
	connection,
});

worker.on("completed", async (job) => {

	await updateAnalysisRun(job.data.analysisRun.id, {
		status: "completed",
		errorMessage: null,
		completedAt: new Date(),
	});
});

worker.on("failed", async (job, err) => {
	if (!job) return;
	await updateAnalysisRun(job.data.analysisRun.id, {
		status: "failed",
		errorMessage: err.message,
		completedAt: new Date(),
	});
});
