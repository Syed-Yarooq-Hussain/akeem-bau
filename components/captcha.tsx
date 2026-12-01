'use client';
import {useEffect,useRef,useState} from 'react';
type Widget={render:(el:HTMLElement,options:Record<string,unknown>)=>string;remove:(id:string)=>void};
declare global {interface Window {turnstile?:Widget}}
export const captchaConfigured=!!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
export default function Captcha({action,onToken,attempt}:{action:'contact'|'apply';onToken:(token:string)=>void;attempt:number}){
 const ref=useRef<HTMLDivElement>(null);
 const [error,setError]=useState('');
 useEffect(()=>{if(!captchaConfigured)return;let id:string|undefined;let stopped=false;
 if(!document.querySelector('script[data-turnstile]')){const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.dataset.turnstile='true';s.async=true;document.head.append(s);}
 const timeout=setTimeout(()=>{if(!id)setError('CAPTCHA could not load. Please reload this page.');},15000);
 const timer=setInterval(()=>{if(window.turnstile&&ref.current&&!id&&!stopped){id=window.turnstile.render(ref.current,{sitekey:process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,action,callback:(token:string)=>{setError('');onToken(token)},'expired-callback':()=>{onToken('');setError('CAPTCHA expired. Please complete it again.')},'error-callback':()=>{onToken('');setError('CAPTCHA failed. Please retry or reload this page.')}});}},200);
 return ()=>{stopped=true;clearTimeout(timeout);clearInterval(timer);if(id)window.turnstile?.remove(id);};
 },[action,onToken,attempt]);
 return captchaConfigured?<><div ref={ref}/>{error&&<p role="alert" className="error">{error}</p>}</>:null;
}
