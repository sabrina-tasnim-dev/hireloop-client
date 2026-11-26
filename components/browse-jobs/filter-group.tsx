"use client"

import * as React from "react"

import type { BaseUIEvent } from "@base-ui/react"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { Label } from "@/components/ui/label"
import { useRouter } from "next/navigation"

function FilterOption({ label }: { label: string }) {
  const id = React.useId()

  return (
    <li className="flex items-center gap-2.5">
      <RadioPrimitive.Root
        id={id}
        value={label}
        className="flex size-4 shrink-0 items-center justify-center rounded-full border border-input bg-transparent transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:border-primary data-checked:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-50"
      >
        <RadioPrimitive.Indicator className="flex items-center justify-center">
          <span className="size-1.5 rounded-full bg-primary-foreground" />
        </RadioPrimitive.Indicator>
      </RadioPrimitive.Root>
      <Label
        htmlFor={id}
        className="cursor-pointer font-normal text-muted-foreground"
      >
        {label}
      </Label>
    </li>
  )
}

export function FilterGroup({
  title,
  name,
  options,
  selected,
  onSelect,
}: {
  title: string
  name: string
  options: readonly string[]
  selected: string
  onSelect: (value: string) => void
}) {
  const router = useRouter()

  const handleCheckboxChange = (
    event: BaseUIEvent<React.ChangeEvent<HTMLDivElement>>,
  ) => {
    const value = (event.target as HTMLInputElement).value
    console.log(name, value)

    const params = new URLSearchParams(window.location.search)
    params.set(name, value)

    router.push(`/browse-jobs?${params.toString()}`)
  }

  return (
    <div>
      <h3 className="mb-2.5 text-sm font-semibold">{title}</h3>
      <RadioGroupPrimitive
        name={name}
        value={selected}
        onValueChange={onSelect}
        onChange={handleCheckboxChange}
        className="flex flex-col gap-2"
      >
        <ul className="flex flex-col gap-2">
          {options.map((option) => (
            <FilterOption key={option} label={option} />
          ))}
        </ul>
      </RadioGroupPrimitive>
    </div>
  )
}
