import { Queue } from "bullmq";
import { connection } from "../workers/analysisWorker";

export const queue = new Queue("analysis", { connection });
