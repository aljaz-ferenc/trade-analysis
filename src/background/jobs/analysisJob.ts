import type { Job } from "bullmq";
import { getUnanalyzedPositions } from "../../db/queries/getUnanalyzedPositions";
import type { AnalysisJobData } from "../queue/types";

export async function analysisJob(job: Job<AnalysisJobData>) {
	const userId = job.data.userId;

	try {
		const positions = await getUnanalyzedPositions(userId);
		if (!positions.length) return;
	} catch (err) {
		throw err;
	}
}
