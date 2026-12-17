import { MockDb } from "./mockDb.js";
import { type Intake } from "./types.js";

export function setupDatabase(): [MockDb, Intake[]] {
    const db: MockDb = new MockDb();
    const computerProduct = db.addProduct({
        productName: "Computer",
        productDescription: "A basic laptop meant for day-to-day office work.",
    });
    const watchProduct = db.addProduct({
        productName: "Watch",
        productDescription: "A basic analog watch to tell the time.",
    });
    const notebookProduct = db.addProduct({
        productName: "Notebook",
        productDescription: "A basic composition notebook to take notes",
    });

    // This order is missing an invoice.
    db.addOrder({
        orderDate: new Date("2025-01-02"),
        orderStatus: "DELIVERED",
        customerId: "customer123",
        invoiceId: "invoice-tbd",
    });

    // This order has an invoice, but it looks like two of the same exact items are present on the order.
    // The order is in transit.
    const [invoice] = db.addInvoiceWithLineItems(
        {
            taxDetails: "details of tax",
            creationDate: new Date("2026-01-04"),
        },
        [
            {
                productId: notebookProduct.productId,
                costWholeUSD: 12,
                costCentsUSD: 99,
            },
            {
                productId: notebookProduct.productId,
                costWholeUSD: 12,
                costCentsUSD: 99,
            },
        ]
    );
    db.addOrder({
        orderDate: new Date("2026-01-02"),
        orderStatus: "IN_TRANSIT",
        customerId: "customer456",
        invoiceId: invoice.invoiceId,
    });

    const [invoiceTwo] = db.addInvoiceWithLineItems(
        {
            taxDetails: "details of tax",
            creationDate: new Date("2026-04-04"),
        },
        [
            {
                productId: computerProduct.productId,
                costWholeUSD: 499,
                costCentsUSD: 99,
            },
        ]
    );
    db.addOrder({
        orderDate: new Date("2026-04-02"),
        orderStatus: "DELIVERED",
        customerId: "customer345",
        invoiceId: invoiceTwo.invoiceId,
    });

    const [invoiceThree] = db.addInvoiceWithLineItems(
        {
            taxDetails: "details of tax",
            creationDate: new Date("2026-02-04"),
        },
        [
            {
                productId: watchProduct.productId,
                costWholeUSD: 299,
                costCentsUSD: 99,
            },
        ]
    );
    const customer345SpecificOrder = db.addOrder({
        orderDate: new Date("2026-02-02"),
        orderStatus: "DELIVERED",
        customerId: "customer345",
        invoiceId: invoiceThree.invoiceId,
    });

    const customer456Intake = db.addIntake({
        intakeContent:
            "I have placed an order but I think I was billed twice for something which I intended to place place only once. I need help resolving this.",
        customerId: "customer456",
    });
    const customer123Intake = db.addIntake({
        intakeContent:
            "I have placed an order recently but I am unable to view my order billing details on the portal. Could you tell me why this is the case? I am unable to pay installments, which was my election upon placing the order.",
        customerId: "customer123",
    });
    const customer789Intake = db.addIntake({
        intakeContent:
            "I have questions about setting up an account in order to place orders. I need some help.",
        customerId: "customer789",
    });
    const customer012Intake = db.addIntake({
        intakeContent:
            "I am getting an error when it comes time to place an order. The screen is going completely blank. Please advise.",
        customerId: "customer012",
    });
    const customer345IntakeOne = db.addIntake({
        intakeContent: `My order ${customer345SpecificOrder.orderId} for a watch says it's been delivered. But I don't see anything at my doorstep. Please help! I'd like a refund if the delivery wasn't made. That watch was expensive!`,
        customerId: "customer345",
    });
    const customer345IntakeTwo = db.addIntake({
        intakeContent:
            "My most recent order has a defective display and a mouse that doeesn't see to always work. I'd like a refund.",
        customerId: "customer345",
    });

    const intakes = new Array<Intake>();
    intakes.push(
        customer123Intake,
        customer456Intake,
        customer789Intake,
        customer012Intake,
        customer345IntakeOne,
        customer345IntakeTwo
    );
    return [db, intakes];
}
