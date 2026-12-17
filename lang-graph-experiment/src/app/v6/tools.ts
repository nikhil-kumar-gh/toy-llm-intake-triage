import { type DynamicStructuredTool, tool } from "@langchain/core/tools";
import { type MockDb } from "../common/mockDb.js";
import * as zod from "zod";
import type {
    Invoice,
    InvoiceLineItem,
    Product,
    Order,
} from "../common/types.js";
import type { EntityTypeKey } from "./types.js";

const ORDER_SCHEMA_DESC =
    "An Order contains: orderId (string), customerId (string), orderDate (Date), orderStatus: string, invoiceId: string.";
const PRODUCT_SCHEMA_DESC =
    "A Product contains: productId (string), productName (string), productDescription (string)";
const INVOICE_SCHEMA_DESC =
    "An Invoice contains: invoiceId (string), creationDate (date), taxDetails (string)";
const INVOICE_LINE_ITEM_SCHEMA =
    "An InoviceLineItem contains: invoiceLineItemId (string), invoiceId (string), productId (string), costWholeUSD (number), costCentUSD (number)";

export type ToolCallErrorMessage =
    "404_NOT_FOUND" | "400_HALLUCINATED_INPUT" | "200_OBJECT_ALREADY_REQUESTED";

export type ToolCallResponse<T extends ToolCallReturnType> =
    | {
          kind: "success";
          data: T;
      }
    | {
          kind: "error";
          errorCode: ToolCallErrorMessage;
          errorMessage: string;
      };

export interface ProductToolCallReturnType {
    kind: "PRODUCT_TOOL_CALL_RETURN";
    product: Product;
}
export interface InvoiceToolCallReturnType {
    kind: "INVOICE_TOOL_CALL_RETURN";
    invoice: Invoice;
}
export interface InvoiceLineItemToolCallReturnType {
    kind: "INVOICE_LINE_ITEMS_TOOL_CALL_RETURN";
    invoiceLineItems: InvoiceLineItem[];
}
export interface OrderToolCallReturnType {
    kind: "CUSTOMER_ORDER_TOOL_CALL_RETURN";
    order: Order;
}
export interface OrderListToolCallReturnType {
    kind: "CUSTOMER_ORDER_LIST_TOOL_CALL_RETURN";
    orderList: Order[];
}
export type ToolCallReturnType =
    | ProductToolCallReturnType
    | InvoiceToolCallReturnType
    | InvoiceLineItemToolCallReturnType
    | OrderListToolCallReturnType
    | OrderToolCallReturnType;

interface GetProductToolRequest {
    kind: "GetProduct";
    productId: string;
}
interface GetInvoiceToolRequest {
    kind: "GetInvoice";
    invoiceId: string;
}
interface GetInvoiceLineItemsToolRequest {
    kind: "GetInvoiceLineItems";
    invoiceId: string;
}
interface GetOrderListToolRequest {
    kind: "GetCustomerOrderList";
}
interface GetOrderToolRequest {
    kind: "GetCustomerOrder";
    orderId: string;
}

export type ToolCallRequest =
    | GetProductToolRequest
    | GetInvoiceToolRequest
    | GetInvoiceLineItemsToolRequest
    | GetOrderListToolRequest
    | GetOrderToolRequest;

// Tool Request Zod Schemas
const getProductToolRequestSchema = zod.object({
    kind: zod.literal("GetProduct"),
    productId: zod.string(),
});
const getInvoiceToolRequestSchema = zod.object({
    kind: zod.literal("GetInvoice"),
    invoiceId: zod.string(),
});
const getInvoiceLineItemsToolRequestSchema = zod.object({
    kind: zod.literal("GetInvoiceLineItems"),
    invoiceId: zod.string(),
});
const getOrderListToolRequestSchema = zod.object({
    kind: zod.literal("GetCustomerOrderList"),
});
const getOrderToolRequestSchema = zod.object({
    kind: zod.literal("GetCustomerOrder"),
    orderId: zod.string(),
});

