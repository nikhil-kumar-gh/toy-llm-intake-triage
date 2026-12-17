type TeamOwner = "BILLING" | "PRODUCT" | "INFRA";
type OrderStatus = "SUBMITTED" | "IN_TRANSIT" | "DELIVERED";

interface Intake {
    readonly intakeId: string;
    readonly customerId: string;
    intakeContent: string;
    intakeOwner?: TeamOwner;
}

interface Order {
    readonly orderId: string;
    readonly customerId: string;
    orderDate: Date;
    orderStatus: OrderStatus;
    readonly invoiceId: string;
}

interface Product {
    readonly productId: string;
    productName: string;
    productDescription: string;
}

interface Invoice {
    readonly invoiceId: string;
    creationDate: Date;
    taxDetails: string;
}

interface InvoiceLineItem {
    readonly invoiceLineItemId: string;
    readonly invoiceId: string;
    readonly productId: string;
    costWholeUSD: number;
    costCentsUSD: number;
}

export {
    type TeamOwner,
    type OrderStatus,
    type Intake,
    type Order,
    type Product,
    type Invoice,
    type InvoiceLineItem,
};
