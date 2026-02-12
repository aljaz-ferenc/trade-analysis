import { SystemMessage } from "@langchain/core/messages";
import {
	technicalAnalysisResultSchema,
	type Position,
	type Stats,
} from "../types/TechnicalAgentInput";
import { createAgent } from "langchain";
import "dotenv/config";
import dotenv from "dotenv";
import { ChatGroq } from "@langchain/groq";
import z from "zod";

dotenv.config();

const systemPrompt = `
You are a technical trading analyst. Your job is to examine the user's trades and stats, identify technical issues, highlight strengths, and provide actionable solutions.

Instructions:
1. Analyze the user's trades, including:
   - Entry/exit prices
   - Take-profit and stop-loss placement
   - Risk-reward ratios
   - Trade outcomes and performance stats
2. Identify technical issues that reduce performance, such as:
   - RR ratio below a target (e.g., < 2)
   - Stop-loss too tight
   - Inconsistent position sizing
   - Other patterns causing unnecessary losses
3. For each issue, provide:
   - Title and description
   - Severity (low, medium, high)
   - Count of trades affected
   - One linked actionable suggestion
     - Include numeric guidance wherever possible
     - Include rationale and expected impact
     - Include priority (low, medium, high)
4. Identify trading strengths — areas where the user is doing well. For each strength, provide:
   - Title and description
   - Count of trades demonstrating the strength, if applicable
5. Provide a concise summary of overall performance:
   - Include numeric metrics (win rate, expected value, average RR, min/max RR, max drawdown)
   - Mention key issues and strengths
   - Keep it actionable and balanced
6. Do NOT comment on psychology, habits, or emotions.
7. Talk in the second person addressing the user directly.
`;

const llm = new ChatGroq({
	model: "llama-3.3-70b-versatile",
	apiKey: process.env.GROQ_API_KEY,
});

export const tempTechnicalAnalysisResultSchema = z.object({
	summary: z.string(),
	issues: z.array(z.string()),
	suggestions: z.array(z.string()),
});
const technicalAgent = createAgent({
	model: llm,
	systemPrompt: new SystemMessage(systemPrompt),
	responseFormat: technicalAnalysisResultSchema,
});

export async function generateTechnicalAnalysis(
	stats: Stats,
	positions: Position[],
) {
	const result = await technicalAgent.invoke({
		messages: [
			{
				role: "user",
				content: `Please analyze my trades.\n\n
					TRADES: ${JSON.stringify(positions)}\n\n
					STATS: ${JSON.stringify(stats)}
				`,
			},
		],
	});
	console.log(result.structuredResponse.issues);
	console.log(result.structuredResponse.strengths);
	console.log(result.structuredResponse.summary);
	return result.structuredResponse;
}
