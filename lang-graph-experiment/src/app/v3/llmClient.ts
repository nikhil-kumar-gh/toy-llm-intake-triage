import {
    ChatOllama,
    type ChatOllamaCallOptions,
    type ChatOllamaInput,
} from "@langchain/ollama";
import { Agent, fetch as undiciFetch } from "undici";
import type { BindToolsInput } from "@langchain/core/language_models/chat_models";
import { readFileSync } from "node:fs";
import type { BaseLanguageModelInput } from "@langchain/core/language_models/base";
import type { Runnable } from "@langchain/core/runnables";
import type { AIMessageChunk } from "langchain";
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

export function createClients(
    toolsInput: BindToolsInput[]
): [
    ChatOllama,
    Runnable<BaseLanguageModelInput, AIMessageChunk, ChatOllamaCallOptions>,
    TypeSafeClassifier,
] {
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
    };

    const chat: ChatOllama = new ChatOllama(chatInput);
    const chatWithTools = chat.bindTools(toolsInput);

    const classifer = new TypeSafeClassifier({
        model: DECISIONING_MODEL_NAME,
        apiKey: "ollama",
        baseUrl: OLLAMA_BASE_URL,
        dangerouslyAllowBrowser: false,
        fetch: sharedFetch as unknown as typeof fetch,
        questions: {
            team: {
                type: "choice",
                instructions: "Which team should handle the customer intake?",
                criteria: {
                    INFRA: "Deploys, availability, and on-call incidents.",
                    BILLING: "Payments, invoices, and subscriptions.",
                    PRODUCT: "Feature and use case experts.",
                },
            },
        },
    });

    return [chat, chatWithTools, classifer];
}
