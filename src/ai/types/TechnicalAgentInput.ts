import z from "zod";

export const statsSchema = z.object({
	winRate: z.number().describe("Percentage of winning trades (0–100)."),

	avgRRRatio: z
		.number()
		.describe("Average risk-to-reward ratio across all closed trades."),

	// maxDrawdownUSD: z
	// 	.number()
	// 	.describe(
	// 		"Maximum peak-to-trough equity decline experienced during the analyzed period.",
	// 	),

	// netPL: z
	// 	.number()
	// 	.describe("Total net profit or loss across all analyzed trades."),

	tradesCount: z.number().describe("Total number of analyzed closed trades."),

	expectedValue: z
		.number()
		.describe(
			"Average expected value per trade based on win rate and risk-reward ratio.",
		),

	profitFactor: z
		.number()
		.describe(
			"Gross profit divided by gross loss. Values above 1 indicate profitability.",
		),
});

export const positionSchema = z.object({
	id: z.string().describe("Unique identifier of the trade."),

	symbol: z
		.string()
		.describe("Traded asset or instrument symbol (e.g., BTCUSDT, AAPL)."),

	side: z
		.enum(["buy", "sell"])
		.describe("Trade direction: buy (long position) or sell (short first)."),

	quantity: z
		.number()
		.describe("Position size or quantity of the asset traded."),

	entryPrice: z.number().describe("Executed entry price of the trade."),

	takeProfit: z
		.number()
		.describe("Predefined take-profit level set before entering the trade."),

	stopLoss: z
		.number()
		.describe("Predefined stop-loss level set before entering the trade."),

	rrRatio: z.string().describe("Risk-to-reward ratio of the trade at entry."),

	outcome: z
		.enum(["win", "loss", "open"])
		.describe("Final result of the trade."),
});

export const technicalAgentStateSchema = z.object({
	positions: positionSchema
		.array()
		.describe("List of all analyzed closed trades."),

	stats: statsSchema.describe(
		"Aggregated performance statistics calculated from the analyzed trades.",
	),
});

export const strengthSchema = z.object({
	title: z.string().describe("Short description of the strength."),
	description: z.string().describe("Explanation of why this is a strength."),
	count: z
		.number()
		.optional()
		.describe("Number of trades demonstrating this strength, if applicable."),
});

export const suggestionSchema = z.object({
	title: z.string().describe("Short, action-oriented recommendation title."),
	action: z
		.string()
		.describe(
			"Specific, numeric, and actionable step the trader should implement.",
		),
	rationale: z.string().describe("Why this action addresses the issue."),
	expectedImpact: z.string().describe("How metrics may improve if applied."),
	priority: z
		.enum(["low", "medium", "high"])
		.describe("Priority based on impact/urgency."),
});
export const issueSchema = z.object({
	title: z.string().describe("Short description of the issue."),
	description: z.string().describe("Detailed explanation of the issue."),
	severity: z
		.enum(["low", "medium", "high"])
		.describe("Impact level on performance."),
	count: z.number().describe("Number of trades affected by this issue."),
	suggestion: suggestionSchema,
});

export const technicalAnalysisResultSchema = z.object({
	summary: z
		.string()
		.describe(
			"High-level technical assessment of trading performance based strictly on data.",
		),

	issues: z
		.array(issueSchema)
		.min(1)
		.describe(
			"List of technical weaknesses identified in trade execution, risk management, or strategy structure.",
		),
	strengths: z
		.array(strengthSchema)
		.min(0)
		.describe(
			"Positive aspects of trading performance, including quantitative support.",
		),
});

export type TechnicalAgentState = z.infer<typeof technicalAgentStateSchema>;
export type Position = z.infer<typeof positionSchema>;
export type Stats = z.infer<typeof statsSchema>;
export type TechincalAnalysisResult = z.infer<
	typeof technicalAnalysisResultSchema
>;
