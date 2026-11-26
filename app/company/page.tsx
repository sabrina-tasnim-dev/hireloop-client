import { PageHeader } from "@/components/page-header"

export default function CompanyPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl min-w-0 flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Company"
        description="Learn about HireLoop and the team behind the platform."
      />
      <div className="rounded-2xl border border-border/60 bg-card p-6 text-sm text-muted-foreground">
        Company details coming soon.
      </div>
    </div>
  )
}
