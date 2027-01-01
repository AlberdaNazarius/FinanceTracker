import { convert } from "@/helpers/exchange";
import { ExchangeRates } from "@/types/exchange-rates";

const roundMoney = (amount: number) => Math.round(amount * 100) / 100;

/**
 * The form works with the total that leaves the source, while the database
 * stores the fee on top of `from_amount`. These two convert between them.
 */
export const totalSent = (fromAmount: number, feeAmount: number): number =>
  roundMoney(Number(fromAmount) + Number(feeAmount));

export const splitSent = (sent: number | string, fee: number | string) => {
  const feeAmount = roundMoney(Number(fee) || 0);
  return {
    from_amount: roundMoney(Number(sent) - feeAmount),
    fee_amount: feeAmount,
  };
};

/**
 * Fee in the source currency: whatever was sent but did not arrive.
 * Across currencies it is an estimate against the market rate, so a deal better
 * than the market counts as no fee. Within one currency the result may be
 * negative, which the form rejects. Null when it cannot be calculated.
 */
export const calculateFee = (
  sent: number,
  received: number,
  fromCode: string,
  toCode: string,
  rates: ExchangeRates | null,
): number | null => {
  if (!(sent > 0) || !(received > 0)) return null;

  const receivedInSource = convert(received, toCode, fromCode, rates);
  if (receivedInSource === null) return null;

  const fee = roundMoney(sent - receivedInSource);
  return fromCode === toCode ? fee : Math.max(0, fee);
};
