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

const technicalAnalysisNode: GraphNode<AnalysisGraphState> = async (
	state: AnalysisGraphState,
) => {
	const positions = await getUnanalyzedPositions(state.userId);
	if (!positions)
		return new Command({
			update: { error: "Error fetching positions" },
			goto: END,
		});
	state.positions = positions;

	const stats = calculateStatsFromPositions(positions);
	const agentPositions = positions.map((p) => convertToPosition(p));
	const technicalAnalysis = await generateTechnicalAnalysis(
		stats,
		agentPositions,
	);
	state.technicalAnalysis = technicalAnalysis;

	return state;
};

const initialState: AnalysisGraphState = {
	technicalAnalysis: null,
	positions: [],
	userId: "",
	error: null,
};

export const analysisGraph = new StateGraph(analysisGraphStateSchema)
	.addNode("technicalAnalysisNode", technicalAnalysisNode)
	.addEdge(START, "technicalAnalysisNode")
	.addEdge("technicalAnalysisNode", END)
	.compile();

export async function runAnalysisGraph(userId: string) {
	const result = await analysisGraph.invoke({ ...initialState, userId });
	// console.log("RESULT: ", result);
	return result;
}
