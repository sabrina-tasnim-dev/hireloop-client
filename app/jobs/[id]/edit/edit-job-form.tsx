"use client"

import { JobForm } from "@/components/job-form"
import { toast } from "@/components/ui/toast"

export function EditJobForm({
  jobId,
  initialValues,
  children,
}: {
  jobId: string
  initialValues: Partial<JobForm>
  children?: React.ReactNode
}) {
  const handleSubmit = async (values: JobForm) => {
    // TODO: replace with the update job server action once the backend is ready
    console.log("Update job payload:", jobId, values)
    toast.add({
      title: "Job update payload collected",
      description: "Check the console for the payload.",
    })
  }

  return (
    <JobForm
      initialValues={initialValues}
      submitLabel="Update Job"
      onSubmit={handleSubmit}
    >
      {children}
    </JobForm>
  )
}
