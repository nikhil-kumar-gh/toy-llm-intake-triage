import { type DynamicStructuredTool, tool } from "@langchain/core/tools";
import { type MockDb } from "../common/mockDb.js";
import * as zod from "zod";

const ORDER_SCHEMA_DESC =
    "An Order contains: orderId (string), customerId (string), orderDate (Date), orderStatus: string, invoiceId: string.";
const PRODUCT_SCHEMA_DESC =
    "A Product contains: productId (string), productName (string), productDescription (string)";
const INVOICE_SCHEMA_DESC =
    "An Invoice contains: invoiceId (string), creationDate (date), taxDetails (string)";
const INVOICE_LINE_ITEM_SCHEMA =
    "An InoviceLineItem contains: invoiceLineItemId (string), invoiceId (string), productId (string), costWholeUSD (number), costCentUSD (number)";

export function makeGetProductTool(db: MockDb): DynamicStructuredTool<
    zod.ZodObject<{
        productId: zod.ZodString;
    }>,
    {
        productId: string;
    },
    {
        productId: string;
    },
    string,
    unknown,
    "get_product"
> {
    return tool(
        ({ productId }: { productId: string }) => {
            const product = db.getProduct(productId);
            if (product === undefined) {
                return `Product does not exist: ${productId}`;
            }
            return JSON.stringify(product);
        },
        {
            name: "get_product",
            description: `Description: Retrieve details about a product. Input: productId (string). ${PRODUCT_SCHEMA_DESC}.`,
            schema: zod.object({
                productId: zod.string(),
            }),
        }
    );
}

export function makeGetInvoiceTool(db: MockDb): DynamicStructuredTool<
    zod.ZodObject<{
        invoiceId: zod.ZodString;
    }>,
    {
        invoiceId: string;
    },
    {
        invoiceId: string;
    },
    string,
    unknown,
    "get_invoice"
> {
    return tool(
        ({ invoiceId }: { invoiceId: string }) => {
            const invoice = db.getInvoice(invoiceId);
            if (invoice === undefined) {
                return `Invoice does not exist: ${invoiceId}`;
            }
            return JSON.stringify(invoice);
        },
        {
            name: "get_invoice",
            description: `Description: Retrieve details (ex. tax information) about an invoice. Input: invoiceId (string). Output: Invoice. ${INVOICE_SCHEMA_DESC}.`,
            schema: zod.object({
                invoiceId: zod.string(),
            }),
        }
    );
}

export function makeGetInvoiceLineItemsTool(db: MockDb): DynamicStructuredTool<
    zod.ZodObject<{
        invoiceId: zod.ZodString;
    }>,
    {
        invoiceId: string;
    },
    {
        invoiceId: string;
    },
    string,
    unknown,
    "get_invoice_line_items"
> {
    return tool(
        ({ invoiceId }: { invoiceId: string }) => {
            const invoice = db.getInvoice(invoiceId);
            if (invoice === undefined) {
                return `Invoice does not exist: ${invoiceId}`;
            }
            const lineItems = db.getInvoiceLineItems(invoiceId);
            return JSON.stringify(lineItems);
        },
        {
            name: "get_invoice_line_items",
            description: `Description: Retrieve InvoiceLineItems for an Invoice. Input: invoiceId (string). Output: InvoiceLineItem[]. ${INVOICE_LINE_ITEM_SCHEMA}.`,
            schema: zod.object({
                invoiceId: zod.string(),
            }),
        }
    );
}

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

export function makeGetOrderTool(
    customerId: string,
    db: MockDb
): DynamicStructuredTool<
    zod.ZodObject<{
        orderId: zod.ZodString;
    }>,
    {
        orderId: string;
    },
    {
        orderId: string;
    },
    string,
    unknown,
    "get_customer_order"
> {
    return tool(
        ({ orderId }: { orderId: string }) => {
            const order = db.getCustomerOrder(customerId, orderId);
            if (order === undefined) {
                return `Order ${orderId} for customer ${customerId} does not exist`;
            }
            return JSON.stringify(order);
        },
        {
            name: "get_customer_order",
            description: `Description: Get a specific order for a customer. Input: orderId (string). Output: Order. ${ORDER_SCHEMA_DESC}`,
            schema: zod.object({
                orderId: zod.string(),
            }),
        }
    );
}
