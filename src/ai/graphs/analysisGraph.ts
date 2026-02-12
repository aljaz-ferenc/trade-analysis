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
import { getUnanalyzedPositions } from "../../db/queries/getUnanalyzedPositions";
import { calculateStatsFromPositions } from "../utils/calculateStatsFromPositions";
import { convertToPosition } from "../utils/convertToPosition";
import { generateTechnicalAnalysis } from "../agents/technicalAgent";
import { generateBehavioralAnalysis } from "../agents/behavioralAgent";
import { generatePerformanceReview } from "../agents/performanceReviewAgent";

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
	// console.log("Technical Analysis:", state.technicalAnalysis);
	// console.log("Behavioral Analysis:", state.behavioralAnalysis);
	if (state.technicalAnalysis && state.behavioralAnalysis) {
		const performanceReview = await generatePerformanceReview(state.technicalAnalysis, state.behavioralAnalysis);
		state.performanceReview = performanceReview;
		console.log("Performance Review:", state.performanceReview);
	}
	return state;

};

export const analysisGraph = new StateGraph(analysisGraphStateSchema)
	.addNode("technicalAnalysisNode", technicalAnalysisNode)
	.addNode("behavioralAnalysisNode", behavioralAnalysisNode)
	.addNode("summarizationNode", summarizationNode)
	// Fan-out: START triggers both nodes (they run in parallel)
	.addEdge(START, "technicalAnalysisNode")
	.addEdge(START, "behavioralAnalysisNode")
	// Fan-in: Both nodes feed into summarization
	// The graph waits for BOTH to complete before running summarization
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
