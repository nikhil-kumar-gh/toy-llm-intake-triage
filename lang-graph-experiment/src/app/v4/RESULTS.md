# Unable to View Billing Details

## Raw Output

```bash
root@ee2e66192d30:/workspace/lang-graph-experiment# pnpm run dev v4
$ node dist/app/index.js v4
Intakes
IntakeId: 0461db63-7012-4f30-9ad6-2cae701e40ad, IntakeContent: I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.
IntakeId: d0f6235b-412b-4cd6-80ff-287f172e7625, IntakeContent: I have placed an order but I think I was billed twice for something which I intended to place place only once. I need help resolving this.
IntakeId: 2ea80bd1-5104-484d-abc4-c80793db81ee, IntakeContent: I have questions about setting up an account in order to place orders. I need some help.
IntakeId: c30e17f6-7bb6-4ee1-a129-180c29c062db, IntakeContent: I am getting an error when it comes time to place an order. The screen is going completely blank. Please advise.
IntakeId: 4d87281e-ed51-4ccb-8a51-48e72ba31577, IntakeContent: My order 3c7370af-f1d1-43e1-b66d-b4b3a2265438 for a watch says it's been delivered. But I don't see anything at my doorstep. Please help! I'd like a refund if the delivery wasn't made. That watch was expensive!
IntakeId: b78d549f-5a5d-40ed-98fd-eaecdf10651f, IntakeContent: My most recent order has a defective display and a mouse that doeesn't see to always work. I'd like a refund.

Please pass in the intakeId to process: 0461db63-7012-4f30-9ad6-2cae701e40ad
> Starting tool call loop iteration [0]...
ValidIdentifiersSystemMessageIndex: 3, ValidIdentifiersSystemMessageId: 08564b2a-6b9c-4fda-9d44-dd63f5bb77d4
ValidIdentifiers: {"order":[],"invoice":[],"product":[]}
To troubleshoot the customer's issue regarding their inability to view order billing details and pay installments, I need to retrieve information about their specific order and associated invoices. Based on the intake data, I will start by looking up the customer's order details to identify any relevant invoice IDs and product information that might be causing this problem.
{
  input_tokens: 1132,
  output_tokens: 137,
  total_tokens: 1269,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
[TCID: 254a46e3-ac99-41a7-b574-606a9e5daccc] Calling tool: get_customer_order with args: [{"kind":"GetOrder","orderId":"0461db63-7012-4f30-9ad6-2cae701e40ad"}].
ToolMessage [254a46e3-ac99-41a7-b574-606a9e5daccc]: {"kind":"error","errorCode":"400_HALLUCINATED_INPUT","errorMessage":"Input is likely hallucinated. [orderId: 0461db63-7012-4f30-9ad6-2cae701e40ad]"}
ValidIdentifiers after ToolCall: {"order":[],"invoice":[],"product":[]}
Starting tool call loop iteration [1]...
ValidIdentifiersSystemMessageIndex: 5, ValidIdentifiersSystemMessageId: 08564b2a-6b9c-4fda-9d44-dd63f5bb77d4
ValidIdentifiers: {"order":[],"invoice":[],"product":[]}

{
  input_tokens: 1344,
  output_tokens: 29,
  total_tokens: 1373,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
[TCID: 1ada2d23-d731-41b0-9028-365f2f0a002d] Calling tool: get_customer_orders with args: [{"kind":"GetOrderList"}].
ToolMessage [1ada2d23-d731-41b0-9028-365f2f0a002d]: {"kind":"success","data":{"kind":"ORDER_LIST_TOOL_CALL_RETURN","orderList":[{"orderDate":"2025-01-02T00:00:00.000Z","orderStatus":"DELIVERED","customerId":"customer123","invoiceId":"invoice-tbd","orderId":"8096778f-5aa9-4f2c-b497-597c04625d5d"}]}}
ValidIdentifiers after ToolCall: {"order":["8096778f-5aa9-4f2c-b497-597c04625d5d"],"invoice":["invoice-tbd"],"product":[]}
Starting tool call loop iteration [2]...
ValidIdentifiersSystemMessageIndex: 7, ValidIdentifiersSystemMessageId: 08564b2a-6b9c-4fda-9d44-dd63f5bb77d4
ValidIdentifiers: {"order":["8096778f-5aa9-4f2c-b497-597c04625d5d"],"invoice":["invoice-tbd"],"product":[]}

{
  input_tokens: 1529,
  output_tokens: 88,
  total_tokens: 1617,
  input_token_details: {},
  output_token_details: {}
}
Calling 2 tools...
[TCID: 1668dad8-b28c-4448-a760-b9da7c8e2e0f] Calling tool: get_invoice with args: [{"kind":"GetInvoice","invoiceId":"invoice-tbd"}].
ToolMessage [1668dad8-b28c-4448-a760-b9da7c8e2e0f]: {"kind":"error","errorCode":"404_NOT_FOUND","errorMessage":"Input does not correspond to a valid Invoice. [invoiceId: invoice-tbd]"}
ValidIdentifiers after ToolCall: {"order":["8096778f-5aa9-4f2c-b497-597c04625d5d"],"invoice":["invoice-tbd"],"product":[]}
[TCID: 1272de80-da95-4e5f-9ec4-5bdd5ce98d68] Calling tool: get_invoice_line_items with args: [{"kind":"GetInvoiceLineItems","invoiceId":"invoice-tbd"}].
ToolMessage [1272de80-da95-4e5f-9ec4-5bdd5ce98d68]: {"kind":"error","errorCode":"404_NOT_FOUND","errorMessage":"Input does not correspond to a valid Invoice. [invoiceId: invoice-tbd]"}
ValidIdentifiers after ToolCall: {"order":["8096778f-5aa9-4f2c-b497-597c04625d5d"],"invoice":["invoice-tbd"],"product":[]}
Starting tool call loop iteration [3]...
ValidIdentifiersSystemMessageIndex: 10, ValidIdentifiersSystemMessageId: 08564b2a-6b9c-4fda-9d44-dd63f5bb77d4
ValidIdentifiers: {"order":["8096778f-5aa9-4f2c-b497-597c04625d5d"],"invoice":["invoice-tbd"],"product":[]}
Based on the customer intake and system data retrieved, here are the relevant findings:

**Order Information:**
- The customer (customer123) has one order with ID: `8096778f-5aa9-4f2c-b497-597c04625d5d`
- Order date: 2025-01-02T00:00:00.000Z
- Order status: DELIVERED
- Associated invoice ID: `invoice-tbd`

**Issue Identified:**
The system is returning a "404_NOT_FOUND" error when attempting to retrieve the invoice details for `invoice-tbd`. This explains why the customer cannot view their billing details on the portal.

**Root Cause Indication:**
The invoice ID `invoice-tbd` appears to be a placeholder or incomplete identifier rather than a valid invoice ID in the system, which is preventing the customer from accessing their billing information and installment payment options.

This data suggests that either:
1. The invoice creation process failed to generate a proper invoice record
2. There's an issue with the billing integration for this order
3. The customer may need to contact support to have the invoice properly generated or linked to their order

The delivery status shows "DELIVERED" which means the product has been shipped but the billing/invoice system isn't properly tracking it.
{
  input_tokens: 1701,
  output_tokens: 303,
  total_tokens: 2004,
  input_token_details: {},
  output_token_details: {}
}
No more tools...
Summarizing data pulled...
Classifying owning team...
{
  intakeContent: `I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.{"intakeId":"0461db63-7012-4f30-9ad6-2cae701e40ad","customerId":"customer123","summary":"The data contains an order (8096778f-5aa9-4f2c-b497-597c04625d5d) dated January 2, 2025, marked as 'DELIVERED', but associated with a non-existent invoice (invoice-tbd).","observations":"The order exists but its linked invoice is invalid or missing, which explains why billing details and installment payments are unavailable.","keyFields":{"orderIdList":["8096778f-5aa9-4f2c-b497-597c04625d5d"],"invoiceIdList":[],"invoiceLineItemIdList":[]}}`,
  customerId: 'customer123',
  intakeId: '0461db63-7012-4f30-9ad6-2cae701e40ad',
  intakeOwner: 'BILLING'
}
```

