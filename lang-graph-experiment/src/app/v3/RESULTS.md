# Unable to View Billing Details

## Raw Output

```bash
root@ee2e66192d30:/workspace/lang-graph-experiment# pnpm run dev v3
$ node dist/app/index.js v3
Intakes
IntakeId: e1963c0e-6f50-4050-9ef7-487b33993ea6, IntakeContent: I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.
IntakeId: 5bc0f89f-ae08-4893-af1e-e156e6cc7139, IntakeContent: I have placed an order but I think I was billed twice for something which I intended to place place only once. I need help resolving this.
IntakeId: b61e86f7-384e-4aa6-83ec-d45981ec24f3, IntakeContent: I have questions about setting up an account in order to place orders. I need some help.
IntakeId: a236d8f1-e0a5-4798-8301-0e858f357d9c, IntakeContent: I am getting an error when it comes time to place an order. The screen is going completely blank. Please advise.
IntakeId: 90362441-ee01-4c37-93b3-5e19c7ada48e, IntakeContent: My order 1fba2fb9-9220-48d6-a6ab-0aaea3ca41e3 for a watch says it's been delivered. But I don't see anything at my doorstep. Please help! I'd like a refund if the delivery wasn't made. That watch was expensive!
IntakeId: 79747e28-8c10-44b7-9896-6b759e3eba17, IntakeContent: My most recent order has a defective display and a mouse that doeesn't see to always work. I'd like a refund.

Please pass in the intakeId to process: e1963c0e-6f50-4050-9ef7-487b33993ea6
Starting tool call loop iteration [0]...
I will retrieve the customer's orders and then drill down into a recent order to check its status, invoice details, and line items. I'll also fetch product and invoice tax information if necessary.
{
  input_tokens: 1086,
  output_tokens: 69,
  total_tokens: 1155,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
[TCID: 248e2e29-f4bf-436d-8215-b72ae97da368] Calling tool: get_customer_orders with args: [{"kind":"GetOrderList"}].
ToolMessage [248e2e29-f4bf-436d-8215-b72ae97da368]: {"kind":"success","data":{"kind":"ORDER_LIST_TOOL_CALL_RETURN","orderList":[{"orderDate":"2025-01-02T00:00:00.000Z","orderStatus":"DELIVERED","customerId":"customer123","invoiceId":"invoice-tbd","orderId":"f0522271-eeb6-4660-86df-5a3177e28491"}]}}
Starting tool call loop iteration [1]...

{
  input_tokens: 1274,
  output_tokens: 115,
  total_tokens: 1389,
  input_token_details: {},
  output_token_details: {}
}
Calling 2 tools...
[TCID: 7af33e6e-e485-4cc5-99d9-00402b89264b] Calling tool: get_customer_order with args: [{"kind":"GetOrder","orderId":"f0522271-eeb6-4660-86df-5a3177e28491"}].
ToolMessage [7af33e6e-e485-4cc5-99d9-00402b89264b]: {"kind":"success","data":{"kind":"ORDER_TOOL_CALL_RETURN","order":{"orderDate":"2025-01-02T00:00:00.000Z","orderStatus":"DELIVERED","customerId":"customer123","invoiceId":"invoice-tbd","orderId":"f0522271-eeb6-4660-86df-5a3177e28491"}}}
[TCID: 7749e659-2a98-4174-ba55-c04bb4577722] Calling tool: get_invoice with args: [{"kind":"GetInvoice","invoiceId":"invoice-tbd"}].
ToolCall [7749e659-2a98-4174-ba55-c04bb4577722] input [invoice-tbd] may have been hallucinated / incorrect.
ToolMessage [7749e659-2a98-4174-ba55-c04bb4577722]: {"kind":"error","errorCode":"404_NOT_FOUND","errorMessage":"Input may have been hallucinated. [invoiceId: invoice-tbd]"}
Starting tool call loop iteration [2]...
The invoice "invoice-tbd" could not be found, which indicates a mismatch between the order status and the customer's expectation. The order was marked as DELIVERED but lacks a corresponding valid invoice in the system. To further troubleshoot this, I'll check the invoice line items for the order ID to verify if there are any related records or missing components.
{
  input_tokens: 1541,
  output_tokens: 151,
  total_tokens: 1692,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
[TCID: 211737dc-ed73-475c-aa22-f3e58b6fbc5e] Calling tool: get_invoice_line_items with args: [{"kind":"GetInvoiceLineItems","invoiceId":"f0522271-eeb6-4660-86df-5a3177e28491"}].
ToolCall [211737dc-ed73-475c-aa22-f3e58b6fbc5e] input [f0522271-eeb6-4660-86df-5a3177e28491] may have been hallucinated / incorrect.
ToolMessage [211737dc-ed73-475c-aa22-f3e58b6fbc5e]: {"kind":"error","errorCode":"404_NOT_FOUND","errorMessage":"Input may have been hallucinated. [invoiceId: f0522271-eeb6-4660-86df-5a3177e28491]"}
Starting tool call loop iteration [3]...
The order "f0522271-eeb6-4660-86df-5a3177e28491" cannot be found. This is consistent with the invoice lookup failure, suggesting that the order was created in a way that does not have a proper invoice record associated with it.

The customer expects to see billing details and make installment payments, but both the invoice and its line items are missing from the system. The lack of an associated invoice explains why the customer cannot view their billing details or complete installment payments.

To fully resolve this, further investigation into order creation logs and payment processing rules would be needed. However, based on the current data, the issue stems from a discrepancy between the delivered order status and the absence of a valid invoice record.
{
  input_tokens: 1767,
  output_tokens: 168,
  total_tokens: 1935,
  input_token_details: {},
  output_token_details: {}
}
No more tools...
Summarizing data pulled...
Classifying owning team...
{
  intakeContent: `I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.{"intakeId":"e1963c0e-6f50-4050-9ef7-487b33993ea6","customerId":"customer123","summary":"The customer's order was successfully placed and delivered, but the billing details are unavailable because both the invoice and order IDs referenced in the data appear to be hallucinated or invalid based on error messages.","observations":"The system generated success responses initially with specific order and invoice identifiers, but subsequent attempts to access these records resulted in 404 errors indicating that either \\"invoice-tbd\\" or the full orderId were not found. This suggests the billing information could not be linked due to invalid or non-existent record references.","keyFields":{"orderIdList":["f0522271-eeb6-4660-86df-5a3177e28491"],"invoiceIdList":["invoice-tbd"],"invoiceLineItemIdList":[]}}`,
  customerId: 'customer123',
  intakeId: 'e1963c0e-6f50-4050-9ef7-487b33993ea6',
  intakeOwner: 'BILLING'
}
```

