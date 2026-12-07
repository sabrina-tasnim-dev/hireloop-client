'use server'

import type { JobForm, NewApplication } from "@/lib/types";
import { protectedMutation } from "../api/core/server";

const BASE_URL=process.env.NEXT_PUBLIC_API_BASE_URL||"http://localhost:5000"

export const creatjob=async(data:JobForm)=>{
  const api=`${BASE_URL}/jobs`;
    const res=await protectedMutation(api,"POST",data)
    return res.json();
}

export const deleteJob=async(jobId:string)=>{
    const res=await fetch(`${BASE_URL}/jobs/${jobId}`,{
        method:"DELETE"
    });
    return res.json();
}

export async function applyToAJob(data:NewApplication){
    const response=await protectedMutation(`${BASE_URL}/applications`,"POST",(data),
    )
    return response.json()
}
    
