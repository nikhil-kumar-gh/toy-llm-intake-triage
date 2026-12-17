# Unable to View Billing Details

## Raw Output

```bash
root@ee2e66192d30:/workspace/lang-graph-experiment# pnpm run dev v5
$ node dist/app/index.js v5
Intakes
IntakeId: 9e795385-3855-4716-a9e1-e4d719ea897d, IntakeContent: I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.
IntakeId: f1777976-7f36-4a65-b036-7dc8c6328477, IntakeContent: I have placed an order but I think I was billed twice for something which I intended to place place only once. I need help resolving this.
IntakeId: 2616b57d-cf8f-4304-a85a-af00fc8bd405, IntakeContent: I have questions about setting up an account in order to place orders. I need some help.
IntakeId: bb86c379-bf79-45e1-9e81-bc4607aa9f61, IntakeContent: I am getting an error when it comes time to place an order. The screen is going completely blank. Please advise.
IntakeId: 6030cd6d-870a-4367-99f7-292bf652cafa, IntakeContent: My order d1c80bae-df02-4869-a0ab-1a365f718902 for a watch says it's been delivered. But I don't see anything at my doorstep. Please help! I'd like a refund if the delivery wasn't made. That watch was expensive!
IntakeId: cb68c275-a49f-4006-9e9d-7ca1b66f6fb0, IntakeContent: My most recent order has a defective display and a mouse that doeesn't see to always work. I'd like a refund.

Please pass in the intakeId to process: 9e795385-3855-4716-a9e1-e4d719ea897d
Starting tool call loop iteration [0]...
ValidIdentifiersSystemMessageIndex: 1, ValidIdentifiersSystemMessageId: ab785e37-5e25-4027-963e-5937ebea52b4
ValidIdentifiers: {"order":[],"invoice":[],"product":[],"intake":["9e795385-3855-4716-a9e1-e4d719ea897d"],"customer":["customer123"]}

{
  input_tokens: 1360,
  output_tokens: 29,
  total_tokens: 1389,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
[TCID: 07433926-07ab-4985-b740-f021bcb8f729] Calling tool: get_customer_orders with args: [{"kind":"GetOrderList"}].
ToolMessage [07433926-07ab-4985-b740-f021bcb8f729]: {"kind":"success","data":{"kind":"ORDER_LIST_TOOL_CALL_RETURN","orderList":[{"orderDate":"2025-01-02T00:00:00.000Z","orderStatus":"DELIVERED","customerId":"customer123","invoiceId":"invoice-tbd","orderId":"ab829edb-fd47-4dd9-a49c-4b67b9b5ecfc"}]}}
ValidIdentifiers after ToolCall: {"order":["ab829edb-fd47-4dd9-a49c-4b67b9b5ecfc"],"invoice":["invoice-tbd"],"product":[],"intake":["9e795385-3855-4716-a9e1-e4d719ea897d"],"customer":["customer123"]}
Starting tool call loop iteration [1]...
ValidIdentifiersSystemMessageIndex: 5, ValidIdentifiersSystemMessageId: ab785e37-5e25-4027-963e-5937ebea52b4
ValidIdentifiers: {"order":["ab829edb-fd47-4dd9-a49c-4b67b9b5ecfc"],"invoice":["invoice-tbd"],"product":[],"intake":["9e795385-3855-4716-a9e1-e4d719ea897d"],"customer":["customer123"]}

{
  input_tokens: 1533,
  output_tokens: 67,
  total_tokens: 1600,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
[TCID: 644abfa6-efb8-4091-967a-c4560c0611a9] Calling tool: get_customer_order with args: [{"kind":"GetOrder","orderId":"ab829edb-fd47-4dd9-a49c-4b67b9b5ecfc"}].
ToolMessage [644abfa6-efb8-4091-967a-c4560c0611a9]: {"kind":"success","data":{"kind":"ORDER_TOOL_CALL_RETURN","order":{"orderDate":"2025-01-02T00:00:00.000Z","orderStatus":"DELIVERED","customerId":"customer123","invoiceId":"invoice-tbd","orderId":"ab829edb-fd47-4dd9-a49c-4b67b9b5ecfc"}}}
ValidIdentifiers after ToolCall: {"order":["ab829edb-fd47-4dd9-a49c-4b67b9b5ecfc"],"invoice":["invoice-tbd"],"product":[],"intake":["9e795385-3855-4716-a9e1-e4d719ea897d"],"customer":["customer123"]}
Starting tool call loop iteration [2]...
ValidIdentifiersSystemMessageIndex: 7, ValidIdentifiersSystemMessageId: ab785e37-5e25-4027-963e-5937ebea52b4
ValidIdentifiers: {"order":["ab829edb-fd47-4dd9-a49c-4b67b9b5ecfc"],"invoice":["invoice-tbd"],"product":[],"intake":["9e795385-3855-4716-a9e1-e4d719ea897d"],"customer":["customer123"]}

{
  input_tokens: 1710,
  output_tokens: 42,
  total_tokens: 1752,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
[TCID: c4979841-4787-4dbd-a2f2-edf0a25a2115] Calling tool: get_invoice with args: [{"kind":"GetInvoice","invoiceId":"invoice-tbd"}].
ToolMessage [c4979841-4787-4dbd-a2f2-edf0a25a2115]: {"kind":"error","errorCode":"404_NOT_FOUND","errorMessage":"Input does not correspond to a valid Invoice. [invoiceId: invoice-tbd]"}
ValidIdentifiers after ToolCall: {"order":["ab829edb-fd47-4dd9-a49c-4b67b9b5ecfc"],"invoice":["invoice-tbd"],"product":[],"intake":["9e795385-3855-4716-a9e1-e4d719ea897d"],"customer":["customer123"]}
Starting tool call loop iteration [3]...
ValidIdentifiersSystemMessageIndex: 9, ValidIdentifiersSystemMessageId: ab785e37-5e25-4027-963e-5937ebea52b4
ValidIdentifiers: {"order":["ab829edb-fd47-4dd9-a49c-4b67b9b5ecfc"],"invoice":["invoice-tbd"],"product":[],"intake":["9e795385-3855-4716-a9e1-e4d719ea897d"],"customer":["customer123"]}
DONE
{
  input_tokens: 1798,
  output_tokens: 2,
  total_tokens: 1800,
  input_token_details: {},
  output_token_details: {}
}
No more tools...
Summarizing data pulled...
Classifying owning team...
{
  intakeContent: `I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.{"intakeId":"9e795385-3855-4716-a9e1-e4d719ea897d","customerId":"customer123","summary":"The customer's request to view billing details and pay installments is directly linked to Order ID ab829edb-fd47-4dd9-a49c-4b67b9b5ecfc, which is marked as DELIVERED but associated with a non-existent invoice (invoice-tbd). This error explains why the billing details are not visible on the portal.","rawData":[{"kind":"success","data":{"kind":"ORDER_LIST_TOOL_CALL_RETURN","orderList":[{"orderDate":"2025-01-02T00:00:00.000Z","orderStatus":"DELIVERED","customerId":"customer123","invoiceId":"invoice-tbd","orderId":"ab829edb-fd47-4dd9-a49c-4b67b9b5ecfc"}]}},{"kind":"success","data":{"kind":"ORDER_TOOL_CALL_RETURN","order":{"orderDate":"2025-01-02T00:00:00.000Z","orderStatus":"DELIVERED","customerId":"customer123","invoiceId":"invoice-tbd","orderId":"ab829edb-fd47-4dd9-a49c-4b67b9b5ecfc"}}},{"kind":"error","errorCode":"404_NOT_FOUND","errorMessage":"Input does not correspond to a valid Invoice. [invoiceId: invoice-tbd]"}]}`,
  customerId: 'customer123',
  intakeId: '9e795385-3855-4716-a9e1-e4d719ea897d',
  intakeOwner: 'BILLING'
}
root@ee2e66192d30:/workspace/lang-graph-experiment#
```

