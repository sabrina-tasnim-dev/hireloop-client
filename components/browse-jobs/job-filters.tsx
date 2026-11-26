"use client"
// import { useRouter, useSearchParams } from "next/navigation"
import * as React from "react"
import { MapPin } from "lucide-react"

import { FilterGroup } from "./filter-group"
import { IconInput } from "@/components/icon-input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { jobCategories, jobTypes } from "@/lib/job-options"

type Filters = {
  jobType: string
  category: string
  remote: boolean
  location: string
  name: string
}

const initialFilters: Filters = {
  jobType: "",
  category: "",
  remote: false,
  location: "",
  name: "",
}

export function JobFilters() {
  const [filters, setFilters] = React.useState<Filters>(initialFilters)

  const updateFilters = (next: Partial<Filters>) => {
    const merged = { ...filters, ...next }
    setFilters(merged)
    // TODO: push `merged` into the URL search params
  }

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle>
          <h2>Filters</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <FilterGroup
          title="Job Type"
          name="jobType"
          options={jobTypes}
          selected={filters.jobType}
          onSelect={(jobType) => updateFilters({ jobType })}
        />
        <FilterGroup
          title="Category"
          name="category"
          options={jobCategories}
          selected={filters.category}
          onSelect={(category) => updateFilters({ category })}
        />

        <div className="flex items-center justify-between gap-3">
          <Label
            htmlFor="remote-only"
            className="cursor-pointer font-normal text-muted-foreground"
          >
            Remote only
          </Label>
          <Switch
            id="remote-only"
            checked={filters.remote}
            onCheckedChange={(remote) => updateFilters({ remote })}
            aria-label="Remote only"
          />
        </div>

        <div>
          <Label htmlFor="location-filter" className="mb-2 block">
            Location
          </Label>
          <IconInput
            id="location-filter"
            icon={MapPin}
            placeholder="City or country"
            value={filters.location}
            onChange={(event) =>
              updateFilters({ location: event.target.value })
            }
          />
        </div>
      </CardContent>
    </Card>
  )
}
