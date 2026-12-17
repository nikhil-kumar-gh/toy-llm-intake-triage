import {
    type Intake,
    type Order,
    type Product,
    type Invoice,
    type InvoiceLineItem,
    type TeamOwner,
} from "./types.js";
import { v4 as uuidv4 } from "uuid";

interface OrderWithInvoiceItemized {
    order: Order;
    invoice?: Invoice;
    invoiceItems: InvoiceLineItem[];
}

class MockDb {
    private readonly intakesTable: Intake[];
    private readonly ordersTable: Order[];
    private readonly productsTable: Product[];
    private readonly invoicesTable: Invoice[];
    private readonly invoiceLineItemsTable: InvoiceLineItem[];

    constructor() {
        this.intakesTable = new Array<Intake>();
        this.ordersTable = new Array<Order>();
        this.productsTable = new Array<Product>();
        this.invoicesTable = new Array<Invoice>();
        this.invoiceLineItemsTable = new Array<InvoiceLineItem>();
    }

    addIntake(intake: Omit<Intake, "intakeId">): Intake {
        const uuid: string = uuidv4();
        const newIntake: Intake = {
            ...intake,
            intakeId: uuid,
        };
        this.intakesTable.push(newIntake);
        return newIntake;
    }

    addProduct(product: Omit<Product, "productId">): Product {
        const uuid: string = uuidv4();
        const newProduct: Product = {
            ...product,
            productId: uuid,
        };
        this.productsTable.push(newProduct);
        return newProduct;
    }

    addOrder(order: Omit<Order, "orderId">): Order {
        const uuid: string = uuidv4();
        const newOrder: Order = {
            ...order,
            orderId: uuid,
        };
        this.ordersTable.push(newOrder);
        return newOrder;
    }

    addInvoiceWithLineItems(
        invoice: Omit<Invoice, "invoiceId">,
        lineItems: Omit<InvoiceLineItem, "invoiceLineItemId" | "invoiceId">[]
    ): [Invoice, InvoiceLineItem[]] {
        const invoiceId: string = uuidv4();
        const newInvoice: Invoice = {
            ...invoice,
            invoiceId: invoiceId,
        };
        this.invoicesTable.push(newInvoice);

        const lineItemList: InvoiceLineItem[] = new Array<InvoiceLineItem>();
        for (const lineItem of lineItems) {
            const lineItemId: string = uuidv4();
            const newLineItem: InvoiceLineItem = {
                ...lineItem,
                invoiceId: invoiceId,
                invoiceLineItemId: lineItemId,
            };
            this.invoiceLineItemsTable.push(newLineItem);
        }

        return [newInvoice, lineItemList];
    }

    getProduct(productId: string): Product | undefined {
        return this.productsTable.find((product: Product) => {
            return product.productId === productId;
        });
    }

    getInvoice(invoiceId: string): Invoice | undefined {
        return this.invoicesTable.find((invoice: Invoice) => {
            return invoice.invoiceId === invoiceId;
        });
    }

    getIntake(intakeId: string): Intake | undefined {
        return this.intakesTable.find((intake: Intake) => {
            return intake.intakeId === intakeId;
        });
    }

    getInvoiceLineItems(invoiceId: string): InvoiceLineItem[] {
        return this.invoiceLineItemsTable.filter(
            (lineItem: InvoiceLineItem) => {
                return lineItem.invoiceId === invoiceId;
            }
        );
    }

    getCustomerOrders(customerId: string): Order[] {
        return this.ordersTable.filter((order: Order) => {
            return order.customerId === customerId;
        });
    }

    getCustomerOrder(customerId: string, orderId: string): Order | undefined {
        return this.ordersTable.find((order: Order) => {
            return order.customerId === customerId && order.orderId === orderId;
        });
    }

    getCutomerOrdersWithItemizedInvoices(
        customerId: string
    ): OrderWithInvoiceItemized[] {
        const result = new Array<OrderWithInvoiceItemized>();

        const ordersForCustomer: Order[] = this.ordersTable.filter(
            (order: Order) => {
                return order.customerId === customerId;
            }
        );

        for (const order of ordersForCustomer) {
            const invoice: Invoice | undefined = this.invoicesTable.find(
                (invoice: Invoice) => {
                    return invoice.invoiceId === order.invoiceId;
                }
            );
            if (invoice != undefined) {
                const invoiceLineItems: InvoiceLineItem[] =
                    this.invoiceLineItemsTable.filter(
                        (lineItem: InvoiceLineItem) => {
                            return lineItem.invoiceId === invoice.invoiceId;
                        }
                    );
                const orderWithInvoiceItems: OrderWithInvoiceItemized = {
                    order: order,
                    invoice: invoice,
                    invoiceItems: invoiceLineItems,
                };
                result.push(orderWithInvoiceItems);
            } else {
                const orderWithInvoiceItems: OrderWithInvoiceItemized = {
                    order: order,
                    invoiceItems: [],
                };
                result.push(orderWithInvoiceItems);
            }
        }

        return result;
    }

    getCutomerOrderWithItemizedInvoices(
        customerId: string,
        orderId: string
    ): OrderWithInvoiceItemized | undefined {
        const orderForCustomer: Order | undefined = this.ordersTable.find(
            (order: Order) => {
                return (
                    order.customerId === customerId && order.orderId === orderId
                );
            }
        );

        if (orderForCustomer === undefined) {
            return undefined;
        }

        const invoice: Invoice | undefined = this.invoicesTable.find(
            (invoice: Invoice) => {
                return invoice.invoiceId === orderForCustomer.invoiceId;
            }
        );

        if (invoice === undefined) {
            return undefined;
        }

        const invoiceLineItems: InvoiceLineItem[] =
            this.invoiceLineItemsTable.filter((lineItem: InvoiceLineItem) => {
                return lineItem.invoiceId === invoice.invoiceId;
            });
        const orderWithInvoiceItems: OrderWithInvoiceItemized = {
            order: orderForCustomer,
            invoice: invoice,
            invoiceItems: invoiceLineItems,
        };
        return orderWithInvoiceItems;
    }

    updateIntake(
        intakeId: string,
        teamOwner?: TeamOwner,
        additionalIntakeContent?: string
    ): Intake | undefined {
        const intake: Intake | undefined = this.getIntake(intakeId);
        if (intake != undefined) {
            if (teamOwner != undefined) {
                intake.intakeOwner = teamOwner;
            }
            if (additionalIntakeContent != undefined) {
                intake.intakeContent += additionalIntakeContent;
            }
        }
        return intake;
    }
}

export { MockDb, type OrderWithInvoiceItemized };
