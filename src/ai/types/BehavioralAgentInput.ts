import z from "zod";

export const behavioralSuggestionSchema = z.object({
	title: z.string().describe("Short, action-oriented recommendation title."),
	action: z
		.string()
		.describe(
			"Specific and practical change the trader should implement to improve behavior.",
		),
	rationale: z
		.string()
		.describe(
			"Explanation of how this action addresses the identified behavioral issue.",
		),
	expectedImpact: z
		.string()
		.describe(
			"Description of how this change may positively affect trading performance.",
		),
	priority: z
		.enum(["low", "medium", "high"])
		.describe("Priority level based on potential impact and urgency."),
});

export const behavioralIssueSchema = z.object({
	title: z.string().describe("Short description of the behavioral issue."),
	description: z
		.string()
		.describe(
			"Clear explanation of the behavioral pattern and why it may negatively impact trading.",
		),
	severity: z
		.enum(["low", "medium", "high"])
		.describe("Impact level of this behavioral issue."),
	count: z
		.number()
		.describe(
			"How many times this pattern appears in the user's notes or behavior observations.",
		),
	suggestion: behavioralSuggestionSchema
		.optional()
		.describe(
			"Actionable recommendation to address the behavioral issue (optional).",
		),
});

export const behavioralStrengthSchema = z.object({
	title: z
		.string()
		.describe("Short description of a positive behavioral pattern."),
	description: z
		.string()
		.describe("Explanation of the positive behavior and why it is beneficial."),
	count: z
		.number()
		.describe(
			"How many times this positive pattern appears in the user's notes or observations.",
		),
});

export const behavioralAnalysisResultSchema = z.object({
	summary: z
		.string()
		.describe(
			"High-level overview of behavioral tendencies, highlighting strengths and areas for improvement.",
		),
	issues: z
		.array(behavioralIssueSchema)
		.min(1)
		.describe(
			"List of behavioral weaknesses observed in the trader's notes or patterns.",
		),
	strengths: z
		.array(behavioralStrengthSchema)
		.describe(
			"List of positive behavioral patterns that support good trading outcomes.",
		),
});

export type BehavioralAnalysisResult = z.infer<
	typeof behavioralAnalysisResultSchema
>;
