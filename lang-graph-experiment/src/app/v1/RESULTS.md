# Unable to View Billing Details

## Raw Output

```bash
root@ee2e66192d30:/workspace/lang-graph-experiment# pnpm run dev v1
$ node dist/app/index.js v1
Intakes
IntakeId: 6622bdf1-f677-4732-93a7-9f41b01de07e, IntakeContent: I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.
IntakeId: 791eaa5b-1e2b-423a-b75c-7bab5e8e0a32, IntakeContent: I have placed an order but I think I was billed twice for something which I intended to place place only once. I need help resolving this.
IntakeId: 5e680805-f4cf-4824-a730-26af2d07e238, IntakeContent: I have questions about setting up an account in order to place orders. I need some help.
IntakeId: 4dcd2e1b-d547-4564-8101-c92b6be03c97, IntakeContent: I am getting an error when it comes time to place an order. The screen is going completely blank. Please advise.
IntakeId: 90514dc1-7992-42d9-b1f0-bf8430a286f2, IntakeContent: My order 0040623e-5dcb-4480-860a-a548d9cbe1b6 for a watch says it's been delivered. But I don't see anything at my doorstep. Please help! I'd like a refund if the delivery wasn't made. That watch was expensive!
IntakeId: c6c3001a-eb6d-4ee9-badc-8c4242421a38, IntakeContent: My most recent order has a defective display and a mouse that doeesn't see to always work. I'd like a refund.

Please pass in the intakeId to process: 6622bdf1-f677-4732-93a7-9f41b01de07e
Starting tool call loop iteration [0]...

{
  input_tokens: 866,
  output_tokens: 30,
  total_tokens: 896,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
[TCID: a5a7a2d3-00eb-4014-a8aa-44e90725c387] Calling tool: get_customer_orders with args: [{"customerId":"customer123"}].
file:///workspace/lang-graph-experiment/node_modules/.pnpm/@langchain+core@1.3.0/node_modules/@langchain/core/dist/tools/index.js:113
                        throw new ToolInputParsingException(message, JSON.stringify(arg));
                              ^

ToolInputParsingException [Error]: Received tool input did not match expected schema

✖ Invalid input: expected never, received string
  → at customerId
    at DynamicStructuredTool.call (file:///workspace/lang-graph-experiment/node_modules/.pnpm/@langchain+core@1.3.0/node_modules/@langchain/core/dist/tools/index.js:113:10)
    at process.processTicksAndRejections (node:internal/process/task_queues:104:5)
    at async main (file:///workspace/lang-graph-experiment/dist/app/v1/index.js:72:40)
    at async file:///workspace/lang-graph-experiment/dist/app/index.js:15:9 {
  output: '{"customerId":"customer123"}'
}

Node.js v26.12.1
[ELIFECYCLE] Command failed with exit code 1.
```

## Outcomes and Analysis

### Tool Call Inputs Violating Schema

Our tool call to `get_customer_orders` expected no arguments, but an argument was in-fact passed into it.

## Improvements from v1 to v2

### Tool Call Inputs Violating Schema

Some ideas:

1. **Improve Tool Description**: Currently tool descriptions are very basic. By adding more information about the inputs and outputs, this could increase the odds at which the schema will be obeyed.
2. **Ignore Extra Inputs**: We could in theory ignore extra data. However, this has some implications:
    - If extra data WILL NOT be used in the operation, then it's OK (we are in this category).
    - If extra data CAN be used in the operation (ex. write a blob to a database), then we have a problem, and need strict schema + error handling.

[According to zod 4 docs](https://zod.dev/api?id=objects#objects)

> By default, unrecognized keys are stripped from the parsed result

For ignoring extra inputs, I'd have to make this change:

```typescript
export function makeGetOrdersTool(
    customerId: string,
    db: MockDb
): DynamicStructuredTool<
    zod.ZodRecord<zod.ZodString, zod.ZodNever>,
    Record<string, never>,
    Record<string, never>,
    string,
    unknown,
    "get_customer_orders"
> {
    return tool(
        () => {
            return JSON.stringify(db.getCustomerOrders(customerId));
        },
        {
            name: "get_customer_orders",
            description: "For a given customer, get all orders.",
            schema: zod.record(zod.string(), zod.never()),
        }
    );
}
```

```typescript
export function makeGetOrdersTool(
    customerId: string,
    db: MockDb
): DynamicStructuredTool<
    zod.ZodObject,
    Record<string, never>,
    Record<string, never>,
    string,
    unknown,
    "get_customer_orders"
> {
    return tool(
        () => {
            return JSON.stringify(db.getCustomerOrders(customerId));
        },
        {
            name: "get_customer_orders",
            description: `Description: Get all orders for a customer. Input: NONE. Output: Orders[]. ${ORDER_SCHEMA_DESC}`,
            schema: zod.object({}),
        }
    );
}
```
