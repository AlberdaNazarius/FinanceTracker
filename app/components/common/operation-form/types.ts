import {TransactionType} from "@/enum/transaction-type";

export type TransactionFormValues = {
  type: TransactionType;
  amount: number | string;
  location_id: string | null;
  category_id: string | null;
  description: string;
  transaction_date: string;
  tags: string[];
}

/**
 * auto: follows the amounts; manual: typed by the user;
 * stored: loaded from a saved transfer, kept until the amounts change.
 */
export type FeeMode = "auto" | "manual" | "stored";

export type TransferFormValues = {
  from_location_id: string | null;
  to_location_id: string | null;
  /** Total that leaves the source, fee included. */
  from_amount: number | string;
  to_amount: number | string;
  fee_amount: number | string;
  fee_mode: FeeMode;
  description: string;
  transfer_date: string;
}
