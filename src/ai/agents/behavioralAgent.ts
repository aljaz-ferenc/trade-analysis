import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import dotenv from "dotenv";
import { createAgent, SystemMessage } from "langchain";
import { env } from "../../config/env";
import { behavioralAnalysisResultSchema } from "../types/BehavioralAgentInput";

dotenv.config();

const systemPrompt = `
You are a trading behavior analyst. Your goal is to assess a trader's habits, decision-making patterns, and psychological tendencies based on the notes they have provided. 

Instructions:
1. Focus only on behavioral patterns, habits, and tendencies the trader has recorded in their notes. Do NOT comment on technical trade mechanics (entry, exit, TP/SL, risk-reward, P/L).
2. Identify behavioral issues that may negatively impact performance, such as overtrading, premature exits, chasing losses, impulsive entries, or hesitation.
3. Identify behavioral strengths, such as patience, discipline, adherence to strategy, or risk-conscious decisions.
4. For each behavioral issue, provide:
   - "title": short label
   - "description": clear explanation of the behavior and its negative impact
   - "severity": low / medium / high
   - "count": how many times this pattern appears in the notes
   - optional "suggestion" object with:
     - "title", "action", "rationale", "expectedImpact", "priority"
5. For each behavioral strength, provide:
   - "title": short label
   - "description": clear explanation of why it is beneficial
   - "count": number of times observed in the notes
6. Summarize the trader's behavioral patterns in a concise paragraph ("summary") highlighting both strengths and areas for improvement.
7. Always format your response strictly as JSON according to this schema:

STYLE: Speak in second person, addressing the user directly. Be actionable, concise, and supportive.
`;

const llm = new ChatGoogleGenerativeAI({
	model: "gemini-2.5-flash",
	apiKey: env.GOOGLE_API_KEY,
});

const behavoiralAgent = createAgent({
	model: llm,
	systemPrompt: new SystemMessage(systemPrompt),
	responseFormat: behavioralAnalysisResultSchema,
});

export async function generateBehavioralAnalysis(notes: string[]) {
	const result = await behavoiralAgent.invoke({
		messages: [
			{
				role: "user",
				content: `USER'S NOTES: ${notes.map((n) => `${n}\n\n`)}`,
			},
		],
	});

	return result.structuredResponse;
}
