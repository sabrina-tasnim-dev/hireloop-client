"use client"

import * as React from "react"
import { Search } from "lucide-react"

import { IconInput } from "@/components/icon-input"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"


export function SearchBar({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = React.useState(initialQuery)

const router=useRouter();

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // TODO: push `query` into the URL search params
    const formData=new FormData(event.currentTarget)
    const data=Object.fromEntries(formData.entries())
    console.log(data);
    const search=data.searchField;

    const params=new URLSearchParams();
    params.set("search",search as string);

    router.push(`/browse-jobs?${params.toString()}`)
  }

  return (
    <form
      role="search"
      onSubmit={handleSearch}
      className="flex flex-col gap-2 sm:flex-row"
    >
      <IconInput
        icon={Search}
        type="search"
        name="searchField"
        aria-label="Search jobs"
        placeholder="Search by job title, keywords..."
        autoComplete="off"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="h-10 flex-1 [&::-webkit-search-cancel-button]:hidden"
      />
      <Button type="submit" variant="brand" size="lg" className="h-10 px-6">
        Search Jobs
      </Button>
    </form>
  )
}
