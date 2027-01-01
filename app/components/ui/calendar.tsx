"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { DayPicker } from "react-day-picker"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/helpers/utils"

const navButton = cn(
  buttonVariants({ variant: "ghost", size: "icon-sm" }),
  "cursor-pointer aria-disabled:pointer-events-none aria-disabled:opacity-50"
)

function Calendar({
  className,
  classNames,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays
      weekStartsOn={1}
      className={cn("w-fit", className)}
      classNames={{
        months: "relative",
        month: "space-y-3",
        nav: "absolute inset-x-0 top-0 flex items-center justify-between",
        button_previous: navButton,
        button_next: navButton,
        month_caption: "flex h-8 items-center justify-center",
        caption_label: "text-sm font-semibold",
        month_grid: "border-collapse",
        weekday: "text-muted-foreground size-9 text-xs font-normal",
        day: "group size-9 p-0 text-center",
        day_button: cn(
          "focus-visible:ring-ring/50 hover:bg-accent hover:text-accent-foreground size-9 cursor-pointer rounded-full text-sm transition-colors outline-none focus-visible:ring-[3px]",
          "group-data-[outside=true]:text-muted-foreground group-data-[outside=true]:opacity-60",
          "group-data-[today=true]:text-primary dark:group-data-[today=true]:text-accent-foreground group-data-[today=true]:font-bold",
          "group-data-[selected=true]:bg-primary group-data-[selected=true]:text-primary-foreground dark:group-data-[selected=true]:text-primary-foreground group-data-[selected=true]:opacity-100",
          "disabled:pointer-events-none disabled:opacity-50"
        ),
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeftIcon className="size-4" />
          ) : (
            <ChevronRightIcon className="size-4" />
          ),
        ...components,
      }}
      {...props}
    />
  )
}

export { Calendar }
