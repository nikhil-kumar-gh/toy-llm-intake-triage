import type { Product, Order, Invoice, Intake } from "../common/types.js";
import type { ToolCallResponse, ToolCallReturnType } from "./tools.js";

export interface AgenticIntakeAnalysis {
    intakeId: string;
    customerId: string;
    summary: string;
    rawData: ToolCallResponse<ToolCallReturnType>[];
}

interface Customer {
    customerId: string;
}

type EntityTypes = Product | Order | Invoice | Intake | Customer;
type EntityTypeToKey<T> = T extends Product
    ? "product"
    : T extends Order
      ? "order"
      : T extends Invoice
        ? "invoice"
        : T extends Intake
          ? "intake"
          : T extends Customer
            ? "customer"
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
        intake: new Set<string>(),
        customer: new Set<string>(),
    };
    return recordMap;
}
