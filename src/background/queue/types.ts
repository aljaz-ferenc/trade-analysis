import type { InferSelectModel } from "drizzle-orm";
import type { analysisRuns } from "../../db/neon/schema";

export type AnalysisJobData = {
	userId: string;
	analysisRun: InferSelectModel<typeof analysisRuns>;
};