Another instance:

```bash
Calling 1 tools...
[TCID: 23dc7f3f-5482-412e-85ac-4731ae4f7e8b] Calling tool: get_order with args: [{"kind":"GetOrder","orderId":"6e896d9b-d172-4830-9e51-0bf0c6996bf1"}].
file:///workspace/lang-graph-experiment/dist/app/v6/index.js:232
            console.log(`ToolMessage [${toolCallId}]: ${toolMessage.content}`);
                                                                    ^

TypeError: Cannot read properties of undefined (reading 'content')
    at main (file:///workspace/lang-graph-experiment/dist/app/v6/index.js:232:69)
    at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
    at async file:///workspace/lang-graph-experiment/dist/app/index.js:35:9

Node.js v26.12.1
[ELIFECYCLE] Command failed with exit code 1.
```

## Observations and Analysis

This summary is more succinct than in prior runs.
We have also eliminated the very long set of output tokens during the final model turn.

- v0: InputTokens = 866, Final Turn TotalTokens: 1108
    - OutputTokens: 15, 56, 60, 349
- v2: InputTokens = 983, Final Turn TotalTokens: 1658
    - OutputTokens: 91, 149, 312 (552)
- v3: InputTokens = 1086, Final Turn TotalTokens: 1935
    - OutputTokens: 69, 115, 151, 168 (503)
