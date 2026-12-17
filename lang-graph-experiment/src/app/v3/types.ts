import type { Product, Order, Invoice } from "../common/types.js";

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

type EntityTypes = Product | Order | Invoice;
type EntityTypeToKey<T> = T extends Product
    ? "product"
    : T extends Order
      ? "order"
      : T extends Invoice
        ? "invoice"
        : never;
export type EntityTypeKey = EntityTypeToKey<EntityTypes>;

export function createEntityTypeKeyToIDMap(): Record<
    EntityTypeKey,
    Set<string>
> {
    const recordMap: Record<EntityTypeKey, Set<string>> = {
        product: new Set<string>(),
        order: new Set<string>(),
        invoice: new Set<string>(),
    };
    return recordMap;
}