## Outcomes and Analysis

The `400_HALLUCINATED_INPUT` code we send back into the prompt seems to have the desired effect. The LLM decides to use `0461db63-7012-4f30-9ad6-2cae701e40ad` as an orderId. However, the subsequent `GetOrders` tool call suggests some course correction.

`invoice-id`, while invalid, is data that is present in the database. So the distinction between true 404s and hallucinated input has been established.

However, some lingering issues.

### Incorrect Data Passed to Tools

As you can see, "0461db63-7012-4f30-9ad6-2cae701e40ad" is the intakeId, and it is erroneously being used as an orderId.

### Tool Calling Efficiency

1. `GetOrder(orderId)` is being called BEFORE `GetOrders()`, and when NO valid orderId is present in the ValidIdentifiers data structure. Ideally, we should ONLY be calling `GetOrder(orderId)` when we have a valid orderId. And we should be only calling `GetOrders()` when we may need a customer's orders to process the intake, AND we do not have a specific orderId on-hand.
2. `GetInvoice(invoiceId)` and `GetInvoiceLineItems(invoiceId)` are called at the same time. This is OK, as the model did not yet know that `invoice-tbd` did not exist. In the future, however, there is no point in calling one tool when the other has already given us `400_NOT_FOUND` or `400_HALLUCINATED_INPUT`. We should also specify when we need line items vs top level invoice details in the tool.

