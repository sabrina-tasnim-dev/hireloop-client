import { JobFilters } from "@/components/browse-jobs/job-filters"
import { JobResults } from "@/components/browse-jobs/job-results"
import { SearchBar } from "@/components/browse-jobs/search-bar"
import { PageHeader } from "@/components/page-header"
import { getJobs } from "@/lib/api/jobs"

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function BrowseJobsPage({ searchParams }: Props) {
  const search = await searchParams
  const urlSearch = new URLSearchParams(search as Record<string, string>)
  const jobs = await getJobs(urlSearch.toString())

  const query = search.q
  const initialQuery = typeof query === "string" ? query : ""

  return (
    <div className="mx-auto flex w-full max-w-6xl min-w-0 flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Browse Jobs"
        description="Search and filter open roles from top companies."
      />
      <SearchBar initialQuery={initialQuery} />
      <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <JobFilters />
        <JobResults jobs={jobs} />
      </div>
    </div>
  )
}
