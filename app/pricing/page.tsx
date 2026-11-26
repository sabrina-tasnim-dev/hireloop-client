import { PageHeader } from "@/components/page-header"

export default function PricingPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl min-w-0 flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        title="Pricing"
        description="Simple, transparent plans for job seekers and recruiters."
      />
      <div className="rounded-2xl border border-border/60 bg-card p-6 text-sm text-muted-foreground">
        Pricing details coming soon.
      </div>
    </div>
  )
}
