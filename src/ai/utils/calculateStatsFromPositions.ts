import type { DBPosition } from "../types/AnalysisGraphState";
import type { Stats } from "../types/TechnicalAgentInput";
import { cleanNumericString } from "./cleanNumericString";

export function calculateStatsFromPositions(positions: DBPosition[]): Stats {
	if (positions.length === 0) {
		return emptyStats();
	}

	const tradesCount = positions.length;
	const winRate = calculateWinRate(positions);
	const tradePLs = positions.map((p) => calculateTradePL(p));
	const netPL = sum(tradePLs);
	const avgRRRatio =
		positions.reduce((acc, p) => acc + parseRR(p.rrRatio), 0) / tradesCount;

	const grossProfit = sum(tradePLs.filter((pl) => pl > 0));
	const grossLoss = Math.abs(sum(tradePLs.filter((pl) => pl < 0)));
	const profitFactor = grossLoss === 0 ? grossProfit : grossProfit / grossLoss;
	const expectedValue = netPL / tradesCount;
	// const maxDrawdownUSD = calculateMaxDrawdown(tradePLs);

	return {
		winRate,
		avgRRRatio,
		// maxDrawdownUSD,
		// netPL,
		tradesCount,
		expectedValue,
		profitFactor,
	};
}

function calculateWinRate(positions: DBPosition[]) {
	const closedPositions = positions.filter(
		(p) => p.outcome === "win" || p.outcome === "loss",
	);
	if (closedPositions.length === 0) return 0;
	const wins = closedPositions.filter((p) => p.outcome === "win").length;
	return (wins / closedPositions.length) * 100;
}

function calculateTradePL(position: DBPosition): number {
	const entry = Number(cleanNumericString(position.entryPrice));
	const takeProfit = Number(cleanNumericString(position.takeProfit));
	const stopLoss = Number(cleanNumericString(position.stopLoss));
	const quantity = Number(cleanNumericString(position.quantity));

	const exitPrice = position.outcome === "win" ? takeProfit : stopLoss;

	if (position.side === "buy") {
		return (exitPrice - entry) * quantity;
	} else {
		return (entry - exitPrice) * quantity;
	}
}

// function calculateMaxDrawdown(pls: number[]): number {
// 	let running = 0;
// 	let peak = 0;
// 	let maxDD = 0;

// 	for (const pl of pls) {
// 		running += pl;

// 		if (running > peak) {
// 			peak = running;
// 		}

// 		const drawdown = peak - running;
// 		if (drawdown > maxDD) {
// 			maxDD = drawdown;
// 		}
// 	}

// 	return maxDD;
// }

function sum(numbers: number[]) {
	return numbers.reduce((a, b) => a + b, 0);
}

function emptyStats(): Stats {
	return {
		winRate: 0,
		avgRRRatio: 0,
		// maxDrawdownUSD: 0,
		// netPL: 0,
		tradesCount: 0,
		expectedValue: 0,
		profitFactor: 0,
	};
}

function parseRR(rr: string): number {
	if (!rr) return 0;
	const num = rr.split(":")[0];
	const parsed = Number(num);
	if (Number.isNaN(parsed)) {
		console.warn("Invalid RR ratio:", rr);
		return 0;
	}
	return parsed;
}