Changed the phrasing of the `errorMessage` from "Input does not correspond to a valid <>" to "Input may have been hallucinated".

```bash
root@ee2e66192d30:/workspace/lang-graph-experiment# pnpm run dev v3
$ node dist/app/index.js v3
Intakes
IntakeId: 6661475a-00c7-4ddb-8089-859390aebc0e, IntakeContent: I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.
IntakeId: 0df9166e-1e35-4796-9132-41d0de62131a, IntakeContent: I have placed an order but I think I was billed twice for something which I intended to place place only once. I need help resolving this.
IntakeId: c22bdf71-9c14-4e64-9e9c-88867dbfe65e, IntakeContent: I have questions about setting up an account in order to place orders. I need some help.
IntakeId: 22cf2023-a266-4244-8c8f-8e2b88e8f6c6, IntakeContent: I am getting an error when it comes time to place an order. The screen is going completely blank. Please advise.
IntakeId: 063ac2cf-aa3f-4958-af52-5c374d412582, IntakeContent: My order 42a9dabd-0904-4e60-9b75-36d063dac2ed for a watch says it's been delivered. But I don't see anything at my doorstep. Please help! I'd like a refund if the delivery wasn't made. That watch was expensive!
IntakeId: 0c2c99e7-a9f8-43f5-af07-77b43f75efd8, IntakeContent: My most recent order has a defective display and a mouse that doeesn't see to always work. I'd like a refund.

Please pass in the intakeId to process: 6661475a-00c7-4ddb-8089-859390aebc0e
Starting tool call loop iteration [0]...

{
  input_tokens: 1085,
  output_tokens: 49,
  total_tokens: 1134,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
[TCID: f64ac46c-8017-45f4-a88a-774c72f72c1d] Calling tool: get_customer_order with args: [{"kind":"GetOrder","orderId":"ORD-6661475A"}].
ToolCall [f64ac46c-8017-45f4-a88a-774c72f72c1d] input [ORD-6661475A] may have been hallucinated / incorrect.
ToolMessage [f64ac46c-8017-45f4-a88a-774c72f72c1d]: {"kind":"error","errorCode":"404_NOT_FOUND","errorMessage":"Input does not correspond to a valid order. [orderId: ORD-6661475A]"}
Starting tool call loop iteration [1]...

{
  input_tokens: 1186,
  output_tokens: 29,
  total_tokens: 1215,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
[TCID: 6f2f9a0a-4ec1-4717-99b9-ba9086fadb53] Calling tool: get_customer_orders with args: [{"kind":"GetOrderList"}].
ToolMessage [6f2f9a0a-4ec1-4717-99b9-ba9086fadb53]: {"kind":"success","data":{"kind":"ORDER_LIST_TOOL_CALL_RETURN","orderList":[{"orderDate":"2025-01-02T00:00:00.000Z","orderStatus":"DELIVERED","customerId":"customer123","invoiceId":"invoice-tbd","orderId":"c8614cd0-da8a-423b-8b24-220234c3424e"}]}}
Starting tool call loop iteration [2]...

{
  input_tokens: 1333,
  output_tokens: 42,
  total_tokens: 1375,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
[TCID: 4abbb3e7-839a-420b-9180-461b47e30f27] Calling tool: get_product with args: [{"kind":"GetProduct","productId":"PRD-TBD"}].
ToolCall [4abbb3e7-839a-420b-9180-461b47e30f27] input [PRD-TBD] may have been hallucinated / incorrect.
ToolMessage [4abbb3e7-839a-420b-9180-461b47e30f27]: {"kind":"error","errorCode":"404_NOT_FOUND","errorMessage":"Input does not correspond to a valid Product. [productId: PRD-TBD]"}
Starting tool call loop iteration [3]...

{
  input_tokens: 1421,
  output_tokens: 42,
  total_tokens: 1463,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
[TCID: a32dca3a-4f7d-4530-8f15-9858474fe654] Calling tool: get_invoice with args: [{"kind":"GetInvoice","invoiceId":"invoice-tbd"}].
ToolCall [a32dca3a-4f7d-4530-8f15-9858474fe654] input [invoice-tbd] may have been hallucinated / incorrect.
ToolMessage [a32dca3a-4f7d-4530-8f15-9858474fe654]: {"kind":"error","errorCode":"404_NOT_FOUND","errorMessage":"Input does not correspond to a valid Invoice. [invoiceId: invoice-tbd]"}
Starting tool call loop iteration [4]...

{
  input_tokens: 1509,
  output_tokens: 46,
  total_tokens: 1555,
  input_token_details: {},
  output_token_details: {}
}
Calling 1 tools...
[TCID: 30a3f004-e061-44dd-a247-d38daa8ec3ea] Calling tool: get_invoice_line_items with args: [{"kind":"GetInvoiceLineItems","invoiceId":"invoice-tbd"}].
ToolCall [30a3f004-e061-44dd-a247-d38daa8ec3ea] input [invoice-tbd] may have been hallucinated / incorrect.
ToolMessage [30a3f004-e061-44dd-a247-d38daa8ec3ea]: {"kind":"error","errorCode":"404_NOT_FOUND","errorMessage":"Input does not correspond to a valid Invoice. [invoiceId: invoice-tbd]"}
Starting tool call loop iteration [5]...
Based on the customer intake and my investigation, here is the relevant data from surrounding systems:

**Customer Order Information:**
- **Order ID**: c8614cd0-da8a-423b-8b24-220234c3424e
- **Customer ID**: customer123
- **Order Date**: January 2, 2025
- **Order Status**: DELIVERED
- **Invoice ID**: invoice-tbd (appears to be a placeholder/unknown ID)

**Key Issues Identified:**
1. The order status is "DELIVERED" but the customer is having trouble viewing billing details on the portal.
2. The invoice ID "invoice-tbd" returned a 404 error, indicating either:
   - The invoice doesn't exist in the system yet
   - There's a data synchronization issue
   - The invoice was never created or linked properly to this order

**Customer's Specific Concern:**
The customer wanted to pay installments but couldn't do so. This suggests either:
- An installment payment option wasn't available for this order despite being their "election" upon placing the order
- There may have been a configuration issue with the billing method
- The invoice system needs to be properly populated before installment payments can be accessed

**Recommendation:**
The billing details cannot be viewed because the invoice ID appears invalid (returns 404 error). This could indicate:
1. A gap in order-to-invoice data synchronization
2. An incomplete invoice creation process
3. The customer's order may need to be reprocessed or the invoice needs to be manually created

The core issue appears to be that while the order exists and is marked as delivered, the billing information (invoice) was never properly generated or linked to this order in the system.
{
  input_tokens: 1601,
  output_tokens: 390,
  total_tokens: 1991,
  input_token_details: {},
  output_token_details: {}
}
No more tools...
Summarizing data pulled...
Classifying owning team...
{
  intakeContent: `I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.{"intakeId":"6661475a-00c7-4ddb-8089-859390aebc0e","customerId":"customer123","summary":"The system attempts to retrieve order details for 'ORD-6661475A' but fails because the provided orderId in the error does not match any valid record. The successful query returns a different order ('c8614cd0-da8a-423b-8b24-220234c3424e') which is delivered and associated with 'invoice-tbd', but subsequent attempts to use this invoice ID also fail as it does not correspond to a valid record.","observations":"The user likely provided an incorrect or non-existent orderId (ORD-6661475A). The system can find a delivered order (c8614cd0-da8a-423b-8b24-220234c3424e) but the invoice ID associated with it (invoice-tbd) is not recognized, suggesting potential data integrity issues or that the invoice has been deleted or never finalized despite the order being delivered.","keyFields":{"orderIdList":["ORD-6661475A","c8614cd0-da8a-423b-8b24-220234c3424e"],"invoiceIdList":["invoice-tbd"],"invoiceLineItemIdList":[]}}`,
  customerId: 'customer123',
  intakeId: '6661475a-00c7-4ddb-8089-859390aebc0e',
  intakeOwner: 'BILLING'
}
root@ee2e66192d30:/workspace/lang-graph-experiment#
```

