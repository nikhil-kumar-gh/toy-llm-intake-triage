# Unable to View Billing Details

## Raw Output

```bash
root@ee2e66192d30:/workspace/lang-graph-experiment# pnpm run dev v0
$ node dist/app/index.js v0
Intakes
IntakeId: 37b3dd91-fb3a-418a-a754-2c2f851e778c, IntakeContent: I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.
IntakeId: 19f8c746-1ac0-443b-8573-d78f3f26e149, IntakeContent: I have placed an order but I think I was billed twice for something which I intended to place place only once. I need help resolving this.
IntakeId: 3f9d5a0f-e4e8-46f3-86e9-1ce27529fec3, IntakeContent: I have questions about setting up an account in order to place orders. I need some help.
IntakeId: ac65aff6-9660-4941-b960-6abd99e74d48, IntakeContent: I am getting an error when it comes time to place an order. The screen is going completely blank. Please advise.
IntakeId: 6ddb73ff-245c-4193-8f3f-8c260b92400c, IntakeContent: My order 17a5148b-f15e-4453-aeef-2207222ac4ab for a watch says it's been delivered. But I don't see anything at my doorstep. Please help! I'd like a refund if the delivery wasn't made. That watch was expensive!
IntakeId: 5ce94dfb-5693-40c9-8010-ece6f3aedd7f, IntakeContent: My most recent order has a defective display and a mouse that doeesn't see to always work. I'd like a refund.

Please pass in the intakeId to process: 37b3dd91-fb3a-418a-a754-2c2f851e778c
Starting tool call loop iteration...
>
{
  input_tokens: 866,
  output_tokens: 15,
  total_tokens: 881,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
Calling tool: get_customer_orders with args: [{}].
Starting tool call loop iteration...

{
  input_tokens: 980,
  output_tokens: 56,
  total_tokens: 1036,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
Calling tool: get_product with args: [{"productId":"434ae9ff-78cd-4796-b3f8-1c0ad3d1c32e"}].
Starting tool call loop iteration...

{
  input_tokens: 1048,
  output_tokens: 60,
  total_tokens: 1108,
  input_token_details: {},
  output_token_details: {}
}
Calling 2 tools...
Calling tool: get_invoice with args: [{"invoiceId":"invoice-tbd"}].
Calling tool: get_invoice_line_items with args: [{"invoiceId":"invoice-tbd"}].
Starting tool call loop iteration...
```

````md
**Customer Intake Context:**

```json
{
    "intakeContent": "I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.",
    "customerId": "customer123",
    "intakeId": "37b3dd91-fb3a-418a-a754-2c2f851e778c"
}
```

**Contextual Data from Surrounding Systems:**

1. **Customer Orders**:
    - There is one order placed by `customer123`:
        - **Order ID**: `434ae9ff-78cd-4796-b3f8-1c0ad3d1c32e`
        - **Order Date**: `2025-01-02T00:00:00.000Z`
        - **Status**: `DELIVERED`
        - **Invoice ID**: `invoice-tbd`

2. **Product Details**:
    - The product associated with the order has not returned any details in the response.

3. **Invoice Information**:
    - The invoice associated with the order (`invoice-tbd`) could not be retrieved, resulting in no tax or other details being available.

4. **Invoice Line Items**:
    - No line items were found for invoice `invoice-tbd`, which could indicate an issue with the invoice setup or delivery status.
      {
      input_tokens: 1126,
      output_tokens: 349,
      total_tokens: 1475,
      input_token_details: {},
      output_token_details: {}
      }
      No more tools...
      Summarizing data pulled...
      Classifying owning team...
      {
      intakeContent: `I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.{"summary":"The provided data shows an order status as DELIVERED with a customer ID and invoice ID, but the invoice ID is marked as \\"tbd\\", suggesting billing details may not be finalized or linked to a specific invoice. The user's issue of inability to pay installments might stem from this missing invoice record preventing payment options from appearing in the portal.","observations":"The data indicates that while the order is delivered, the invoice ID is set to 'tbd', meaning it's not yet assigned or processed. This likely explains why billing details and installment payment options are unavailable on the portal.","keyFields":{"customerId":"customer123","intakeId":"434ae9ff-78cd-4796-b3f8-1c0ad3d1c32e","orderIdList":["434ae9ff-78cd-4796-b3f8-1c0ad3d1c32e"],"invoiceIdList":["invoice-tbd"]}}`,
      customerId: 'customer123',
      intakeId: '37b3dd91-fb3a-418a-a754-2c2f851e778c',
      intakeOwner: 'BILLING'
      }