- v3: InputTokens = 1085, Final Turn TotalTokens: 1991
    - OutputTokens: 49, 29, 42, 42, 46, 390 (598)
- v4: InputTokens = 1132, Final Turn TotalTokens: 2004
    - OutputTokens: 137, 29, 88, 303 (872)
- v5: InputTokens = 1360, Final Turn TotalTokens: 1800
    - OutputTokens: 29, 67, 42, 2 (140)

Some aspects could be optimized, however. And a few guardrails could be added.

We also have one runtime error.

### Incorrect Tool Calling

The model tries to call `get_order`, when it wasn't even a tool to begin with (the tool is actually called `get_customer_orders`).

I see that we've only referenced this name in the `GetOrders` tool:

> description: `Description: Get all orders for a customer. Input: NONE. Output: Orders[]. ${ORDER_SCHEMA_DESC}. DO call this when you do not have a VALID orderId for get_order, and the intake refers to SOME sort of order information.`,

### Tool Call Efficiency

We call `GetOrders` and obtain raw orderIds, and then `GetOrder(orderId)`. This would be OK if `GetOrders` returned JUST orderIds. However, we already HAVE the order objects in memory after the `GetOrders` call, and do not need the `GetOrder(orderId)` call.

In other words, it would save tool calls and LLM invocations if we KNEW what data we already had (ie. a cache).

### Latency and Cost Control

We have a loop which has no bound. Putting a reasonable hard limit would be useful in keeping costs under control.

Moreover, we could put a hard limit on number of tokens returned in each output.

Both of these could be safely done to bound the latency and cost of the application for a few reasons:

- We have some data on how many iterations we typically need to fully conduct research, and we have a bound how just how many tool calls we truly need.
- We don't have token-heavy outputs in the loop. The outputs are mostly tool call outputs.

## Improvements from v5 to v6

### Latency and Cost Control

Set a boundary on both iterations of the loop as well as output token count (`numPredict`).

### Tool Call Efficiency

Introduce an "already-in-`ToolMessage`" identifier cache (similar to the `validIdentifiers` cache) which is used to both:

1. Inform the model what is already present in context + the application
2. Avoid the fake database IO and inform the model: `200_ALREADY_REQUESTED`, along with a descriptive message

### Incorrect Tool Calling

1. Change the description of the `GetOrders` tool to remove the incorrect name `get_order`.
2. Add a `default` block on the tool call `switch` which adds a `ToolMessage` informing the model that the tool name provided was invalid, as well as what valid tool names exist.