## Outcomes and Analysis

### Incorrect Data Passed to Tools

The LLM is reacting to the `404_NOT_FOUND` in _some_ way, which is good.
However, the LLM seems to react to the phrasing of the `404_NOT_FOUND` differently:

- When `errorMessage` was _"Input may have been hallucinated"_, the LLM seemed to stop trying / try less.
- When the `errorMessage` was _"Input does not correspond to a valid <>"_, the LLM seemed to try more options with tool calls.

The phrasing here seems to matter. However, it may be problematic to all-or-nothing state whether something is hallucinated or invalid.

- Hallucinated 100% of the time does not account for the "invoice-tbd" scenario where there is malformed data / incorrect data in the system, but no such LLM hallucination occurred.
- Invlaid 100% of the time of course does not account for LLM hallucinations.

Therefore, we must be able to distinguish between the two somehow.

Additionally, there were hallucinated inputs for `orderId` and `productId` (ex. "ORD-6661475A", "PRD-TBD").

## Improvements from v3 to v4

### Incorrect Data Passed to Tools

We could follow up on our **Detection through the Tool Call** idea.

**Detection through Prior Tool Calls**: You can store previous tool call ids for instances where there was valid input, and reference those in future tool calls. For example, if `get_customer_order(12345)` succeeded without 404, then you have some assurance that it is a valid identifier for an order, and can reference it in future tool calls. You can take even the semantic TYPE of identifier into account, using a `Set<string>`: each item's string is `<identifier-type>:<identifier>`. Presence in the set indicates that an identifier + type combination is valid.

