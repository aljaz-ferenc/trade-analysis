import { Worker } from "bullmq";
import IORedis from "ioredis";
import { analysisJob } from "../jobs/analysisJob";
import type { AnalysisJobData } from "../queue/types";

export const connection = new IORedis({ maxRetriesPerRequest: null });

new Worker<AnalysisJobData>("analysis", analysisJob, { connection });
