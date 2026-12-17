import {
    type AIMessage,
    HumanMessage,
    SystemMessage,
    type BaseMessageLike,
    ToolMessage,
} from "@langchain/core/messages";
import * as readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { createBaseClients } from "./llmClient.js";
import { setupDatabase } from "../common/dbSetup.js";
import { type Intake, type TeamOwner } from "../common/types.js";
import * as zod from "zod";
import { type ToolCallsFromTools } from "@langchain/langgraph-sdk";
import {
    makeGetInvoiceLineItemsTool,
    makeGetInvoiceTool,
    makeGetOrdersTool,
    makeGetOrderTool,
    makeGetProductTool,
    type InvoiceLineItemToolCallReturnType,
    type InvoiceToolCallReturnType,
    type OrderListToolCallReturnType,
    type OrderToolCallReturnType,
    type ProductToolCallReturnType,
    type ToolCallResponse,
    type ToolCallReturnType,
} from "./tools.js";
import { v4 as uuid4 } from "uuid";
import type { ChoiceAnswer, ClassificationResponse } from "@langchain/typesafe";
import {
    type AgenticIntakeAnalysis,
    createEntityTypeKeyToIDMap,
    type EntityTypeKey,
} from "./types.js";
import type { ChatOllama } from "@langchain/ollama";
import type { MockDb } from "../common/mockDb.js";

const MAX_ITERATIONS = 5;

function printObj(obj: Record<string, unknown>): string {
    return JSON.stringify(obj);
}

async function getIdentifiersInIntake(
    intake: Intake,
    chat: ChatOllama,
    db: MockDb
) {
    const messageList = new Array<BaseMessageLike>();
    messageList.push(
        new SystemMessage(
            "You are a responsible data-pulling and summarization agent. Data is your ground truth, and you report information as-is. When you must summarize, you do so without fabricating information, without speculating, and without postulating details that exceed the scope of the data you obtain. You do not issue output prose when you suggest tool calls in your research; the data speaks for itself."
        )
    );
    messageList.push(
        new HumanMessage(
            "Please search for RELEVANT DATA from surrounding systems that can help with troubleshooting the customer intake. Also use data from tool call outputs to aid your investigations. Once you have determined that no more information is needed, please summarize the relevant data collected into no more than 2 succinct sentences."
        ),
        new HumanMessage(`Customer Intake Content: ${JSON.stringify(intake)}`)
    );

    const identifierSchema = zod.object({
        identifierList: zod
            .array(zod.string())
            .nullish()
            .describe(
                "List of any possible OrderId, ProductId, or InvoiceId identifiers. Identifiers are UUIDs (ex. 8bce1bf9-e387-46cb-bbab-2b735284f708)."
            ),
    });

    const chatWithStructuredOutput = chat.withStructuredOutput(
        identifierSchema,
        {
            method: "functionCalling",
        }
    );

    const chatResponse = await chatWithStructuredOutput.invoke(messageList);
    const cache = createEntityTypeKeyToIDMap();

    cache.intake.add(intake.intakeId);
    cache.customer.add(intake.customerId);

    if (
        chatResponse.identifierList === undefined ||
        chatResponse.identifierList === null
    ) {
        return cache;
    }

    for (const id of chatResponse.identifierList) {
        const potentialOrder = db.getCustomerOrder(intake.customerId, id);
        if (potentialOrder != undefined) {
            cache.order.add(id);
        }

        const potentialInvoice = db.getInvoice(id);
        if (potentialInvoice != undefined) {
            cache.invoice.add(id);
        }

        const potentialProduct = db.getProduct(id);
        if (potentialProduct != undefined) {
            cache.product.add(id);
        }
    }

    return cache;
}

function serializeValidIdentifiers(
    validIdentifiers: Record<EntityTypeKey, Set<string>>
): string {
    const serializableStructure: Record<EntityTypeKey, string[]> = {
        order: [...validIdentifiers.order],
        invoice: [...validIdentifiers.invoice],
        product: [...validIdentifiers.product],
        intake: [...validIdentifiers.intake],
        customer: [...validIdentifiers.customer],
    };

    return JSON.stringify(serializableStructure);
}

function createValidIdentifiersSystemMessage(
    validIdentifiers: Record<EntityTypeKey, Set<string>>,
    messageId: string
) {
    const serializedStructure = serializeValidIdentifiers(validIdentifiers);
    return new SystemMessage({
        content: `DO NOT make up tool call inputs. Please ONLY use valid identiifers for OrderId, ProductId, and InvoiceId within tool calls that originate from this data structure: ${serializedStructure}`,
        id: messageId,
    });
}

