import { sql } from "drizzle-orm";
import {
	boolean,
	char,
	foreignKey,
	index,
	integer,
	numeric,
	pgEnum,
	pgTable,
	text,
	timestamp,
	unique,
	uuid,
} from "drizzle-orm/pg-core";

export const confirmationImportance = pgEnum("confirmation_importance", [
	"low",
	"medium",
	"high",
]);
export const tradeSide = pgEnum("trade_side", ["buy", "sell"]);
export const tradeStatus = pgEnum("trade_status", [
	"open",
	"closed",
	"canceled",
]);
export const outcome = pgEnum("outcome", ["win", "loss", "open"]);
export const analysisRunStatus = pgEnum("status", [
	"queued",
	"running",
	"completed",
	"failed",
]);

export const user = pgTable(
	"user",
	{
		id: text().primaryKey().notNull(),
		name: text().notNull(),
		email: text().notNull(),
		emailVerified: boolean().notNull(),
		image: text(),
		createdAt: timestamp({ withTimezone: true, mode: "string" })
			.default(sql`CURRENT_TIMESTAMP`)
			.notNull(),
		updatedAt: timestamp({ withTimezone: true, mode: "string" })
			.default(sql`CURRENT_TIMESTAMP`)
			.notNull(),
	},
	(table) => [unique("user_email_key").on(table.email)],
);

export const session = pgTable(
	"session",
	{
		id: text().primaryKey().notNull(),
		expiresAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
		token: text().notNull(),
		createdAt: timestamp({ withTimezone: true, mode: "string" })
			.default(sql`CURRENT_TIMESTAMP`)
			.notNull(),
		updatedAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
		ipAddress: text(),
		userAgent: text(),
		userId: text().notNull(),
	},
	(table) => [
		index("session_userId_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "session_userId_fkey",
		}).onDelete("cascade"),
		unique("session_token_key").on(table.token),
	],
);

export const account = pgTable(
	"account",
	{
		id: text().primaryKey().notNull(),
		accountId: text().notNull(),
		providerId: text().notNull(),
		userId: text().notNull(),
		accessToken: text(),
		refreshToken: text(),
		idToken: text(),
		accessTokenExpiresAt: timestamp({ withTimezone: true, mode: "string" }),
		refreshTokenExpiresAt: timestamp({ withTimezone: true, mode: "string" }),
		scope: text(),
		password: text(),
		createdAt: timestamp({ withTimezone: true, mode: "string" })
			.default(sql`CURRENT_TIMESTAMP`)
			.notNull(),
		updatedAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
	},
	(table) => [
		index("account_userId_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "account_userId_fkey",
		}).onDelete("cascade"),
	],
);

export const verification = pgTable(
	"verification",
	{
		id: text().primaryKey().notNull(),
		identifier: text().notNull(),
		value: text().notNull(),
		expiresAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
		createdAt: timestamp({ withTimezone: true, mode: "string" })
			.default(sql`CURRENT_TIMESTAMP`)
			.notNull(),
		updatedAt: timestamp({ withTimezone: true, mode: "string" })
			.default(sql`CURRENT_TIMESTAMP`)
			.notNull(),
	},
	(table) => [
		index("verification_identifier_idx").using(
			"btree",
			table.identifier.asc().nullsLast().op("text_ops"),
		),
	],
);

export const tradeConfirmations = pgTable(
	"trade_confirmations",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		tradeId: uuid("trade_id").notNull(),
		confirmationId: uuid("confirmation_id").notNull(),
		checkedAt: timestamp("checked_at", { withTimezone: true, mode: "string" })
			.default(sql`CURRENT_TIMESTAMP`)
			.notNull(),
	},
	(table) => [
		foreignKey({
			columns: [table.tradeId],
			foreignColumns: [trades.id],
			name: "trade_confirmations_trade_id_trades_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.confirmationId],
			foreignColumns: [confirmations.id],
			name: "trade_confirmations_confirmation_id_confirmations_id_fk",
		}).onDelete("cascade"),
	],
);

export const confirmations = pgTable(
	"confirmations",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		strategyId: uuid("strategy_id").notNull(),
		label: text().notNull(),
		importance: confirmationImportance().notNull(),
		sortOrder: integer("sort_order").default(0).notNull(),
	},
	(table) => [
		foreignKey({
			columns: [table.strategyId],
			foreignColumns: [strategies.id],
			name: "confirmations_strategy_id_strategies_id_fk",
		}).onDelete("cascade"),
	],
);

export const strategies = pgTable(
	"strategies",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		name: text().notNull(),
		description: text().notNull(),
		color: char({ length: 7 }).notNull(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		userId: text("user_id").notNull(),
	},
	(table) => [
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "strategies_user_id_user_id_fk",
		}).onDelete("cascade"),
	],
);

export const screenshots = pgTable(
	"screenshots",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		tradeId: uuid("trade_id").notNull(),
		url: text().notNull(),
		downloadUrl: text().notNull(),
		pathname: text().notNull(),
		contentType: text().notNull(),
		contentDisposition: text().notNull(),
		uploadedAt: timestamp("uploaded_at", { withTimezone: true, mode: "string" })
			.default(sql`CURRENT_TIMESTAMP`)
			.notNull(),
	},
	(table) => [
		foreignKey({
			columns: [table.tradeId],
			foreignColumns: [trades.id],
			name: "screenshots_trade_id_trades_id_fk",
		}).onDelete("cascade"),
	],
);

export const trades = pgTable(
	"trades",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		userId: text("user_id").notNull(),
		side: tradeSide().notNull(),
		symbol: text().notNull(),
		strategyId: uuid("strategy_id").notNull(),
		quantity: numeric({ precision: 30, scale: 10 }).notNull(),
		entryPrice: numeric("entry_price", { precision: 30, scale: 10 }).notNull(),
		takeProfit: numeric("take_profit", { precision: 30, scale: 10 }).notNull(),
		stopLoss: numeric("stop_loss", { precision: 30, scale: 10 }).notNull(),
		rrRatio: text().notNull(),
		size: numeric("size", { precision: 20, scale: 2 }).notNull(),
		notes: text().notNull(),
		status: tradeStatus().default("open").notNull(),
		outcome: outcome().notNull(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.default(sql`CURRENT_TIMESTAMP`)
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
			.default(sql`CURRENT_TIMESTAMP`)
			.notNull(),
		analyzedAt: timestamp("analyzed_at", {
			mode: "string",
			withTimezone: true,
		}),
	},
	(table) => [
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "trades_user_id_user_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.strategyId],
			foreignColumns: [strategies.id],
			name: "trades_strategy_id_strategies_id_fk",
		}).onDelete("cascade"),
	],
);

export const analysisRuns = pgTable(
	"analysis_runs",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		status: analysisRunStatus().notNull(),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
		completedAt: timestamp("completed_at", { withTimezone: true }),
		errorMessage: text("error_message"),
		startedAt: timestamp("started_at", { withTimezone: true }),
		tradesCount: integer("trades_count"),
		version: text("version").notNull().default("v1"),
	},
	(table) => [
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
		}).onDelete("cascade"),
	],
);
