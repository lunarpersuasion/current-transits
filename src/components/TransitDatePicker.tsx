import { CalendarIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  formatUtDateShort,
  MAX_TRANSIT_YEAR,
  MIN_TRANSIT_YEAR,
} from "@/lib/astro/time";

const CALENDAR_START = new Date(Date.UTC(MIN_TRANSIT_YEAR, 0, 1, 12));
const CALENDAR_END = new Date(Date.UTC(MAX_TRANSIT_YEAR, 11, 1, 12));

function calendarDate(value: string | null): Date | undefined {
  return value ? new Date(`${value}T12:00:00.000Z`) : undefined;
}

function dateString(date: Date): string {
  const year = String(date.getUTCFullYear()).padStart(4, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function TransitDatePicker({
  value,
  onSelect,
  disabled,
}: {
  value: string | null;
  onSelect: (date: string) => void;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selected = calendarDate(value);

  return (
    <div className="flex flex-col items-start gap-1">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            className="justify-start"
          >
            <CalendarIcon aria-hidden="true" />
            {value ? formatUtDateShort(`${value}T12:00:00.000Z`) : "Choose a date"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            mode="single"
            selected={selected}
            defaultMonth={selected ?? new Date()}
            onSelect={(date) => {
              if (!date) return;
              onSelect(dateString(date));
              setOpen(false);
            }}
            captionLayout="dropdown"
            timeZone="UTC"
            startMonth={CALENDAR_START}
            endMonth={CALENDAR_END}
            initialFocus
            className="pointer-events-auto p-3"
          />
        </PopoverContent>
      </Popover>
      <p className="text-xs text-muted-foreground">Past or future · 12:00 UT</p>
    </div>
  );
}
