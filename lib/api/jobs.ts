import type { ApiJob, Job, JobForm } from "@/lib/types"

export type { ApiJob, Job, JobForm } from "@/lib/types"

const BASE_URL=process.env.NEXT_PUBLIC_API_BASE_URL||"http://localhost:5000"

const resolveStatus = (job: ApiJob): Job["status"] => {
  if (job.status) return job.status
  const deadline = job.deadline ? new Date(job.deadline) : null
  if (!deadline || Number.isNaN(deadline.getTime())) return "Active"
  return deadline.getTime() < Date.now() ? "Expired" : "Active"
}

const normalizeJob = (job: ApiJob): Job =>
  ({
    ...job,
    id: job._id ?? job.id ?? "",
    status: resolveStatus(job),
    applicants: job.applicants ?? 0,
  }) as Job

export const getJobs=async(query=""):Promise<Job[]>=>{
    const res=await fetch(`${BASE_URL}/jobs?${query}`,{cache:"no-store"});

    if (!res.ok){
        throw new Error("Failed to fetch jobs")
    }
    const data:ApiJob[]=await res.json();
    return data.map(normalizeJob);
}

// export const getJobById=async(jobId:string):Promise<JobForm>=>{
// const res=await fetch(`${BASE_URL}/jobs/${jobId}`)
// return res.json()
// }

export const getJob = async (id: string): Promise<Job | null> => {
    const res = await fetch(`${BASE_URL}/jobs/${id}`, { cache: "no-store" })

    if (res.status === 404) return null
    if (!res.ok) throw new Error("Failed to fetch job")

    const data: ApiJob = await res.json()
    console.log("api response",data);
    console.log("normalized data",normalizeJob(data))
    return normalizeJob(data)
}