In terms of hallucinated vs truly-non-existent-but-not-hallucinated input, we can achieve this via an additional `errorCode` in our tools.
Previously we had `404_NOT_FOUND`. Now we add `400_HALLUCINATED_INPUT`.

However, this poses a problem for identifiers obtained through the initial prompt (intake data); these will not be in the set. So for this, we'd have to create an initial call to extract all possible identifiers, do a database lookup, and pick those which have values as ground-truth identifiers.

NOTE: this has a drawback where if the initial "Get all possible identifiers" step misses anything, then you end up with a lower quality result.
Additionally, you incur extra database calls by doing this, as you are bound to try identifiers that simply don't exist.

You can also create a stable `SystemMessage` containing the entire map of valid identifiers, and remove + replace it once you have to update it. Where the `Set` check is a base guardrail in the harness, adding the Cache to the context may reduce the likelihood of a hallucinated input.
Perhaps the cost can be reduced later by introducing batching to make the most out of a single I/O-bound operation.

**Work Entailed - Initial Identifiers Cache**

1. Initialize your cache
2. New LLM call for all possible identifiers (products, orders, intakes)
    - No tool calling
    - Specitfy format of example identifiers
3. Issue a database call for all potential items (ex. N identifiers = 3N calls: N product lookups, N order lookups, N intake lookups)
4. Add all items to your cache

**Work Entailed - Ongoing Identifiers Cache**

1. Prior to calling the tool, consult the in-memory Cache
    - If a valid identifier for the type, proceed with the tool call
    - If not a valid identifier for the type, stop the tool call and add in the `ToolMessage` a `400_HALLUCINATED_INPUT` errorCode.
2. After calling the tool, take any returned data and add such identifiers to your in-memory Cache

**Work Entailed - Cache in Context**

1. (After the initial cache bootstrap) Create a `SystemMessage` with a stable ID that is globally accessible to the harness loop.
2. Add `SystemMessage` to your prompt; maintain an in-memory object reference / array index as well for fast access.
3. Whenever all tool calls for an iteration complete, and the in-mamory cache has been updated, replace the `SystemMessage` with a new message (later in the list) containing the updated values.
    - Use the SAME ID you recorded earlier
    - Replace any object references or array indices you may be tracking
