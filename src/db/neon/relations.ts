import { relations } from "drizzle-orm/relations";
import {
  account,
  confirmations,
  screenshots,
  session,
  strategies,
  tradeConfirmations,
  trades,
  user,
} from "./schema";

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  strategies: many(strategies),
  trades: many(trades),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const tradeConfirmationsRelations = relations(
  tradeConfirmations,
  ({ one }) => ({
    trade: one(trades, {
      fields: [tradeConfirmations.tradeId],
      references: [trades.id],
    }),
    confirmation: one(confirmations, {
      fields: [tradeConfirmations.confirmationId],
      references: [confirmations.id],
    }),
  }),
);

export const tradesRelations = relations(trades, ({ one, many }) => ({
  tradeConfirmations: many(tradeConfirmations),
  screenshots: many(screenshots),
  user: one(user, {
    fields: [trades.userId],
    references: [user.id],
  }),
  strategy: one(strategies, {
    fields: [trades.strategyId],
    references: [strategies.id],
  }),
}));

export const confirmationsRelations = relations(
  confirmations,
  ({ one, many }) => ({
    tradeConfirmations: many(tradeConfirmations),
    strategy: one(strategies, {
      fields: [confirmations.strategyId],
      references: [strategies.id],
    }),
  }),
);

export const strategiesRelations = relations(strategies, ({ one, many }) => ({
  confirmations: many(confirmations),
  user: one(user, {
    fields: [strategies.userId],
    references: [user.id],
  }),
  trades: many(trades),
}));

export const screenshotsRelations = relations(screenshots, ({ one }) => ({
  trade: one(trades, {
    fields: [screenshots.tradeId],
    references: [trades.id],
  }),
}));