### Output Volume

The model is returning quite a few tokens that aren't beneficial for the final output. The final output is in essence a summarization of results anyhow.

Moreover, when tools are called, we don't really need any `AIMessage.content` to be passed into the `messageList` for future iterations of model calls; this consumes tokens in the context window with no real benefit.

## Improvements from v4 to v5

### Incorrect Data Passed to Tools

Add `intakeId` into the `validIdentifiers`. The idea is that the model knows the type of identifier, and is less prone to use it as input for a tool call that does NOT involve an intake.

### Tool Calling Efficiency

Add details in tool call descriptions specifying circumstances when and when NOT to call the tools. Namely:

1. GetOrder + GetOrders
2. GetInvoice + GetInvoiceLineItems

### Output Volume

**Omit Prose When Tool Calling**

If there are tool calls, AND there is content present in `AIMessage.content`, instead of propagating the `content` to the next LLM call's context, just replace it with a blank space. The idea is that - if this prose is not strictly needed - then you can free-up some context space in future turns.

**Prompt Adjustment and Structured Output**

Our starting prompt strictly asks us to identify relevant data.

```typescript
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
```

If we instead instruct on the first prompt:

1. System: You are a responsible researching/tool-calling agent. You DO NOT summarize, fabricate, speculate, or assume details about the surrounding system. You highly respect the customer, and can help by rooting your investigation style in raw data and logic.
2. Human: Please search for RELEVANT DATA from surrounding systems that can help with troubleshooting the customer intake. Use data from not only the intake, but tool call outputs to aid your investigations. Do so until you have determined that there is no further distinct information that can be gathered to meaningfully enhance the investigation. Keep output pose to an absolute minimum - report 'DONE' once you are done.
3. Customer Intake Content: <>

... and on the 2nd prompt:

1. System: You are a responsible summarization agent. Pattern recognition is your job, and data is your ground truth. When you summarize, you DO NOT fabricate, speculate, or presume details. You highly respect the customer, and can help by sticking to the raw data, and trying to make data-driven connections to the customer's reports.
2. Please summarize how the collected data shown is associated with the intake request. Use no greater than 2 succinct sentences. Only Use information that has NOT had reports of potential hallucination.
3. Customer Intake Content: <>
4. Contextual Data: <>

NOTE: without using `createAgent()`, you cannot obtain a Structured Output alongside `bindTools`: https://github.com/langchain-ai/langchainjs/issues/8403. Otherwise, we'd add structured output on the initial prompt itself. As a result, we must use a separate prompt with structured output.

```json
{
    "summary": zod.string()
}
```

Note: `tool_choice` is deprecated when using Ollama. If not for this, this would have been useful to omit the prose in the output and strictly rely on tool calls.

- https://reference.langchain.com/javascript/langchain-ollama/ChatOllamaCallOptions
- https://docs.langchain.com/oss/javascript/langchain/models#tool-calling
