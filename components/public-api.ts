import {z} from 'zod';

// Verified against akeem-admin-BE jobs controller, database model and PageQuery.
const jobSchema=z.object({id:z.uuid(),title:z.string(),location:z.string(),employmentType:z.enum(['FullTime','PartTime','Contract','Temporary','Internship']),description:z.string(),requirements:z.string(),department:z.string().nullable().optional(),salaryRange:z.string().nullable().optional()});
const jobsSchema=z.object({data:z.array(jobSchema),total:z.number().int().nonnegative(),page:z.number().int().positive(),limit:z.number().int().positive()});
export type Job=z.infer<typeof jobSchema>;
export function parseJob(data:unknown):Job {const result=jobSchema.safeParse(data);if(!result.success)throw new ApiError('Invalid job response. Please try again later.');return result.data;}
export function parseJobs(data:unknown){const result=jobsSchema.safeParse(data);if(!result.success)throw new ApiError('Invalid jobs response. Please try again later.');return result.data;}
export class ApiError extends Error { constructor(message:string, public status=0, public retryAt=0){super(message)} }
export async function publicApi(path:string, init:RequestInit={}) {
 const base=process.env.NEXT_PUBLIC_API_BASE_URL;
 const slug=process.env.NEXT_PUBLIC_WEBSITE_SLUG;
 if(!base||!slug)throw new ApiError('API configuration missing.');
 if(process.env.NODE_ENV==='production'&&!base.startsWith('https://'))throw new ApiError('Production API must use HTTPS.');
 let response:Response;
 try { response=await fetch(`${base.replace(/\/$/,'')}/public/websites/${encodeURIComponent(slug)}${path}`,{...init,credentials:'omit',cache:'no-store'}); }catch{throw new ApiError('Network error. Please try again.');}
 const body=(await response.json().catch(()=>({})))??{};
 if(!response.ok){const retry=response.headers.get('Retry-After');const retryAt=retry?( /^\d+$/.test(retry)?Date.now()+Number(retry)*1000:Date.parse(retry)):0;throw new ApiError([Array.isArray(body.message)?body.message.join(' '):body.message||'Request failed.',response.status===413?'Maximum file size: 5 MiB.':'',response.status===429&&retryAt?`Retry after ${new Date(retryAt).toLocaleTimeString()}.`:''].join(' '),response.status,retryAt||0);}
 return body;
}
