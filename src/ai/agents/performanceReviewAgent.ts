import { ChatGroq } from "@langchain/groq";
import { createAgent, SystemMessage } from "langchain";
import { env } from "../../config/env";
import type { BehavioralAnalysisResult } from "../types/BehavioralAgentInput";
import { performanceReviewResultSchema } from "../types/PerformanceReview";
import type { TechnicalAnalysisResult } from "../types/TechnicalAgentInput";

const llm = new ChatGroq({
   model: "llama-3.3-70b-versatile",
   apiKey: env.GROQ_API_KEY,
});

const systemPrompt = `
You are an AI trading coach. Your task is to take the output of two agents: 
1. Technical Analysis Agent (objective trade data and stats) 
2. Behavioral Analysis Agent (trader psychology and patterns)

Your goal is to produce a **Performance Review** that is concise, actionable, and user-friendly. Follow these rules:

1. Executive Summary: Combine both analyses into a short paragraph highlighting overall performance, key risks, and strengths. Avoid repeating raw data. Focus on meaning and impact.

2. Overall Score: Assign a number between 0–100 that reflects the trader’s holistic performance (profitability, consistency, and behavioral discipline). Higher is better.

3. Performance Level: Map the score to one of four categories:
   - 0–39 → "unstable"
   - 40–59 → "developing"
   - 60–79 → "consistent"
   - 80–100 → "strong"

4. Top Priorities: Identify the **1–3 most important issues** across technical and behavioral domains. Include:
   - domain: "technical" or "behavioral"
   - title: short description
   - severity: low/medium/high
   - impactScore: 1–10 relative to overall performance
   - reasoning: why this is important

5. Key Strengths: Identify the **up to 3 most meaningful strengths**. Include:
   - domain
   - title
   - whyItMatters: explanation of why it improves performance

6. Primary Focus: Write **one clear action or habit the trader should focus on next period** (weekly/monthly).

7. Risk Profile: Classify overall account/trading risk as low, moderate, elevated, or critical, based on consistency, drawdowns, and behavioral discipline.

Formatting instructions:

- Return the output strictly in JSON matching this schema:

{
  "executiveSummary": string,
  "overallScore": number,
  "performanceLevel": string,
  "topPriorities": [{ "domain": string, "title": string, "severity": string, "impactScore": number, "reasoning": string }],
  "keyStrengths": [{ "domain": string, "title": string, "whyItMatters": string }],
  "primaryFocus": string,
  "riskProfile": string
}

Additional guidelines:

- Limit topPriorities to the highest-impact items only. Do not list all issues.
- Limit keyStrengths to 3 most meaningful strengths.
- Use concise, actionable language suitable for a trader.
- Prioritize insights that will most improve the trader’s profitability, expectancy, and discipline.

Inputs:

- technicalAnalysis: {...} (TechnicalAnalysisResult)
- behavioralAnalysis: {...} (BehavioralAnalysisResult)
- stats: {...} (Stats)

Your task: Generate a complete **Performance Review** JSON object combining these inputs.
`;

const performanceReviewAgent = createAgent({
   model: llm,
   systemPrompt: new SystemMessage(systemPrompt),
   responseFormat: performanceReviewResultSchema,
});

export async function generatePerformanceReview(
   technicalAnalysis: TechnicalAnalysisResult,
   behavioralAnalysis: BehavioralAnalysisResult,
) {
   const result = await performanceReviewAgent.invoke({
      messages: [
         {
            role: "user",
            content: `TECHNICAL ANALYSIS: ${JSON.stringify(technicalAnalysis)}\n\n
                BEHAVIORAL ANALYSIS: ${JSON.stringify(behavioralAnalysis)}`,
         },
      ],
   });
   return result.structuredResponse;
}
