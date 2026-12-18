// Warm up the model
import { Agent, fetch as undiciFetch } from "undici";
import { ChatOllama, type ChatOllamaInput } from "@langchain/ollama";
import { readFileSync } from "node:fs";
import { HumanMessage, type BaseMessageLike } from "@langchain/core/messages";
import type { AIMessage } from "@langchain/langgraph-sdk";
import { env, exit } from "node:process";

const OLLAMA_BASE_URL = "https://proxy:443";
const GENERAL_MODEL_NAME = "qwen3.5:4b";

const NANOSECONDS_PER_SECOND = 1_000_000_000;
const NANOSECONDS_PER_MILLISECOND = 1_000_000;

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
const CA_FILE_PATH = env["CA_CERT_FILE_PATH"]!;

const caData: string = readFileSync(CA_FILE_PATH, {
    encoding: "utf8",
    flag: "r",
});

async function warmup(chat: ChatOllama): Promise<void> {
    const messageList: BaseMessageLike[] = new Array<BaseMessageLike>();
    messageList.push(
        new HumanMessage(
            "What is the positive square root of 25? Give me just the answer, and no explanations."
        )
    );
    console.log("Starting Warming");
    console.log(messageList);
    const chatRepsonse = (await chat.invoke(messageList)) as AIMessage;
    printMetrics(chatRepsonse);
    console.log(chatRepsonse.content);
}

async function benchmark(chat: ChatOllama): Promise<void> {
    let messageList: BaseMessageLike[] = new Array<BaseMessageLike>();
    messageList.push(
        new HumanMessage(
            "Recite the preamble to the US Constitution. Do nothing else."
        ),
        new HumanMessage(
            "The beginning should start 'We, the People of the United States'. The end should finish with 'this Constitution for the United States of America'"
        )
    );
    console.log("Starting Benchmark");
    console.log(messageList);
    let chatRepsonse = (await chat.invoke(messageList)) as AIMessage;
    printMetrics(chatRepsonse);
    console.log(chatRepsonse.content);

    messageList = new Array<BaseMessageLike>();
    messageList.push(
        new HumanMessage(
            "Recite the United States Pledge of Allegiance. Do nothing else."
        ),
        new HumanMessage(
            "The beginning should start 'I pledge allegiance, to the flag'. The end should finish with 'with liberty and justice for all.'"
        )
    );
    chatRepsonse = (await chat.invoke(messageList)) as AIMessage;
    printMetrics(chatRepsonse);
    console.log(chatRepsonse.content);
}

async function benchmarkV2(chat: ChatOllama): Promise<void> {
    const messageList: BaseMessageLike[] = new Array<BaseMessageLike>();
    messageList.push(
        new HumanMessage(
            "Write a detailed, step-by-step tutorial on building a REST API with Python and FastAPI," +
                "covering project setup, routing, request validation, error handling, and deployment. Include a code example for each step."
        )
    );
    console.log("Starting Benchmark");
    console.log(messageList);
    const chatRepsonse = (await chat.invoke(messageList)) as AIMessage;
    printMetrics(chatRepsonse);
    console.log(chatRepsonse.content);
}

