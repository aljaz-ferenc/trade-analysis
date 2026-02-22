import type { Job } from "bullmq";
import { runAnalysisGraph } from "../../ai/graphs/analysisGraph";
import { updateAnalysisRun, updatePositions } from "../../db/neon/queries/updateAnalysisRun";
import type { AnalysisJobData } from "../queue/types";

export async function analysisJob(job: Job<AnalysisJobData>) {
	const userId = job.data.userId;
	console.log("JOB: ", job)
	try {
		await updateAnalysisRun(job.data.analysisRun.id, {
			status: "running",
			startedAt: new Date(),
			errorMessage: null,
		});
		const result = await runAnalysisGraph(userId);

		await updatePositions(result.positions.map(p => p.id), {
			analyzedAt: new Date().toISOString()
		})

	} catch (err) {
		console.log("Error in job: ", err)
		throw err;
	}
}
