"use client"

import { JobForm } from "@/components/job-form"
import { PageHeader } from "@/components/page-header"
import { creatjob } from "@/lib/actions/jobs"
import { toast } from "@/components/ui/toast"
import { useRouter } from "next/navigation"

export default function NewJobPage() {
  const router=useRouter();
  const handleSubmit = async (values: JobForm) => {
    
    const result = await creatjob(values);
    if(result.insertedId){
      console.log(result)
     toast.add({
      title:"Job created",
      description:"The job has been successfully created"
     })
    }
    router.push('/dashboard/recruiter/jobs')
  }

  return (
    <div className="p-4 sm:p-6">
      <JobForm onSubmit={handleSubmit}>
        <PageHeader
          breadcrumbs={[
            { label: "Manage Jobs", href: "/dashboard/recruiter/jobs" },
            { label: "Create New Listing" },
          ]}
          title="Post a New Job"
          description="Fill the position specifications to attract qualified talent across our network."
        />
      </JobForm>
    </div>
  )
}
