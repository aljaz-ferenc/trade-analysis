import z from "zod";

export const analysisRunSchema = z.object({
	id: z.string(),
	userId: z.string(),
	status: z.enum(["queued", "running", "completed", "failed"]),
	version: z.string(),
	tradesCount: z.number(),
	createdAt: z.date(),
	startedAt: z.date().nullable(),
	completedAt: z.date().nullable(),
	errorMessage: z.string().nullable(),
});

export type AnalysisRun = z.infer<typeof analysisRunSchema>;