export function makeGetProductTool(
    db: MockDb,
    validIdentifiers: Record<EntityTypeKey, Set<string>>,
    objectCache: Record<EntityTypeKey, Set<string>>
): DynamicStructuredTool<
    zod.ZodObject<{
        kind: zod.ZodLiteral<"GetProduct">;
        productId: zod.ZodString;
    }>,
    GetProductToolRequest,
    {
        kind: "GetProduct";
        productId: string;
    },
    [string, ToolCallResponse<ProductToolCallReturnType>],
    unknown,
    "get_product"
> {
    return tool(
        (
            request: GetProductToolRequest
        ): [string, ToolCallResponse<ProductToolCallReturnType>] => {
            if (!validIdentifiers.product.has(request.productId)) {
                const response: ToolCallResponse<ProductToolCallReturnType> = {
                    kind: "error",
                    errorCode: "400_HALLUCINATED_INPUT",
                    errorMessage: `Input is likely hallucinated. [productId: ${request.productId}]`,
                };
                const serializedResponse = JSON.stringify(response);
                return [serializedResponse, response];
            }

            if (objectCache.product.has(request.productId)) {
                const response: ToolCallResponse<ProductToolCallReturnType> = {
                    kind: "error",
                    errorCode: "200_OBJECT_ALREADY_REQUESTED",
                    errorMessage: `You have already requested, and obtained, this Product in your context. [productId: ${request.productId}]`,
                };
                const serializedResponse = JSON.stringify(response);
                return [serializedResponse, response];
            }

            const product = db.getProduct(request.productId);
            if (product === undefined) {
                const response: ToolCallResponse<ProductToolCallReturnType> = {
                    kind: "error",
                    errorCode: "404_NOT_FOUND",
                    errorMessage: `Input does not correspond to a valid Product. [productId: ${request.productId}]`,
                };
                const serializedResponse = JSON.stringify(response);
                return [serializedResponse, response];
            }

            const returnValue: ProductToolCallReturnType = {
                kind: "PRODUCT_TOOL_CALL_RETURN",
                product: product,
            };
            const response: ToolCallResponse<ProductToolCallReturnType> = {
                kind: "success",
                data: returnValue,
            };
            const serializedResponse = JSON.stringify(response);
            return [serializedResponse, response];
        },
        {
            name: "get_product",
            description: `Description: Retrieve details about a product. Input: productId (string). ${PRODUCT_SCHEMA_DESC}. DO call this when you have a VALID productId identifier, and want to know more about a product.`,
            schema: getProductToolRequestSchema,
            responseFormat: "content_and_artifact",
        }
    );
}

export function makeGetInvoiceTool(
    db: MockDb,
    validIdentifiers: Record<EntityTypeKey, Set<string>>,
    objectCache: Record<EntityTypeKey, Set<string>>
): DynamicStructuredTool<
    zod.ZodObject<{
        kind: zod.ZodLiteral<"GetInvoice">;
        invoiceId: zod.ZodString;
    }>,
    GetInvoiceToolRequest,
    {
        invoiceId: string;
    },
    [string, ToolCallResponse<InvoiceToolCallReturnType>],
    unknown,
    "get_invoice"