````

## Outcome and Analysis

Work Done:

- 4 Loop Iterations (4 qwen calls) with 4 tool calls total.
- 1 summarization (1 qwen call).
- 1 classification (1 classifier call).

The intake was correctly identified as a BILLING related issue.
The "tbd" invoiceID was spotted as an anomaly.
The core details were identified within expectations.

However, there are some problems.

### Explanations with No Basis

> suggesting billing details may not be finalized or linked to a specific invoice. The user's issue of inability to pay installments might stem from this missing invoice record preventing payment options from appearing in the portal...invoice ID is set to 'tbd', meaning it's not yet assigned or processed. This likely explains why billing details and installment payment options are unavailable on the portal

The LLM gives a plausible sounding explanation without any true system knowledge; this should be avoided, as this can create confusion in a real production application.

### Incorrect Data Passed to Tools

The intakeId returned in the response is `434ae9ff-78cd-4796-b3f8-1c0ad3d1c32e`, even though we specified clearly `37b3dd91-fb3a-418a-a754-2c2f851e778c`. `434ae9ff-78cd-4796-b3f8-1c0ad3d1c32e` is clearly the orderId. An analysis:

1. In the code, we don't even pass in something that contains intakeId.

```typescript
const structuredResponse = await chatWithStructuredOutput.invoke([
    new SystemMessage(
        "You are extracting structured fields from the provided data. " +
            "For 'summary': write 1-2 sentences summarizing what the data shows. " +
            "For 'keyFields': extract only IDs that explicitly appear in the data. If an ID is not present, omit that field."
    ),
    new HumanMessage(intake.intakeContent),
    new HumanMessage(contentDataPull),
]);
```

2. The LLM incorrectly uses orderId in-place of intakeId.
3. We can already deterministically populate intakeId; we do not need the LLM to fill this in.

### Extra Output Token Volume

I also noticed that the volume of output from the first prompt was quite high for what our application needs.

Note our original prompt:

```typescript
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
```

The stages of our application are as follows:

1. Gather relevant data
2. Create short summary of relevant data
3. Identifier appropriate team to handle intake based on relevant data, summary, and intake content
4. Append owning team + short summary + relevant data to intake

The content displayed from the first prompt is quite verbose, and in markdown format:

```md
**Customer Intake Context:**
...
...
**Contextual Data from Surrounding Systems:**
...
...
```

We do not actually need this verbose markdown data. All we need to identify is which of the pieces of data are relevant.

### Tool Calling Inefficiencies

There were some tool calling inefficiencies as well.

```bash
Calling 2 tools...
Calling tool: get_invoice with args: [{"invoiceId":"invoice-tbd"}].
Calling tool: get_invoice_line_items with args: [{"invoiceId":"invoice-tbd"}].
```

Here, "invoiceId-tbd" doesn't actually exist. So we shouldn't attempt to call the tool once more.

## Improvements from v0 to v1

### Explanations with No Basis

We can tailor the prompt such that we specifically want to identify relevant data from surrounding systems that would help a team address the intake for the customer.

```typescript
messageList.push(
    new SystemMessage(
        "You are a helpful support agent meant to help a team address the supplied intake for the customer. DO NOT attempt to root cause the issue or speculate ideas. DO NOT make up information or attempt to provide system/business level context."
    )
);
messageList.push(
    new HumanMessage(
        "Please identify RELEVANT DATA from surrounding systems that may help with troubleshooting the customer intake request."
    ),
    new HumanMessage(`Customer Intake Content: ${JSON.stringify(intake)}`)
);
```

### Incorrect Data Passed to Tools

We should remove both intakeId and customerId from the structured output, as these are known fields.

```typescript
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
```

We can then create a new type strictly for the output of the agent, and do a conversion.

```typescript
export interface AgenticIntakeAnalysis {
    intakeId: string;
    customerId: string;
    summary: string;
    observations: string;
    keyFields: {
        orderIdList: string[];
        invoiceIdList: string[];
        invoiceLineItemIdList: string[];
    };
}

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
```
