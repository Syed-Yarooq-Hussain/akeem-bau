import type {MetadataRoute} from 'next';
import {publicOrigin,languageAlternates} from '../content/seo';
import {locales} from '../i18n/config';
export default function sitemap():MetadataRoute.Sitemap {
 const origin=publicOrigin();
 if(!origin)return [];
 return ['', '/karriere'].flatMap(path=>locales.map(locale=>({url:`${origin}/${locale}${path}`,alternates:{languages:Object.fromEntries(Object.entries(languageAlternates(origin)).map(([key,url])=>[key,url+path]))}})));
}
