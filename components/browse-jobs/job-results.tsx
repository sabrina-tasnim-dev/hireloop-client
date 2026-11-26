"use client"

import * as React from "react"

import { JobCard } from "./job-card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Job } from "@/lib/api/jobs"

const sortOptions = [
  { value: "recent", label: "Most Recent" },
  { value: "salary-desc", label: "Salary: High to Low" },
  { value: "salary-asc", label: "Salary: Low to High" },
]

function salaryOf(job: Job) {
  return Number(job.minSalary) || 0
}

function sortJobs(jobs: Job[], sort: string) {
  if (sort === "salary-desc") {
    return [...jobs].sort((a, b) => salaryOf(b) - salaryOf(a))
  }
  if (sort === "salary-asc") {
    return [...jobs].sort((a, b) => salaryOf(a) - salaryOf(b))
  }
  return jobs
}

export function JobResults({ jobs }: { jobs: Job[] }) {
  const [sort, setSort] = React.useState("recent")
  const sortedJobs = sortJobs(jobs, sort)

  return (
    <section aria-label="Job results" className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm text-muted-foreground">
          Found{" "}
          <span className="font-semibold text-foreground">{jobs.length}</span>{" "}
          Professional {jobs.length === 1 ? "Job" : "Jobs"}
        </h2>

        <Select
          items={sortOptions}
          value={sort}
          onValueChange={(value) => {
            if (value) setSort(value)
          }}
        >
          <SelectTrigger aria-label="Sort jobs" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {sortedJobs.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No jobs found. Try adjusting your search or filters.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {sortedJobs.map((job) => (
            <li key={job.id}>
              <JobCard job={job} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
