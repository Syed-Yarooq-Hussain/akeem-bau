// Offline contract checks: fetch is mocked; no live POST requests.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
const path = require('node:path');
const filename = path.resolve('components/public-api.ts');
const mod = new Module(filename, module);
mod.paths = module.paths;
mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}
}).outputText, filename);
const {publicApi, parseJob, parseJobs} = mod.exports;
process.env.NEXT_PUBLIC_API_BASE_URL = 'https://example.invalid/api/';
process.env.NEXT_PUBLIC_WEBSITE_SLUG = 'wbrgmbh';
const job = {id:'123e4567-e89b-42d3-a456-426614174000',title:'Test',location:'Hamburg',employmentType:'FullTime',description:'Description',requirements:'Requirements',department:null,salaryRange:null};
(async () => {
  assert.equal(parseJob(job).id, job.id);
  assert.equal(parseJobs({data:[job],total:1,page:1,limit:20}).total,1);
  assert.throws(()=>parseJob({...job,id:'mock-id'}));
  assert.throws(()=>parseJobs({data:null,total:0,page:1,limit:20}));
  global.fetch = async (url, init) => {
    assert.equal(url, 'https://example.invalid/api/public/websites/wbrgmbh/contact');
    assert.equal(init.credentials,'omit');
    assert.equal(new Headers(init.headers).has('Authorization'),false);
    return new Response('{}',{status:201});
  };
  await publicApi('/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
  const data = new FormData(); data.set('cv',new Blob(['test']),'cv.pdf');
  global.fetch = async (url,init) => {
    assert.ok(url.endsWith(`/jobs/${job.id}/apply`));
    assert.equal(init.body,data);
    assert.equal(new Headers(init.headers).has('Content-Type'),false);
    return new Response(null,{status:204});
  };
  await publicApi(`/jobs/${job.id}/apply`,{method:'POST',body:data});
  global.fetch = async()=>new Response(JSON.stringify({message:['email must be an email','name is required']}),{status:400});
  await assert.rejects(publicApi('/contact'),/email must be an email name is required/);
  global.fetch = async()=>new Response('{}',{status:429,headers:{'Retry-After':'60'}});
  await assert.rejects(publicApi('/jobs'),e=>e.status===429&&e.retryAt>Date.now());
  global.fetch = async()=>{throw new TypeError('Failed to fetch')};
  await assert.rejects(publicApi('/jobs'),/Network error/);
  console.log('Offline API checks passed (schema, UUID, multipart, validation, rate limit, network).');
})().catch(error=>{console.error(error);process.exitCode=1});
