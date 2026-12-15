"use client";

import { useEffect, useState } from "react";
import * as Slider from "@radix-ui/react-slider";
import { formatNpr, products } from "@/data/catalog";

const STEP = 500;
const LIMIT = Math.ceil(Math.max(...products.map((product) => product.price)) / STEP) * STEP;

const presets = [
  { label: "Under NPR 5,000", min: undefined, max: 5000 },
  { label: "NPR 5,000 – 25,000", min: 5000, max: 25000 },
  { label: "Above NPR 25,000", min: 25000, max: undefined },
];

type Range = { min?: number | undefined; max?: number | undefined };

export function PriceRangeFilter({
  min,
  max,
  onChange,
}: Range & { onChange: (range: Range) => void }) {
  const [value, setValue] = useState([min ?? 0, max ?? LIMIT]);

  useEffect(() => {
    setValue([min ?? 0, max ?? LIMIT]);
  }, [min, max]);

  const [low = 0, high = LIMIT] = value;

  function commit([nextLow = 0, nextHigh = LIMIT]: number[]) {
    onChange({
      min: nextLow > 0 ? nextLow : undefined,
      max: nextHigh < LIMIT ? nextHigh : undefined,
    });
  }

  return (
    <fieldset className="border-t border-border pt-5">
      <legend className="pt-1 text-sm font-semibold">Price range (NPR)</legend>
      <div className="mt-3 flex items-center justify-between gap-2 text-xs font-extrabold text-primary">
        <output aria-label="Minimum price" className="rounded-lg bg-accent px-2.5 py-1.5">{formatNpr(low)}</output>
        <span className="h-px flex-1 bg-border" />
        <output aria-label="Maximum price" className="rounded-lg bg-accent px-2.5 py-1.5">{formatNpr(high)}</output>
      </div>
      <Slider.Root
        min={0}
        max={LIMIT}
        step={STEP}
        minStepsBetweenThumbs={1}
        value={value}
        onValueChange={setValue}
        onValueCommit={commit}
        className="relative mt-4 flex h-6 w-full touch-none select-none items-center"
      >
        <Slider.Track className="relative h-1.5 grow rounded-full bg-secondary">
          <Slider.Range className="absolute h-full rounded-full bg-primary" />
        </Slider.Track>
        {["Minimum price", "Maximum price"].map((label) => (
          <Slider.Thumb
            key={label}
            aria-label={label}
            className="block h-5 w-5 cursor-grab rounded-full border-[3px] border-primary bg-background shadow-card transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-foreground/30 active:cursor-grabbing"
          />
        ))}
      </Slider.Root>
      <div className="mt-3 flex flex-wrap gap-2">
        {presets.map((preset) => {
          const active = min === preset.min && max === preset.max;
          return (
            <button
              key={preset.label}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ min: preset.min, max: preset.max })}
              className={`rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${active ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary hover:text-primary"}`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
