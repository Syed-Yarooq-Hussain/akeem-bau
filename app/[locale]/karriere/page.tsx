import Careers from '@/components/careers';
import {locales} from '@/i18n/config';
import {publicOrigin} from '@/content/seo';
export async function generateMetadata({params}:{params:Promise<{locale:string}>}) {
 const {locale}=await params;const origin=publicOrigin();
 return {title:'Karriere | WBR GmbH',description:'Offene Stellen bei WBR GmbH entdecken und direkt online bewerben.',alternates:{canonical:origin+'/'+locale+'/karriere',languages:Object.fromEntries(locales.map(l=>[l,origin+'/'+l+'/karriere']))}};
}
export default function Page(){return <Careers/>}
