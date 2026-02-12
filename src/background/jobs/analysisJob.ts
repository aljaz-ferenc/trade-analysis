import type { Job } from "bullmq";
import { runAnalysisGraph } from "../../ai/graphs/analysisGraph";
import type { AnalysisJobData } from "../queue/types";
import { updateAnalysisRun } from "../../db/neon/queries/updateAnalysisRun";

export async function analysisJob(job: Job<AnalysisJobData>) {
	const userId = job.data.userId;
	try {
		console.log("IIIIIIIIIIIIIIIII");
		await updateAnalysisRun(job.data.analysisRun.id, {
			status: "running",
			startedAt: new Date(),
			errorMessage: null,
		});
		await runAnalysisGraph(userId);
	} catch (err) {
		throw err;
	}
}
