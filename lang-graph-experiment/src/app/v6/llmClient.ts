import { ChatOllama, type ChatOllamaInput } from "@langchain/ollama";
import { Agent, fetch as undiciFetch } from "undici";
import { readFileSync } from "node:fs";
import { TypeSafeClassifier } from "@langchain/typesafe";
import { env } from "node:process";

const OLLAMA_BASE_URL = "https://proxy:443";
const GENERAL_MODEL_NAME = "qwen3.5:4b";
const DECISIONING_MODEL_NAME = "tev1:0.8b";

// WARNING: This was done for a toy-project. DO NOT store keys and certificates in this manner for any remotely serious application.
// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
const CA_FILE_PATH = env["CA_CERT_FILE_PATH"]!;

const caData: string = readFileSync(CA_FILE_PATH, {
    encoding: "utf8",
    flag: "r",
});

export function createBaseClients(): [ChatOllama, TypeSafeClassifier] {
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
        maxRetries: 1,
        fetch: sharedFetch as unknown as typeof fetch,
        think: false,
        disableStreaming: true,
        keepAlive: "2m",
        // Default
        numBatch: 512,
        // 8 cores per socket on my machine x 1 socket
        numThread: 8,
        // In our application, we likely only need max 750 tokens in a single output (possibly even less)
        // finish_reason is something we could add to our application to identify instances of truncation.
        // However, I am unsure with the existing version of langchain/core, and with Ollama, if this is supported
        // https://docs.langchain.com/oss/javascript/langchain/messages#finish-reason
        numPredict: 750,
    };

    const chat: ChatOllama = new ChatOllama(chatInput);

    const classifer = new TypeSafeClassifier({
        model: DECISIONING_MODEL_NAME,
        apiKey: "ollama",
        baseUrl: OLLAMA_BASE_URL,
        dangerouslyAllowBrowser: false,
        fetch: sharedFetch as unknown as typeof fetch,
        questions: {
            team: {
                type: "choice",
                instructions:
                    "Using the supplied Customer Intake and Contextual Data, which team should handle the customer intake?",
                criteria: {
                    INFRA: "Deploys, availability, and on-call incidents.",
                    BILLING: "Payments, invoices, and subscriptions.",
                    PRODUCT: "Feature and use case experts.",
                },
            },
        },
    });

    return [chat, classifer];
}