function createObjectCacheSystemMessage(
    objectCache: Record<EntityTypeKey, Set<string>>,
    messageId: string
) {
    const serializedStructure = serializeValidIdentifiers(objectCache);
    return new SystemMessage({
        content: `DO NOT call ANY tools using these identifiers for orderId, productId, and invoiceId as inputs: ${serializedStructure}. We already have the data present in ToolMessages.`,
        id: messageId,
    });
}

function createObjectsAlreadyPresentInContextCache(
    intakeId: string,
    customerId: string
) {
    const recordMap: Record<EntityTypeKey, Set<string>> = {
        product: new Set<string>(),
        order: new Set<string>(),
        invoice: new Set<string>(),
        intake: new Set<string>(),
        customer: new Set<string>(),
    };
    recordMap.customer.add(customerId);
    recordMap.intake.add(intakeId);
    return recordMap;
}

export async function main(): Promise<void> {
    const [mockDb, intakes] = setupDatabase();

    console.log("Intakes");
    intakes.forEach((value: Intake) => {
        console.log(
            `IntakeId: ${value.intakeId}, IntakeContent: ${value.intakeContent}`
        );
    });
    console.log();

    const readlineInterface: readline.Interface = readline.createInterface({
        input: stdin,
        output: stdout,
    });
    const customerRequest: string = await readlineInterface.question(
        `Please pass in the intakeId to process: `
    );

    const intakeIdInput = customerRequest.trim();

    const intake: Intake | undefined = mockDb.getIntake(intakeIdInput);
    if (intake === undefined) {
        console.error(`Intake [${intakeIdInput}] does not exist.`);
        return;
    }

    const [chat, classifer] = createBaseClients();

    const validIdentifiers = await getIdentifiersInIntake(intake, chat, mockDb);
    const objectsAlreadyPresentCache =
        createObjectsAlreadyPresentInContextCache(
            intake.intakeId,
            intake.customerId
        );

    const getOrderTool = makeGetOrderTool(
        intake.customerId,
        mockDb,
        validIdentifiers,
        objectsAlreadyPresentCache
    );
    const getOrdersTool = makeGetOrdersTool(intake.customerId, mockDb);
    const getProductTool = makeGetProductTool(
        mockDb,
        validIdentifiers,
        objectsAlreadyPresentCache
    );
    const getInvoiceTool = makeGetInvoiceTool(
        mockDb,
        validIdentifiers,
        objectsAlreadyPresentCache
    );
    const getInvoiceLineItemsTool = makeGetInvoiceLineItemsTool(
        mockDb,
        validIdentifiers
    );
    const toolList = [
        getOrderTool,
        getOrdersTool,
        getProductTool,
        getInvoiceTool,
        getInvoiceLineItemsTool,
    ] as const;
    const chatWithTools = chat.bindTools([...toolList]);

    type MyToolCall = ToolCallsFromTools<typeof toolList>;
    const validToolNames = toolList.map((tool) => tool.getName());

    const messageList = new Array<BaseMessageLike>();

    const validIdentifiersSystemMessageId = uuid4();
    let validIdentifierSystemMessage = createValidIdentifiersSystemMessage(
        validIdentifiers,
        validIdentifiersSystemMessageId
    );

    const objectCacheSystemMessageId = uuid4();
    let objectCacheSystemMessage = createObjectCacheSystemMessage(
        objectsAlreadyPresentCache,
        objectCacheSystemMessageId
    );

    messageList.push(
        new SystemMessage(
            "You are a responsible researching/tool-calling agent. You DO NOT summarize, fabricate, speculate, or assume details about the surrounding system. You highly respect the customer, and can help by rooting your investigation style in raw data and logic."
        ),
        validIdentifierSystemMessage,
        objectCacheSystemMessage,
        new HumanMessage(
            "Please search for RELEVANT DATA from surrounding systems that can help with troubleshooting the customer intake. Use data from not only the intake, but tool call outputs to aid your investigations. Do so until you have determined that there is no further distinct information that can be gathered to meaningfully enhance the investigation. Keep output pose to an absolute minimum - report 'DONE' once you are done."
        ),
        new HumanMessage(`Customer Intake Content: ${JSON.stringify(intake)}`)
    );

    let validIdentifiersSystemMessageIndex = 1;
    let objectCacheSystemMessageIndex = 2;

    const contextData: ToolCallResponse<ToolCallReturnType>[] = [];

    let iteration = 0;

    let chatResponse: AIMessage;
    do {
        console.log(
            `Starting tool call loop iteration [${iteration.toString()}]...`
        );
        console.log(
            `ValidIdentifiersSystemMessageIndex: ${validIdentifiersSystemMessageIndex.toString()}, ValidIdentifiersSystemMessageId: ${validIdentifiersSystemMessageId}`
        );
        console.log(
            `ValidIdentifiers: ${serializeValidIdentifiers(validIdentifiers)}`
        );
        console.log(
            `ObjectCacheSystemMessageIndex: ${objectCacheSystemMessageIndex.toString()}, ObjectCacheSystemMessageId: ${objectCacheSystemMessageId}`
        );
        console.log(
            `ObjectCache: ${serializeValidIdentifiers(objectsAlreadyPresentCache)}`
        );
        chatResponse = await chatWithTools.invoke(messageList);
        console.log(chatResponse.content);
        console.log(chatResponse.usage_metadata);
        messageList.push(chatResponse);

        if (
            chatResponse.tool_calls === undefined ||
            chatResponse.tool_calls.length === 0
        ) {
            console.log("No more tools...");
            break;
        } else {
            chatResponse.content = " ";
        }

        console.log(
            `Calling ${chatResponse.tool_calls.length.toString()} tools...`
        );
        for (const toolCall of chatResponse.tool_calls) {
            let toolCallId = "UNDEFINED";
            if (toolCall.id != undefined) {
                toolCallId = toolCall.id;
            }

            const narrowedToolCall = toolCall as MyToolCall;
            console.log(
                `[TCID: ${toolCallId}] Calling tool: ${narrowedToolCall.name} with args: [${printObj(narrowedToolCall.args)}].`
            );

            let toolMessage: ToolMessage;
            switch (narrowedToolCall.name) {
                case "get_customer_orders": {
                    toolMessage = await getOrdersTool.invoke(toolCall);
                    const toolResponse =
                        toolMessage.artifact as ToolCallResponse<OrderListToolCallReturnType>;
                    if (toolResponse.kind === "success") {
                        for (const order of toolResponse.data.orderList) {
                            validIdentifiers.order.add(order.orderId);
                            validIdentifiers.invoice.add(order.invoiceId);
                            objectsAlreadyPresentCache.order.add(order.orderId);
                        }
                    }
                    if (
                        toolResponse.kind === "success" ||
                        toolResponse.errorCode === "404_NOT_FOUND"
                    ) {
                        contextData.push(toolResponse);
                    }
                    break;
                }
                case "get_customer_order": {
                    toolMessage = await getOrderTool.invoke(toolCall);
                    const toolResponse =
                        toolMessage.artifact as ToolCallResponse<OrderToolCallReturnType>;
                    if (toolResponse.kind === "success") {
                        validIdentifiers.order.add(
                            narrowedToolCall.args.orderId
                        );
                        validIdentifiers.invoice.add(
                            toolResponse.data.order.invoiceId
                        );
                        objectsAlreadyPresentCache.order.add(
                            narrowedToolCall.args.orderId
                        );
                    }
                    if (
                        toolResponse.kind === "success" ||
                        toolResponse.errorCode === "404_NOT_FOUND"
                    ) {
                        contextData.push(toolResponse);
                    }
                    break;
                }
                case "get_invoice": {
                    toolMessage = await getInvoiceTool.invoke(toolCall);
                    const toolResponse =
                        toolMessage.artifact as ToolCallResponse<InvoiceToolCallReturnType>;
                    if (toolResponse.kind === "success") {
                        validIdentifiers.invoice.add(
                            narrowedToolCall.args.invoiceId
                        );
                        objectsAlreadyPresentCache.invoice.add(
                            narrowedToolCall.args.invoiceId
                        );
                    }
                    if (
                        toolResponse.kind === "success" ||
                        toolResponse.errorCode === "404_NOT_FOUND"
                    ) {
                        contextData.push(toolResponse);
                    }
                    break;
                }
                case "get_invoice_line_items": {
                    toolMessage =
                        await getInvoiceLineItemsTool.invoke(toolCall);
                    const toolResponse =
                        toolMessage.artifact as ToolCallResponse<InvoiceLineItemToolCallReturnType>;
                    if (toolResponse.kind === "success") {
                        validIdentifiers.invoice.add(
                            narrowedToolCall.args.invoiceId
                        );
                    }
                    if (
                        toolResponse.kind === "success" ||
                        toolResponse.errorCode === "404_NOT_FOUND"
                    ) {
                        contextData.push(toolResponse);
                    }
                    break;
                }
                case "get_product": {
                    toolMessage = await getProductTool.invoke(toolCall);
                    const toolResponse =
                        toolMessage.artifact as ToolCallResponse<ProductToolCallReturnType>;
                    if (toolResponse.kind === "success") {
                        validIdentifiers.product.add(
                            narrowedToolCall.args.productId
                        );
                        objectsAlreadyPresentCache.product.add(
                            narrowedToolCall.args.productId
                        );
                    }
                    if (
                        toolResponse.kind === "success" ||
                        toolResponse.errorCode === "404_NOT_FOUND"
                    ) {
                        contextData.push(toolResponse);
                    }
                    break;
                }
                default:
                    console.warn(
                        `Invalid Tool Call: ${toolCall.name}. ValidNames: ${validToolNames.toString()}`
                    );
                    toolMessage = new ToolMessage({
                        tool_call_id: toolCallId,
                        content: `INVALID tool name: ${toolCall.name}. Please provide a valid name from this list: ${validToolNames.toString()}`,
                    });
                    break;
            }
            console.log(
                `ToolMessage [${toolCallId}]: ${toolMessage.content as string}`
            );

            console.log(
                `ValidIdentifiers after ToolCall: ${serializeValidIdentifiers(validIdentifiers)}`
            );
            console.log(
                `Objects already obtained after ToolCall: ${serializeValidIdentifiers(objectsAlreadyPresentCache)}`
            );
            messageList.push(toolMessage);
        }

        messageList.splice(validIdentifiersSystemMessageIndex, 1);
        messageList.splice(objectCacheSystemMessageIndex - 1, 1);

        validIdentifierSystemMessage = createValidIdentifiersSystemMessage(
            validIdentifiers,
            validIdentifiersSystemMessageId
        );
        objectCacheSystemMessage = createObjectCacheSystemMessage(
            objectsAlreadyPresentCache,
            objectCacheSystemMessageId
        );
        messageList.push(validIdentifierSystemMessage);
        messageList.push(objectCacheSystemMessage);

        validIdentifiersSystemMessageIndex = messageList.length - 2;
        objectCacheSystemMessageIndex = messageList.length - 1;

        iteration += 1;
    } while (iteration < MAX_ITERATIONS);

    if (iteration >= MAX_ITERATIONS) {
        console.warn(
            `Exceeded MAX_ITERATIONS: ${MAX_ITERATIONS.toString()}. Forcibly stopped loop.`
        );
    }

    const summaryOutputSchema = zod.object({
        summary: zod
            .string()
            .describe(
                "Succinct summary (maximum 1-2 sentences) of the Contextual Data, and how it connects to the Customer Intake Content."
            ),
    });

    const contentDataPull = JSON.stringify(contextData);

    const chatWithStructuredOutput = chat.withStructuredOutput(
        summaryOutputSchema,
        {
            method: "functionCalling",
        }
    );

    console.log("Summarizing data pulled...");

    const structuredResponse = await chatWithStructuredOutput.invoke([
        new SystemMessage(
            "You are a responsible summarization agent. Pattern recognition is your job, and data is your ground truth. When you summarize, you DO NOT fabricate, speculate, or presume details. You highly respect the customer, and can help by sticking to the raw data, and trying to make data-driven connections to the customer's reports."
        ),
        new HumanMessage(
            "Please summarize how the collected data shown is associated with the intake request. Use no greater than 2 succinct sentences. Only Use information that has NOT had reports of potential hallucination."
        ),
        new HumanMessage(`Customer Intake Content: ${intake.intakeContent}`),
        new HumanMessage(`Contextual Data: ${contentDataPull}`),
    ]);

    console.log("Classifying owning team...");

    const response = await classifer.invoke([
        new HumanMessage(intake.intakeContent),
        new HumanMessage(contentDataPull),
        new HumanMessage(structuredResponse.summary),
    ]);

    const finalTeamOwner = extractTeamOwnerFromClassification(response);

    const finalAnalysis: AgenticIntakeAnalysis = {
        intakeId: intakeIdInput,
        customerId: intake.customerId,
        summary: structuredResponse.summary,
        rawData: contextData,
    };

    const updatedIntake = mockDb.updateIntake(
        intake.intakeId,
        finalTeamOwner,
        JSON.stringify(finalAnalysis)
    );

    console.log(updatedIntake);
}

function extractTeamOwnerFromClassification(
    response: ClassificationResponse
): TeamOwner {
    const teamChoice: ChoiceAnswer | undefined = response.choices["team"];
    if (teamChoice === undefined) {
        throw new Error("response missing choice");
    }

    const teamChoiceStr: string = teamChoice.choice;

    if (teamChoice.probabilities[teamChoiceStr] === undefined) {
        throw new Error("probabilities missing teamChoice");
    }

    switch (teamChoiceStr) {
        case "INFRA":
            return "INFRA";
        case "BILLING":
            return "BILLING";
        default:
            return "PRODUCT";
    }
}
