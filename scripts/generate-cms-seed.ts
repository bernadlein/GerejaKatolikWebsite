/* Generate migration SQL from the existing static website data. */
import {getInitialContent} from '../app/infrastructure/cms/initialContent'
const quote=(value:string)=>"'"+value.replaceAll("'","''")+"'"
const rows=(await getInitialContent()).map(row=>'('+[quote(row.module),quote(row.key),quote(row.title),quote(JSON.stringify(row.payload))+'::jsonb','true'].join(', ')+')')
process.stdout.write('-- Preserve existing website content. Do not overwrite edits.\ninsert into public.parish_content (module,key,title,payload,published) values\n'+rows.join(',\n')+'\non conflict (module,key) do nothing;\n')
