import { env } from "../../config/env";

const { MongoClient } = require("mongodb");

const MONGODB_URI = env.MONGODB_URI;

if (!MONGODB_URI) {
	throw new Error("MONGO_URI is not set");
}

export async function getDb() {
	const client = new MongoClient(MONGODB_URI);
	return {
		db: client.db("insight-trader"),
		cleanup: async () => {
			await client.close();
		},
	};
}
