# Unable to View Billing Details

## Raw Output

```bash
root@ee2e66192d30:/workspace/lang-graph-experiment# pnpm run dev v2
$ node dist/app/index.js v2
Intakes
IntakeId: 45825301-9aae-4dc7-b806-f9e071670454, IntakeContent: I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.
IntakeId: 273a229a-2c20-4d92-bf47-a7e821580dc3, IntakeContent: I have placed an order but I think I was billed twice for something which I intended to place place only once. I need help resolving this.
IntakeId: 74d95a84-e2a7-48df-9bd5-7946171b5d41, IntakeContent: I have questions about setting up an account in order to place orders. I need some help.
IntakeId: d41ebf72-7a50-4ae5-b45a-6cd756b67dfa, IntakeContent: I am getting an error when it comes time to place an order. The screen is going completely blank. Please advise.
IntakeId: e6027566-915e-4cbf-b946-e15b1b55db4e, IntakeContent: My order f5a80e75-3fd3-4325-accf-8f2402045e42 for a watch says it's been delivered. But I don't see anything at my doorstep. Please help! I'd like a refund if the delivery wasn't made. That watch was expensive!
IntakeId: 55a49000-36d8-48cf-be6a-4edd22cff247, IntakeContent: My most recent order has a defective display and a mouse that doeesn't see to always work. I'd like a refund.

Please pass in the intakeId to process: 45825301-9aae-4dc7-b806-f9e071670454
Starting tool call loop iteration [0]...
I will retrieve all orders for customer "customer123" to identify the specific order in question and check its status. I will also fetch the product details to ensure the billing configuration aligns with the customer's expectations.
{
  input_tokens: 983,
  output_tokens: 91,
  total_tokens: 1074,
  input_token_details: {},
  output_token_details: {}
}
Calling 2 tools...
[TCID: 872af2ab-e5af-404c-bba9-5724dcef0e38] Calling tool: get_customer_orders with args: [{}].
ToolCallResponse [872af2ab-e5af-404c-bba9-5724dcef0e38]: [{"orderDate":"2025-01-02T00:00:00.000Z","orderStatus":"DELIVERED","customerId":"customer123","invoiceId":"invoice-tbd","orderId":"731508c1-1e11-432b-abd4-38f2bd55c292"}]
[TCID: d6a7bbe7-5ba6-45ce-90b0-57c07d50b253] Calling tool: get_product with args: [{"productId":"prod1001"}].
ToolCallResponse [d6a7bbe7-5ba6-45ce-90b0-57c07d50b253]:
Starting tool call loop iteration [1]...
Now that I have the order details for "customer123" with orderId "731508c1-1e11-432b-abd4-38f2bd55c292", I can see there is an order associated with invoice ID "invoice-tbd". I will now retrieve the invoice details to understand the billing information and any potential issues related to installments.
{
  input_tokens: 1179,
  output_tokens: 149,
  total_tokens: 1328,
  input_token_details: {},
  output_token_details: {}
}
Calling 2 tools...
[TCID: efe5aafb-47a2-4d53-8ee4-e218faee264d] Calling tool: get_invoice with args: [{"invoiceId":"invoice-tbd"}].
ToolCallResponse [efe5aafb-47a2-4d53-8ee4-e218faee264d]:
[TCID: b257fe3b-d44c-4048-b3c4-fb4e6f8e807b] Calling tool: get_invoice_line_items with args: [{"invoiceId":"invoice-tbd"}].
ToolCallResponse [b257fe3b-d44c-4048-b3c4-fb4e6f8e807b]: []
Starting tool call loop iteration [2]...
Based on the customer intake and my investigation:

**Relevant Data Identified:**
- Customer ID: "customer123" has one order (ID: "731508c1-1e11-432b-abd4-38f2bd55c292") dated 2025-01-02 with status "DELIVERED"
- Invoice ID associated with the order: "invoice-tbd"
- The invoice exists but has no line items (empty response from get_invoice_line_items)

**Key Observations:**
1. The customer placed an order, which has been delivered, and is linked to an invoice
2. The invoice exists at ID "invoice-tbd" but appears to have no line items when queried
3. The invoice creation date was not returned in the response (could be relevant for billing timeline)

**Potential Issues:**
- The customer mentions they are unable to pay installments, suggesting their order should have installment options available
- The invoice lacks line items, which is unusual and could explain why billing details aren't visible on the portal
- Missing product details prevent verification of whether the product was configured for installment payments

The combination of a delivered order with an invoice that has no line items suggests either:
1. A system issue in displaying invoice content on the portal
2. The invoice creation date may be recent and billing processes not yet complete
3. Product configuration issues preventing proper installment setup
{
  input_tokens: 1346,
  output_tokens: 312,
  total_tokens: 1658,
  input_token_details: {},
  output_token_details: {}
}
No more tools...
Summarizing data pulled...
Classifying owning team...
{
  intakeContent: 'I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.{"intakeId":"45825301-9aae-4dc7-b806-f9e071670454","customerId":"customer123","summary":"The user placed a delivered order but cannot view billing details or pay installments, likely due to an incomplete invoice (invoiceId: \\"invoice-tbd\\"). No specific invoice line items are provided.","observations":"The order status is DELIVERED and the customer selected installment payment, but the invoice ID is listed as \\"tbd\\" (to be determined), which suggests the billing details were not fully processed or finalized at the time of intake. This lack of a valid invoice ID explains why the user cannot access their billing information or make payments.","keyFields":{"orderIdList":["731508c1-1e11-432b-abd4-38f2bd55c292"],"invoiceIdList":["invoice-tbd"],"invoiceLineItemIdList":[]}}',
  customerId: 'customer123',
  intakeId: '45825301-9aae-4dc7-b806-f9e071670454',
  intakeOwner: 'BILLING'
}
```

## Outcomes and Analysis

Tool calling seems to pass schema checks now. However, we notice a few additional issues now.

### Incorrect Data Passed to Tools

Here, the tool was trying to calling the `get_product` tool with a hallucinated productId.

```bash
[TCID: d6a7bbe7-5ba6-45ce-90b0-57c07d50b253] Calling tool: get_product with args: [{"productId":"prod1001"}].
ToolCallResponse [d6a7bbe7-5ba6-45ce-90b0-57c07d50b253]:
```

I know this because productIds are UUIDs generated in my code.

```typescript
addProduct(product: Omit<Product, "productId">): Product {
    const uuid: string = uuidv4();
    const newProduct: Product = {
        ...product,
        productId: uuid,
    };
    this.productsTable.push(newProduct);
    return newProduct;
}
```

### Extra Volume on Outputs

As from before, the LLM is returning many tokens when there is no real need and use for them. We simply need tool call results.

## Improvements from v2 to v3

### Incorrect Data Passed to Tools

**Detection through the Tool Call**: In this case when we do a lookup, we can write some code to indicate whenever the base identifier (ex. orderId) does not exist in the system (ie. no such order exists). This can then be used as feedback to the LLM to STOP propagating incorrect associations. It can also be recorded by the application for audit / improvement purposes.

For this, we will need to do the following:

1. underlying Tool functions must indicate if a core backing entity does not exist (ex. product, order, invoice).
2. we must be able to obtain the raw Typescript object resulting from the tool call

- either make the tool call return types a discriminated union, and deserialize `ToolMessage.content`
- or leverage `content_and_artifact` response formats, and obtain it from `ToolMessage.artifact` (we also likely need a discriminated union, as `ToolMessage.artifact` is `any`)