function printMetrics(chatResponse: AIMessage) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    const respMd = chatResponse.response_metadata!;

    // E2E server latency for entire request
    const totalDurationNs: number = respMd["total_duration"] as number;

    // Time taken to load model into memory.
    // Near zero = warm start
    const loadDurationNs: number = respMd["load_duration"] as number;

    // Tokens in input prompt
    const inputTokenCount: number = respMd["prompt_eval_count"] as number;
    // Of the tokens in the prompt, how many were present in cache
    const inputTokenCachedCount: number = respMd[
        "prompt_eval_cached_count"
    ] as number;

    // Time to process ONLY UN-CACHED tokens (ex. [prompt_eval_count - prompt_eval_cached_count] number of tokens)
    const promptEvaluationLatencyNs: number = respMd[
        "prompt_eval_duration"
    ] as number;

    // Number of output tokens generated
    const outputTokenCount: number = respMd["eval_count"] as number;
    // Tme spent generating the number of tokens present in eval_count
    const evaluationLatencyNs: number = respMd["eval_duration"] as number;

    const uncachedInputTokenCount = inputTokenCount - inputTokenCachedCount;

    // https://docs.aws.amazon.com/prescriptive-guidance/latest/gen-ai-inference-architecture-and-best-practices-on-aws/how-ai-inference-works.html
    // Tokens per second: eval_count / (eval_duration x nanoseconds_per_second)
    // Generation speed (decode):

    // Prefill speed (uncached): [prompt_eval_count - prompt_eval_cached_count] / prompt_eval_duration
    const generationSpeedTokensPerNs = outputTokenCount / evaluationLatencyNs;
    const prefillSpeedTokensPerNs =
        uncachedInputTokenCount / promptEvaluationLatencyNs;

    console.log("=================================");
    console.log("STATS:");
    console.log(`InputTokens (TOTAL): ${inputTokenCount.toString()}`);
    console.log(`InputTokens (CACHED): ${inputTokenCachedCount.toString()}`);
    console.log(
        `InputTokens (UN-CACHED): ${uncachedInputTokenCount.toString()}`
    );
    console.log(`OutputTokens: ${outputTokenCount.toString()}`);
    console.log(
        `Generation (decode) [tokens/sec]: ${rateNsToSec(generationSpeedTokensPerNs).toString()}`
    );
    console.log(
        `Prefill Speed [tokens/sec]: ${rateNsToSec(prefillSpeedTokensPerNs).toString()}`
    );
    console.log(
        `Total Latency (milliseconds/seconds): ${nsToMillis(totalDurationNs).toString()} ms / ${nsToSec(totalDurationNs).toString()} sec`
    );
    console.log(
        `Load Latency (milliseconds/seconds): ${nsToMillis(loadDurationNs).toString()} ms / ${nsToSec(loadDurationNs).toString()} sec`
    );
    console.log(
        `Processing Latency (uncached) (milliseconds): ${nsToMillis(promptEvaluationLatencyNs).toString()} ms / ${nsToSec(promptEvaluationLatencyNs).toString()} sec`
    );
    console.log(
        `Generation Latency (milliseconds): ${nsToMillis(evaluationLatencyNs).toString()} ms / ${nsToSec(evaluationLatencyNs).toString()} sec`
    );
    console.log("=================================");
}

function nsToMillis(nsNumber: number): number {
    return nsNumber / NANOSECONDS_PER_MILLISECOND;
}

function nsToSec(nsNumber: number): number {
    return nsNumber / NANOSECONDS_PER_SECOND;
}

function rateNsToSec(nsRate: number): number {
    return nsRate * NANOSECONDS_PER_SECOND;
}

async function main(version: string): Promise<void> {
    const agent: Agent = new Agent({
        connect: {
            timeout: 10_000,
            ca: caData,
        },
        pipelining: 0,
        keepAliveTimeout: 60_000,
        keepAliveMaxTimeout: 120_000,
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sharedFetch = (input: any, init?: any) =>
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        undiciFetch(input, { ...init, dispatcher: agent });

    const chatInput: ChatOllamaInput = {
        baseUrl: OLLAMA_BASE_URL,
        model: GENERAL_MODEL_NAME,
        maxRetries: 0,
        fetch: sharedFetch as unknown as typeof fetch,
        think: false,
        disableStreaming: true,
        // Large enough so that between warm-up and benchmark, the model is already loaded.
        keepAlive: "1m",
        // Default
        numBatch: 512,
        // 8 cores per socket on my machine x 1 socket
        numThread: 8,
        // Deterministic output
        temperature: 0,
        // Reproducibility
        seed: 42,
        // Hard ceiling
        numPredict: 1024,
        // Fix context window
        numCtx: 4096,
    };
    const chat: ChatOllama = new ChatOllama(chatInput);
    console.log(
        "====================================================================================="
    );
    await warmup(chat);
    console.log(
        "====================================================================================="
    );
    switch (version) {
        case "v1":
            await benchmark(chat);
            break;
        case "v2":
            await benchmarkV2(chat);
            break;
        default:
            console.error(`Invalid version: ${version}`);
            break;
    }
    console.log(
        "====================================================================================="
    );
}

if (process.argv.length != 3) {
    console.error("Usage: pnpm run benchmark [v1|v2]");
    exit(1);
}

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
const version = process.argv[2]!;

await main(version);
exit(0);
