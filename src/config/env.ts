import dotenv from 'dotenv';
import path from 'node:path';
import z from "zod";

dotenv.config({
    path: path.resolve(
        process.cwd(),
        process.env.NODE_ENV === "test" ? ".env.test" : ".env",
    ),
    override: true
})

export const envSchema = z.object({
    PORT: z.string().optional(),
    NEON_CONNECTION_STRING: z.string().min(1),
    GOOGLE_API_KEY: z.string().min(1),
    GROQ_API_KEY: z.string().min(1),
    OPENAI_API_KEY: z.string().min(1),
    MONGODB_URI: z.string().min(1),
})

function validateEnv() {
    dotenv.config()

    const result = envSchema.safeParse(process.env)

    if (!result.success) {
        console.error('Invalid environment variables:')
        process.exit(1)
    }

    console.log("ENVs verified")
    return result.data
}

export const env = validateEnv()
export type Env = z.infer<typeof envSchema>
