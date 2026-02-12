import type { InferSelectModel } from "drizzle-orm";
import type { analysisRuns } from "../../db/schema";

export type AnalysisJobData = {
	userId: string;
	analysisRun: InferSelectModel<typeof analysisRuns>;
};