> {
    return tool(
        (
            request: GetInvoiceToolRequest
        ): [string, ToolCallResponse<InvoiceToolCallReturnType>] => {
            if (!validIdentifiers.invoice.has(request.invoiceId)) {
                const response: ToolCallResponse<InvoiceToolCallReturnType> = {
                    kind: "error",
                    errorCode: "400_HALLUCINATED_INPUT",
                    errorMessage: `Input is likely hallucinated. [invoiceId: ${request.invoiceId}]`,
                };
                const serializedResponse = JSON.stringify(response);
                return [serializedResponse, response];
            }

            if (objectCache.invoice.has(request.invoiceId)) {
                const response: ToolCallResponse<InvoiceToolCallReturnType> = {
                    kind: "error",
                    errorCode: "200_OBJECT_ALREADY_REQUESTED",
                    errorMessage: `You have already requested, and obtained, this Invoice in your context. [invoiceId: ${request.invoiceId}]`,
                };
                const serializedResponse = JSON.stringify(response);
                return [serializedResponse, response];
            }

            const invoice = db.getInvoice(request.invoiceId);
            if (invoice === undefined) {
                const response: ToolCallResponse<InvoiceToolCallReturnType> = {
                    kind: "error",
                    errorCode: "404_NOT_FOUND",
                    errorMessage: `Input does not correspond to a valid Invoice. [invoiceId: ${request.invoiceId}]`,
                };
                const serializedResponse = JSON.stringify(response);
                return [serializedResponse, response];
            }

            const returnValue: InvoiceToolCallReturnType = {
                kind: "INVOICE_TOOL_CALL_RETURN",
                invoice: invoice,
            };
            const response: ToolCallResponse<InvoiceToolCallReturnType> = {
                kind: "success",
                data: returnValue,
            };
            const serializedResponse = JSON.stringify(response);
            return [serializedResponse, response];
        },
        {
            name: "get_invoice",
            description: `Description: Retrieve details (ex. tax information) about an invoice. Input: invoiceId (string). Output: Invoice. ${INVOICE_SCHEMA_DESC}. DO call this when you have a VALID invoiceId identifier, and want to obtain top level billing invoice information related to an order. For line items, use get_invoice_line_items instead.`,
            schema: getInvoiceToolRequestSchema,
            responseFormat: "content_and_artifact",
        }
    );
}

export function makeGetInvoiceLineItemsTool(
    db: MockDb,
    validIdentifiers: Record<EntityTypeKey, Set<string>>
): DynamicStructuredTool<
    zod.ZodObject<{
        kind: zod.ZodLiteral<"GetInvoiceLineItems">;
        invoiceId: zod.ZodString;
    }>,
    GetInvoiceLineItemsToolRequest,
    {
        kind: "GetInvoiceLineItems";
        invoiceId: string;
    },
    [string, ToolCallResponse<InvoiceLineItemToolCallReturnType>],
    unknown,
    "get_invoice_line_items"
> {
    return tool(
        (
            request: GetInvoiceLineItemsToolRequest
        ): [string, ToolCallResponse<InvoiceLineItemToolCallReturnType>] => {
            if (!validIdentifiers.invoice.has(request.invoiceId)) {
                const response: ToolCallResponse<InvoiceLineItemToolCallReturnType> =
                    {
                        kind: "error",
                        errorCode: "400_HALLUCINATED_INPUT",
                        errorMessage: `Input is likely hallucinated. [invoiceId: ${request.invoiceId}]`,
                    };
                const serializedResponse = JSON.stringify(response);
                return [serializedResponse, response];
            }

            const invoice = db.getInvoice(request.invoiceId);
            if (invoice === undefined) {
                const response: ToolCallResponse<InvoiceLineItemToolCallReturnType> =
                    {
                        kind: "error",
                        errorCode: "404_NOT_FOUND",
                        errorMessage: `Input does not correspond to a valid Invoice. [invoiceId: ${request.invoiceId}]`,
                    };
                const serializedResponse = JSON.stringify(response);
                return [serializedResponse, response];
            }
            const lineItems: InvoiceLineItem[] = db.getInvoiceLineItems(
                request.invoiceId
            );
            const returnValue: InvoiceLineItemToolCallReturnType = {
                kind: "INVOICE_LINE_ITEMS_TOOL_CALL_RETURN",
                invoiceLineItems: lineItems,
            };
            const response: ToolCallResponse<InvoiceLineItemToolCallReturnType> =
                {
                    kind: "success",
                    data: returnValue,
                };
            const serializedResponse = JSON.stringify(response);
            return [serializedResponse, response];
        },
        {
            name: "get_invoice_line_items",
            description: `Description: Retrieve InvoiceLineItems for an Invoice. Input: invoiceId (string). Output: InvoiceLineItem[]. ${INVOICE_LINE_ITEM_SCHEMA}. DO call this when you have a VALID invoiceId, and you want to get billing details at an item-level related to an order. DO NOT call this if you want top billing level invoice information; instead use get_invoice.`,
            schema: getInvoiceLineItemsToolRequestSchema,
            responseFormat: "content_and_artifact",
        }
    );
}

