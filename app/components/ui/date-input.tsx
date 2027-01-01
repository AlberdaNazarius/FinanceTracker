"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn, formatDate, normalizeDateToInput } from "@/helpers/utils"

type DateInputProps = {
  id?: string
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  className?: string
}

/** Parses as local time; `new Date("yyyy-MM-dd")` would be UTC and can shift the day. */
const parseDate = (value: string): Date | undefined => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) return undefined
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

function DateInput({
  id,
  value,
  onValueChange,
  placeholder = "Select a date",
  className,
}: DateInputProps) {
  const [open, setOpen] = React.useState(false)
  const selected = parseDate(value)

  const handleSelect = (date: Date) => {
    onValueChange(normalizeDateToInput(date))
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id={id}
        type="button"
        className={cn(
          "border-input focus-visible:border-ring focus-visible:ring-ring/50 data-[state=open]:border-ring dark:bg-input/30 dark:hover:bg-input/50 flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px]",
          !selected && "text-muted-foreground",
          className
        )}
      >
        {selected ? formatDate(selected) : placeholder}
        <CalendarIcon className="text-muted-foreground size-4 shrink-0" />
      </PopoverTrigger>
      <PopoverContent align="start" className="p-3" aria-label="Choose a date">
        <Calendar
          mode="single"
          required
          autoFocus
          selected={selected}
          defaultMonth={selected}
          onSelect={handleSelect}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-2 w-full cursor-pointer"
          onClick={() => handleSelect(new Date())}
        >
          Today
        </Button>
      </PopoverContent>
    </Popover>
  )
}

export { DateInput }
