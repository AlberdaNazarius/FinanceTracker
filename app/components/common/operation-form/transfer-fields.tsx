"use client"

import React, {useEffect} from "react"
import {FormikProps} from "formik"
import {ArrowRight} from "lucide-react"
import {Input} from "@/components/ui/input"
import {DateInput} from "@/components/ui/date-input"
import {Label} from "@/components/ui/label"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {MoneyLocation} from "@/types/money-location"
import {useExchangeRates} from "@/hooks/use-exchange-rates"
import {calculateFee} from "@/helpers/transfer"
import {formatMoney} from "@/helpers/utils"
import {getCurrencySymbol} from "@/helpers/utils"
import {FeeMode, TransferFormValues} from "./types"

type Props = {
  form: FormikProps<TransferFormValues>
  locations: MoneyLocation[]
}

const LocationOptions: React.FC<{locations: MoneyLocation[]}> = ({locations}) => (
  <>
    {locations.map((location) => (
      <SelectItem key={location.id} value={location.id} className="cursor-pointer">
        <span className="shrink-0">{location.icon}</span>
        <span className="min-w-0 truncate">{location.name}</span>
        <span className="shrink-0 text-muted-foreground">
          {getCurrencySymbol(location.currency?.code)}
        </span>
      </SelectItem>
    ))}
    {locations.length === 0 && (
      <div className="p-2 text-xs text-center text-muted-foreground">
        No locations available
      </div>
    )}
  </>
);