export function makeGetOrdersTool(
    customerId: string,
    db: MockDb
): DynamicStructuredTool<
    zod.ZodObject<{
        kind: zod.ZodLiteral<"GetCustomerOrderList">;
    }>,
    GetOrderListToolRequest,
    {
        kind: "GetCustomerOrderList";
    },
    [string, ToolCallResponse<OrderListToolCallReturnType>],
    unknown,
    "get_customer_orders"
> {
    return tool(
        (
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            _request: GetOrderListToolRequest
        ): [string, ToolCallResponse<OrderListToolCallReturnType>] => {
            const orderList = db.getCustomerOrders(customerId);
            const returnValue: OrderListToolCallReturnType = {
                kind: "CUSTOMER_ORDER_LIST_TOOL_CALL_RETURN",
                orderList: orderList,
            };
            const response: ToolCallResponse<OrderListToolCallReturnType> = {
                kind: "success",
                data: returnValue,
            };
            const serializedResponse = JSON.stringify(response);
            return [serializedResponse, response];
        },
        {
            name: "get_customer_orders",
            description: `Description: Get all orders for a customer. Input: NONE. Output: Orders[]. ${ORDER_SCHEMA_DESC}. DO call this when you do not have a VALID orderId for get_customer_order, and the intake refers to SOME sort of order information.`,
            schema: getOrderListToolRequestSchema,
            responseFormat: "content_and_artifact",
        }
    );
}

export function makeGetOrderTool(
    customerId: string,
    db: MockDb,
    validIdentifiers: Record<EntityTypeKey, Set<string>>,
    objectCache: Record<EntityTypeKey, Set<string>>
): DynamicStructuredTool<
    zod.ZodObject<{
        kind: zod.ZodLiteral<"GetCustomerOrder">;
        orderId: zod.ZodString;
    }>,
    GetOrderToolRequest,
    {
        kind: "GetCustomerOrder";
        orderId: string;
    },
    [string, ToolCallResponse<OrderToolCallReturnType>],
    unknown,
    "get_customer_order"
> {
    return tool(
        (
            request: GetOrderToolRequest
        ): [string, ToolCallResponse<OrderToolCallReturnType>] => {
            if (!validIdentifiers.order.has(request.orderId)) {
                const response: ToolCallResponse<OrderToolCallReturnType> = {
                    kind: "error",
                    errorCode: "400_HALLUCINATED_INPUT",
                    errorMessage: `Input is likely hallucinated. [orderId: ${request.orderId}]`,
                };
                const serializedResponse = JSON.stringify(response);
                return [serializedResponse, response];
            }

            if (objectCache.order.has(request.orderId)) {
                const response: ToolCallResponse<OrderToolCallReturnType> = {
                    kind: "error",
                    errorCode: "200_OBJECT_ALREADY_REQUESTED",
                    errorMessage: `You have already requested, and obtained, this Order in your context. [orderId: ${request.orderId}]`,
                };
                const serializedResponse = JSON.stringify(response);
                return [serializedResponse, response];
            }

            const order = db.getCustomerOrder(customerId, request.orderId);
            if (order === undefined) {
                const response: ToolCallResponse<OrderToolCallReturnType> = {
                    kind: "error",
                    errorCode: "404_NOT_FOUND",
                    errorMessage: `Input does not correspond to a valid order. [orderId: ${request.orderId}]`,
                };
                const serializedResponse = JSON.stringify(response);
                return [serializedResponse, response];
            }

            const returnValue: OrderToolCallReturnType = {
                kind: "CUSTOMER_ORDER_TOOL_CALL_RETURN",
                order: order,
            };
            const response: ToolCallResponse<OrderToolCallReturnType> = {
                kind: "success",
                data: returnValue,
            };
            const serializedResponse = JSON.stringify(response);
            return [serializedResponse, response];
        },
        {
            name: "get_customer_order",
            description: `Description: Get a specific order for a customer. Input: orderId (string). Output: Order. ${ORDER_SCHEMA_DESC}. DO call this when you have a VALID orderId, and you need information for a specific order.`,
            schema: getOrderToolRequestSchema,
            responseFormat: "content_and_artifact",
        }
    );
}
