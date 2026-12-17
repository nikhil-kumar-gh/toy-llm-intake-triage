import {
    type AIMessage,
    HumanMessage,
    SystemMessage,
    type BaseMessageLike,
    type ToolMessage,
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
            "You are a helpful agent whos aim is to identify critical pieces of text AS-IS with utmost reliability. NO reasoning, NO hallucinating, NO creativity."
        )
    );
    messageList.push(
        new HumanMessage(
            "Please identify any possible OrderId, ProductId, or InvoiceId identifiers in the prompt. Such identifiers are UUIDs (example: 8bce1bf9-e387-46cb-bbab-2b735284f708)."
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

    const getOrderTool = makeGetOrderTool(
        intake.customerId,
        mockDb,
        validIdentifiers
    );
    const getOrdersTool = makeGetOrdersTool(intake.customerId, mockDb);
    const getProductTool = makeGetProductTool(mockDb, validIdentifiers);
    const getInvoiceTool = makeGetInvoiceTool(mockDb, validIdentifiers);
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

    const messageList = new Array<BaseMessageLike>();

    const validIdentifiersSystemMessageId = uuid4();
    let validIdentifierSystemMessage = createValidIdentifiersSystemMessage(
        validIdentifiers,
        validIdentifiersSystemMessageId
    );

    messageList.push(
        new SystemMessage(
            "You are a helpful support agent meant to help a team address the supplied intake for the customer. DO NOT attempt to root cause the issue or speculate ideas. DO NOT make up information or attempt to provide system/business level context."
        ),
        new HumanMessage(
            "Please identify RELEVANT DATA from surrounding systems that may help with troubleshooting the customer intake request."
        ),
        new HumanMessage(`Customer Intake Content: ${JSON.stringify(intake)}`),
        validIdentifierSystemMessage
    );

    let validIdentifiersSystemMessageIndex = messageList.length - 1;

    const contextData: string[] = [];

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
                        toolResponse.data.orderList
                            .map((order): [string, string] => [
                                order.orderId,
                                order.invoiceId,
                            ])
                            .forEach(([orderId, invoiceId]) => {
                                validIdentifiers.order.add(orderId);
                                validIdentifiers.invoice.add(invoiceId);
                            });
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
                    }
                    break;
                }
            }
            console.log(
                `ToolMessage [${toolCallId}]: ${toolMessage.content as string}`
            );

            console.log(
                `ValidIdentifiers after ToolCall: ${serializeValidIdentifiers(validIdentifiers)}`
            );
            messageList.push(toolMessage);
            contextData.push(toolMessage.content as string);
        }

        messageList.splice(validIdentifiersSystemMessageIndex, 1);
        validIdentifierSystemMessage = createValidIdentifiersSystemMessage(
            validIdentifiers,
            validIdentifiersSystemMessageId
        );
        messageList.push(validIdentifierSystemMessage);
        validIdentifiersSystemMessageIndex = messageList.length - 1;

        iteration += 1;
    } while (true);

    const KeyFields = zod.object({
        orderIdList: zod
            .array(zod.string())
            .optional()
            .describe("List of any orderIds relevant to the customer intake."),
        invoiceIdList: zod
            .array(zod.string())
            .optional()
            .describe(
                "List of any invoiceIds relevant to the orders that are relevant to the intake."
            ),
        invoiceLineItemIdList: zod
            .array(zod.string())
            .optional()
            .describe(
                "List of any invoiceLineItemIds associated with invoices that are relevant to the intake."
            ),
    });
    const InitialResearchOutput = zod.object({
        summary: zod
            .string()
            .describe(
                "Brief summary of the internal data obtained (present in the 'data' field)."
            ),
        observations: zod
            .string()
            .describe(
                "Any notable patterns or observations made on the data with respect to the intake content."
            ),
        keyFields: KeyFields,
    });

    const contentDataPull = JSON.stringify(contextData, null, 2);

    const chatWithStructuredOutput = chat.withStructuredOutput(
        InitialResearchOutput,
        {
            method: "functionCalling",
        }
    );

    console.log("Summarizing data pulled...");

    const structuredResponse = await chatWithStructuredOutput.invoke([
        new SystemMessage(
            "You are extracting structured fields from the provided data. " +
                "For 'summary': write 1-2 sentences summarizing what the data shows. " +
                "For 'keyFields': extract only IDs that explicitly appear in the data. If an ID is not present, omit that field."
        ),
        new HumanMessage(intake.intakeContent),
        new HumanMessage(contentDataPull),
    ]);

    console.log("Classifying owning team...");

    const response = await classifer.invoke([
        new HumanMessage(intake.intakeContent),
        new HumanMessage(structuredResponse.summary),
        new HumanMessage(structuredResponse.observations),
    ]);

    const finalTeamOwner = extractTeamOwnerFromClassification(response);

    const finalAnalysis: AgenticIntakeAnalysis = {
        intakeId: intakeIdInput,
        customerId: intake.customerId,
        summary: structuredResponse.summary,
        observations: structuredResponse.observations,
        keyFields: {
            orderIdList: structuredResponse.keyFields.orderIdList ?? [],
            invoiceIdList: structuredResponse.keyFields.invoiceIdList ?? [],
            invoiceLineItemIdList:
                structuredResponse.keyFields.invoiceLineItemIdList ?? [],
        },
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
