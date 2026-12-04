import { cleanHtml } from '@/lib/editorial';
export function EditorialBody({html,precleaned=false}:{html:string;precleaned?:boolean}) { return <div className="editorial-body" dangerouslySetInnerHTML={{__html:precleaned?html:cleanHtml(html)}}/>; }
