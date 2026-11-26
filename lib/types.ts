export type JobForm = {
  title: string
  company: string
  category: string
  jobType: string
  remote: boolean
  location: string
  deadline: string
  minSalary: string
  maxSalary: string
  frequency: string
  responsibilities: string
  qualifications: string
}

export type JobExtras = {
  _id: string
  id: string
  status: "Active" | "Expired" | "Paused"
  applicants: number
  description?: string
  experience?: string
  skills?: string[]
  benefits?: string[]
  companySize?: string
  website?: string
  verified?: boolean
}

export type Job = JobForm & JobExtras

export type ApiJob = Partial<JobForm> & Partial<JobExtras>

export type ApplicationStatus =
  | "Applied"
  | "Review"
  | "Shortlisted"
  | "Interview"
  | "Rejected"
  | "Offered"

export type ApplicationForm = {
  jobId: string
  userId: string
  email: string
  jobTitle: string
  companyName: string
  jobType: string
  workMode: string
  location: string
}

export type ApplicationExtras = {
  _id: string
  id: string
  status: ApplicationStatus
  appliedAt: string
  archived: boolean
}

export type Application = ApplicationForm & ApplicationExtras

export type ApiApplication = Partial<ApplicationForm> & Partial<ApplicationExtras>

export type NewApplication = ApplicationForm & {
  status: ApplicationStatus
  appliedAt: string
  archived?: boolean
}