const TransferFields: React.FC<Props> = ({form, locations}) => {
  const {values, handleChange, setFieldValue, setValues, touched, errors} = form;

  const from = locations.find((location) => location.id === values.from_location_id);
  const to = locations.find((location) => location.id === values.to_location_id);

  const fromCode = from?.currency?.code;
  const toCode = to?.currency?.code;
  const sameCurrency = !!fromCode && fromCode === toCode;
  const crossCurrency = !!fromCode && !!toCode && fromCode !== toCode;

  const {rates, loading: ratesLoading} = useExchangeRates(crossCurrency ? fromCode : undefined);

  const sent = Number(values.from_amount);
  const received = Number(values.to_amount);
  const hasAmounts = sent > 0 && received > 0;

  const calculatedFee =
    fromCode && toCode ? calculateFee(sent, received, fromCode, toCode, rates) : null;
  // Within one currency the fee is exactly the difference, so it is never typed.
  const autoFee = sameCurrency || values.fee_mode === "auto";

  useEffect(() => {
    if (!autoFee || calculatedFee === null) return;
    if (Number(values.fee_amount) !== calculatedFee) {
      setFieldValue("fee_amount", calculatedFee);
    }
  }, [autoFee, calculatedFee, values.fee_amount, setFieldValue]);

  // A saved fee describes the saved amounts; a typed one is the user's choice.
  const nextFeeMode: FeeMode = values.fee_mode === "manual" ? "manual" : "auto";
  const receivedFollowsSent =
    values.to_amount === "" || Number(values.to_amount) === Number(values.from_amount);

  const handleSentChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setValues({
      ...values,
      from_amount: value,
      // No fee is the common case, so mirror until the received amount differs.
      to_amount: sameCurrency && receivedFollowsSent ? value : values.to_amount,
      fee_mode: nextFeeMode,
    });
  };

  const handleReceivedChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setValues({...values, to_amount: event.target.value, fee_mode: nextFeeMode});
  };

  const handleLocationChange = (
    field: "from_location_id" | "to_location_id",
    id: string,
  ) => {
    if (!id) return;

    const next = {...values, [field]: id};
    const codeOf = (locationId: string | null) =>
      locations.find((location) => location.id === locationId)?.currency?.code;
    const nextFrom = codeOf(next.from_location_id);
    const nextTo = codeOf(next.to_location_id);

    // Amounts and fee are tied to their currencies, so they don't carry over.
    if (nextFrom !== fromCode || nextTo !== toCode) {
      next.to_amount = nextFrom && nextFrom === nextTo ? values.from_amount : "";
      next.fee_amount = "";
      next.fee_mode = "auto";
    }

    setValues(next);
  };

  const fee = Number(values.fee_amount) || 0;
  const receivedExceedsSent = sameCurrency && hasAmounts && received > sent;
  const impliedRate =
    crossCurrency && hasAmounts
      ? `1 ${fromCode} = ${(received / sent).toFixed(4)} ${toCode}`
      : null;

  const feeHint = sameCurrency
    ? "Calculated as sent minus received."
    : values.fee_mode === "manual"
      ? "Entered by hand."
      : values.fee_mode === "stored"
        ? "Saved fee. Recalculated if you change the amounts."
        : crossCurrency && !ratesLoading && !rates
          ? "No exchange rate available, enter the fee by hand."
          : "Estimated from today's market rate. You can change it.";

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-start gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <Label>From</Label>
          <Select
            name="from_location_id"
            value={values.from_location_id ?? ""}
            onValueChange={(val) => handleLocationChange("from_location_id", val)}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Source" />
            </SelectTrigger>
            <SelectContent>
              <LocationOptions
                locations={locations.filter((l) => l.id !== values.to_location_id)}
              />
            </SelectContent>
          </Select>
          {touched.from_location_id && errors.from_location_id && (
            <p className="text-sm text-red-500 mt-1">{errors.from_location_id}</p>
          )}
        </div>

        <ArrowRight className="hidden sm:block h-4 w-4 shrink-0 mt-8 text-muted-foreground" />

        <div className="min-w-0 flex-1 space-y-2">
          <Label>To</Label>
          <Select
            name="to_location_id"
            value={values.to_location_id ?? ""}
            onValueChange={(val) => handleLocationChange("to_location_id", val)}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Destination" />
            </SelectTrigger>
            <SelectContent>
              <LocationOptions
                locations={locations.filter((l) => l.id !== values.from_location_id)}
              />
            </SelectContent>
          </Select>
          {touched.to_location_id && errors.to_location_id && (
            <p className="text-sm text-red-500 mt-1">{errors.to_location_id}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <Label htmlFor="from_amount">Amount sent</Label>
          <div className="relative">
            <Input
              id="from_amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              className="pr-12"
              value={values.from_amount}
              onChange={handleSentChange}
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
              {fromCode ?? ""}
            </span>
          </div>
          {touched.from_amount && errors.from_amount && (
            <p className="text-sm text-red-500 mt-1">{errors.from_amount}</p>
          )}
        </div>

        {fromCode && toCode && (
          <div className="min-w-0 flex-1 space-y-2">
            <Label htmlFor="to_amount">Amount received</Label>
            <div className="relative">
              <Input
                id="to_amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                className="pr-12"
                value={values.to_amount}
                onChange={handleReceivedChange}
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
                {toCode ?? ""}
              </span>
            </div>
            {receivedExceedsSent ? (
              <p className="text-sm text-red-500 mt-1">Cannot exceed the amount sent</p>
            ) : touched.to_amount && errors.to_amount ? (
              <p className="text-sm text-red-500 mt-1">{errors.to_amount}</p>
            ) : (
              impliedRate && (
                <p className="text-xs text-muted-foreground mt-1">{impliedRate}</p>
              )
            )}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="fee_amount">Fee (optional)</Label>
        <div className="relative">
          <Input
            id="fee_amount"
            type="number"
            step="0.01"
            placeholder="0.00"
            className="pr-12"
            value={receivedExceedsSent ? "" : values.fee_amount}
            readOnly={sameCurrency}
            onChange={(event) =>
              setValues({...values, fee_amount: event.target.value, fee_mode: "manual"})
            }
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
            {fromCode ?? ""}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          {feeHint}
          {crossCurrency && values.fee_mode !== "auto" && calculatedFee !== null && (
            <button
              type="button"
              className="ml-1 cursor-pointer font-medium text-primary underline-offset-4 hover:underline dark:text-foreground"
              onClick={() => setFieldValue("fee_mode", "auto")}
            >
              Recalculate
            </button>
          )}
        </p>
        {touched.fee_amount && errors.fee_amount && !receivedExceedsSent && (
          <p className="text-sm text-red-500 mt-1">{errors.fee_amount}</p>
        )}
      </div>

      {from && to && hasAmounts && !receivedExceedsSent && (
        <div className="space-y-1 rounded-md border px-3 py-2 text-sm">
          <div className="flex justify-between gap-3">
            <span className="truncate text-muted-foreground">Leaves {from.name}</span>
            <span className="shrink-0 font-semibold">
              {formatMoney(sent, fromCode)}
              {fee > 0 && (
                <span className="font-normal text-danger">
                  {" "}incl. fee {formatMoney(fee, fromCode)}
                </span>
              )}
            </span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="truncate text-muted-foreground">Arrives in {to.name}</span>
            <span className="shrink-0 font-semibold">{formatMoney(received, toCode)}</span>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input
          id="description"
          placeholder="Add a note (optional)"
          value={values.description}
          onChange={handleChange}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="transfer_date">Date</Label>
        <DateInput
          id="transfer_date"
          value={values.transfer_date}
          onValueChange={(val) => setFieldValue("transfer_date", val)}
        />
      </div>
    </>
  );
}

export default TransferFields;
