"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  Building2,
  Calendar,
  CircleCheck,
  DollarSign,
  GraduationCap,
  HeartPulse,
  Laptop,
  MapPin,
  TreePalm,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import { StatusBadge } from "@/components/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { Job } from "@/lib/api/jobs"
import {
  formatDate,
  formatCompensation,
  locationLine,
  toBullets,
} from "@/lib/job-format"
import { useSession } from "@/lib/auth-client"
import { useRouter } from "next/navigation"
import { applyToAJob } from "@/lib/actions/jobs"
import type { NewApplication } from "@/lib/types"
import { getApplicationsCount } from "@/lib/actions/applications"
import { title } from "process"
import { toast } from "@/components/ui/toast"
import { getUserPremiumId } from "@/lib/api/users"

const benefitIcons: LucideIcon[] = [HeartPulse, Wallet, Laptop, TreePalm]

function websiteHref(website: string) {
  return /^https?:\/\//.test(website) ? website : `https://${website}`
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon
  label: string
  value: string
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-card p-4">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="size-4" />
        <span className="text-xs font-medium tracking-wide uppercase">
          {label}
        </span>
      </div>
      <p className="mt-2 text-sm font-semibold text-foreground">{value}</p>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-base font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  )
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )
}

function OverviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-3 text-sm last:border-b-0 last:pb-0">
      <span className="text-xs font-medium tracking-wide uppercase text-muted-foreground">
        {label}
      </span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  )
}

export function JobDetails({ job }: { job: Job }) {
  const [saved, setSaved] = useState(false)

  const {data:session}=useSession()
  console.log(session)
const router=useRouter()
const user=session?.user;

const handleApplyNow= async()=>{
  if(!user){
    router.push(`/sign-in?redirectTo=/jobs/${job._id}`)
    return
  }
  else if(user.role ==='seeker'){

    // is premium
    const premiumResult=await getUserPremiumId(user.id)
console.log("premium result",premiumResult)
    // number of jobs applied by this user
    const countResult=await getApplicationsCount(`userId=${user.id}`)
    
    if( !premiumResult.isPremium && countResult.count >=2){
      // redirect to payment page
router.push('/payment')
return
    }

    else{
  const application: NewApplication={
      jobId:job._id,
      userId:user.id,
      email:user.email,
      jobTitle:job.title,
      companyName:job.company,
      jobType:job.jobType,
      workMode:job.remote ? "Remote" : "On-site",
      location:job.location,
      status:"Applied",
      appliedAt:new Date().toISOString(),
      archived:false,
    }
    const result=await applyToAJob(application);
   if(result.insertedId){
    console.log("Application submitted")
    toast.add({
      title:"Application submitted",
      description:"your application hae been submited successfully"
    })
     router.push('/dashboard/seeker/applications')
   }
    }
  
  }
  else{
    console.log("user is not a seeker")
  }
 
}

  const responsibilities = toBullets(job.responsibilities)
  const requirements = toBullets(job.qualifications)
  const skills = job.skills ?? []
  const benefits = job.benefits ?? []

  const stats = [
    { icon: DollarSign, label: "Salary Range", value: formatCompensation(job) },
    {
      icon: MapPin,
      label: "Location",
      value: locationLine(job) || "Not specified",
    },
    { icon: Briefcase, label: "Job Type", value: job.jobType },
    job.experience
      ? { icon: GraduationCap, label: "Experience", value: job.experience }
      : { icon: Calendar, label: "Deadline", value: formatDate(job.deadline) },
  ]

  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-foreground">Job Details</span>
      </nav>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <Briefcase className="size-6" />
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {job.title}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span>{job.company}</span>
                {job.verified ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <CircleCheck className="size-3.5" />
                    Verified Employer
                  </span>
                ) : null}
                <StatusBadge status={job.status} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-pressed={saved}
              aria-label={saved ? "Remove from saved jobs" : "Save job"}
              onClick={() => setSaved((prev) => !prev)}
            >
              {saved ? <BookmarkCheck /> : <Bookmark />}
            </Button>
            <Button onClick={handleApplyNow}>Apply Now</Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map((stat) => (
              <StatCard key={stat.label} {...stat} />
            ))}
          </div>

          <Card>
            <CardContent className="flex flex-col gap-6">
              {job.description ? (
                <Section title="Job Description">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {job.description}
                  </p>
                </Section>
              ) : null}

              {responsibilities.length > 0 ? (
                <>
                  <Separator />
                  <Section title="Responsibilities">
                    <BulletList items={responsibilities} />
                  </Section>
                </>
              ) : null}

              {requirements.length > 0 || skills.length > 0 ? (
                <>
                  <Separator />
                  <Section title="Requirements">
                    {skills.length > 0 ? (
                      <div className="mb-4 flex flex-wrap gap-2">
                        {skills.map((skill) => (
                          <Badge key={skill} variant="outline">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    ) : null}
                    {requirements.length > 0 ? (
                      <BulletList items={requirements} />
                    ) : null}
                  </Section>
                </>
              ) : null}

              {benefits.length > 0 ? (
                <>
                  <Separator />
                  <Section title="Benefits">
                    <ul className="grid gap-3 sm:grid-cols-2">
                      {benefits.map((benefit, index) => {
                        const Icon = benefitIcons[index % benefitIcons.length]
                        return (
                          <li
                            key={benefit}
                            className="flex items-center gap-3 rounded-lg border border-border/60 p-3"
                          >
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
                              <Icon className="size-4" />
                            </span>
                            <span className="text-sm font-medium text-foreground">
                              {benefit}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </Section>
                </>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <aside className="min-w-0">
          <Card className="h-fit">
            <CardContent className="flex flex-col gap-4">
              <h2 className="text-base font-semibold text-foreground">
                Company Overview
              </h2>

              <div className="flex aspect-video items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Building2 className="size-8" />
              </div>

              <div className="flex flex-col gap-3">
                {job.companySize ? (
                  <OverviewRow label="Size" value={job.companySize} />
                ) : null}
                <OverviewRow label="Industry" value={job.category} />
                <OverviewRow
                  label="Location"
                  value={locationLine(job) || "Not specified"}
                />
              </div>

              {job.website ? (
                <Button
                  variant="outline"
                  className="w-full"
                  nativeButton={false}
                  render={
                    <Link
                      href={websiteHref(job.website)}
                      target="_blank"
                      rel="noreferrer noopener"
                    />
                  }
                >
                  Visit Website
                </Button>
              ) : null}
            </CardContent>
          </Card>
        </aside>
      </div>
    </>
  )
}
