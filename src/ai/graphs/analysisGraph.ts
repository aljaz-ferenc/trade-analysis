import {
	Command,
	END,
	type GraphNode,
	START,
	StateGraph,
} from "@langchain/langgraph";
import {
	type AnalysisGraphState,
	analysisGraphStateSchema,
} from "../types/AnalysisGraphState";
import { getUnanalyzedPositions } from "../../db/neon/queries/getUnanalyzedPositions";
import { calculateStatsFromPositions } from "../utils/calculateStatsFromPositions";
import { convertToPosition } from "../utils/convertToPosition";
import { generateTechnicalAnalysis } from "../agents/technicalAgent";
import { generateBehavioralAnalysis } from "../agents/behavioralAgent";
import { generatePerformanceReview } from "../agents/performanceReviewAgent";
import { insertPerformanceReview } from "../../db/mongo/queries";

const technicalAnalysisNode: GraphNode<AnalysisGraphState> = async (
	state: AnalysisGraphState,
) => {
	const stats = calculateStatsFromPositions(state.positions);
	const agentPositions = state.positions.map((p) => convertToPosition(p));
	try {
		const technicalAnalysis = await generateTechnicalAnalysis(
			stats,
			agentPositions,
		);

		return {
			technicalAnalysis,
		};
	} catch (err) {
		console.log(err);
		return new Command({
			goto: END,
			update: { error: "technical_analysis" },
		});
	}
};

const behavioralAnalysisNode: GraphNode<AnalysisGraphState> = async (
	state: AnalysisGraphState,
) => {
	const notes = state.positions.map((p) => p.notes);
	try {
		const behavioralAnalysis = await generateBehavioralAnalysis(notes);

		return {
			behavioralAnalysis,
		};
	} catch (err) {
		console.log(err);
		return new Command({
			goto: END,
			update: { error: "behavioral_analysis" },
		});
	}
};

const summarizationNode: GraphNode<AnalysisGraphState> = async (
	state: AnalysisGraphState,
) => {
	console.log("SUMMARIZATION_NODE");

	if (state.technicalAnalysis && state.behavioralAnalysis) {
		state.performanceReview = await generatePerformanceReview(
			state.technicalAnalysis,
			state.behavioralAnalysis,
		);

		const { performanceReview, technicalAnalysis, behavioralAnalysis } = state;

		await insertPerformanceReview(state.userId, {
			performanceReview,
			technicalAnalysis,
			behavioralAnalysis,
		});
	}
	return state;
};

export const analysisGraph = new StateGraph(analysisGraphStateSchema)
	.addNode("technicalAnalysisNode", technicalAnalysisNode)
	.addNode("behavioralAnalysisNode", behavioralAnalysisNode)
	.addNode("summarizationNode", summarizationNode)
	.addEdge(START, "technicalAnalysisNode")
	.addEdge(START, "behavioralAnalysisNode")
	.addEdge(
		["technicalAnalysisNode", "behavioralAnalysisNode"],
		"summarizationNode",
	)
	.addEdge("summarizationNode", END)
	.compile();

export async function runAnalysisGraph(userId: string) {
	const positions = await getUnanalyzedPositions(userId);
	if (!positions) {
		return {
			error: "Error fetching positions",
		};
	}

	const initialState: AnalysisGraphState = {
		technicalAnalysis: null,
		behavioralAnalysis: null,
		performanceReview: null,
		positions,
		userId: userId,
		error: null,
	};

	const result = await analysisGraph.invoke(initialState);
	return result;
}
