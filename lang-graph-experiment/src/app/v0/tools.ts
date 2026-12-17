import { type DynamicStructuredTool, tool } from "@langchain/core/tools";
import { type MockDb } from "../common/mockDb.js";
import * as zod from "zod";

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
            return JSON.stringify(db.getProduct(productId));
        },
        {
            name: "get_product",
            description:
                "Retrieve details (ex. name, description) about a proudct based on a unique productId",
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
            return JSON.stringify(db.getInvoice(invoiceId));
        },
        {
            name: "get_invoice",
            description:
                "Retrieve details (ex. tax information) about an invoice using a unique invoiceId.",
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
            return JSON.stringify(db.getInvoiceLineItems(invoiceId));
        },
        {
            name: "get_invoice_line_items",
            description:
                "Retrieve all line items on an invoice using a unique invoiceId.",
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
            return JSON.stringify(db.getCustomerOrder(customerId, orderId));
        },
        {
            name: "get_customer_order",
            description:
                "For a given customer's specific order (orderId), get order information.",
            schema: zod.object({
                orderId: zod.string(),
            }),
        }
    );
}
