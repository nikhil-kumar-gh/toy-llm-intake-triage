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
