import {
    type AIMessage,
    HumanMessage,
    SystemMessage,
    type BaseMessageLike,
    type ToolMessage,
} from "@langchain/core/messages";
import * as readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { createClients } from "./llmClient.js";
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
} from "./tools.js";
import type { ChoiceAnswer, ClassificationResponse } from "@langchain/typesafe";

function printObj(obj: Record<string, unknown>): string {
    return JSON.stringify(obj);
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

    const getOrderTool = makeGetOrderTool(intake.customerId, mockDb);
    const getOrdersTool = makeGetOrdersTool(intake.customerId, mockDb);
    const getProductTool = makeGetProductTool(mockDb);
    const getInvoiceTool = makeGetInvoiceTool(mockDb);
    const getInvoiceLineItemsTool = makeGetInvoiceLineItemsTool(mockDb);
    const toolList = [
        getOrderTool,
        getOrdersTool,
        getProductTool,
        getInvoiceTool,
        getInvoiceLineItemsTool,
    ] as const;
    const [chat, chatWithTools, classifer] = createClients([...toolList]);

    type MyToolCall = ToolCallsFromTools<typeof toolList>;

    const messageList = new Array<BaseMessageLike>();
    messageList.push(
        new SystemMessage(
            "You are a helpful support agent mean to recommend and summarize relevant context from surrounding systems to help identify relevant patterns. DO NOT give recommendations on any specific teams that might be suited to troubleshoot; purely recommend data sources and summarize findings from said data sources accurately."
        )
    );
    messageList.push(
        new HumanMessage(
            "Core Instruction: Please check if there is any relevant data from surrounding systems that may help with troubleshooting the customer intake request. Then include all contextual data in the existing format."
        ),
        new HumanMessage(`Customer Intake Content: ${JSON.stringify(intake)}`)
    );

    const contextData: string[] = [];

    let iteration = 0;

    let chatResponse: AIMessage;
    do {
        console.log(
            `Starting tool call loop iteration [${iteration.toString()}]...`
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

            let toolCallResponse: ToolMessage;
            switch (narrowedToolCall.name) {
                case "get_customer_orders": {
                    toolCallResponse = await getOrdersTool.invoke(toolCall);
                    break;
                }
                case "get_customer_order": {
                    toolCallResponse = await getOrderTool.invoke(toolCall);
                    break;
                }
                case "get_invoice": {
                    toolCallResponse = await getInvoiceTool.invoke(toolCall);
                    break;
                }
                case "get_invoice_line_items": {
                    toolCallResponse =
                        await getInvoiceLineItemsTool.invoke(toolCall);
                    break;
                }
                case "get_product": {
                    toolCallResponse = await getProductTool.invoke(toolCall);
                    break;
                }
            }
            console.log(
                `ToolCallResponse [${toolCallId}]: ${toolCallResponse.content as string}`
            );
            messageList.push(toolCallResponse);
            contextData.push(toolCallResponse.content as string);
        }

        iteration += 1;
    } while (true);

    const KeyFields = zod.object({
        customerId: zod
            .string()
            .optional()
            .describe(
                "Unique identifier associated with the customer for an intake."
            ),
        intakeId: zod
            .string()
            .optional()
            .describe(
                "Unique identifier associated with the customer intake we are processing."
            ),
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

    const updatedIntake = mockDb.updateIntake(
        intake.intakeId,
        finalTeamOwner,
        JSON.stringify(structuredResponse)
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
