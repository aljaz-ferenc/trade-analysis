import type { DBPosition } from "../types/AnalysisGraphState";
import type { Position } from "../types/TechnicalAgentInput";
import { cleanNumericString } from "./cleanNumericString";

export function convertToPosition(position: DBPosition): Position {
	return {
		id: position.id,
		symbol: position.symbol,
		side: position.side,
		quantity: Number(cleanNumericString(position.quantity)),
		entryPrice: Number(cleanNumericString(position.entryPrice)),
		takeProfit: Number(cleanNumericString(position.takeProfit)),
		stopLoss: Number(cleanNumericString(position.stopLoss)),
		rrRatio: position.rrRatio,
		outcome: position.outcome,
	};
}
