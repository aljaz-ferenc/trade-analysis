export type BehavioralAgentInput = {
	trades: {
		id: string;
		symbol: string;
		side: "long" | "short";
		quantity: number;
		entryPrice: number;
		takeProfit: number;
		stopLoss: number;
		rrRatio: string;
		outcome: "win" | "loss" | "open";
		notes: string;
		createdAt: string;
	}[];
};
