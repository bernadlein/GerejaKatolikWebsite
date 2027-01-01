import type { MassDay, WeeklyMassSchedule } from '#shared/domain/mass/types'
export interface PresentedWeeklyMass {id:string;dayLabel:string;label:string;location:string;times:string[];variant:'weekday'|'saturday'|'sunday'|'special';replacesRegular?:boolean}
const order:MassDay[]=['monday','tuesday','wednesday','thursday','friday','saturday','sunday']
const days:Record<MassDay,string>={monday:'Senin',tuesday:'Selasa',wednesday:'Rabu',thursday:'Kamis',friday:'Jumat',saturday:'Sabtu',sunday:'Minggu'}
export function presentWeeklyMassSchedule(schedules:WeeklyMassSchedule[]):PresentedWeeklyMass[]{
  const groups=new Map<string,PresentedWeeklyMass>()
  for(const item of schedules.filter(s=>!s.date)){
    const ordered=order.filter(day=>item.days.includes(day))
    if(!ordered.length)continue
    const dayLabel=ordered.join(',')==='monday,tuesday,wednesday,thursday,friday'?'Senin — Jumat':ordered.map(d=>days[d]).join(', ')
    const key=JSON.stringify([ordered,item.label,item.location])
    const variant=ordered.length===1&&ordered[0]==='sunday'?'sunday':ordered.length===1&&ordered[0]==='saturday'?'saturday':'weekday'
    const existing=groups.get(key)
    if(existing)existing.times.push(item.time)
    else groups.set(key,{id:item.id,dayLabel,label:item.label,location:item.location,times:[item.time],variant})
  }
  return [...groups.values()].map(item=>({...item,times:[...new Set(item.times)].sort()})).sort((a,b)=>['weekday','saturday','sunday'].indexOf(a.variant)-['weekday','saturday','sunday'].indexOf(b.variant))
}
export function presentSpecialMassSchedule(schedules:WeeklyMassSchedule[],today:string):PresentedWeeklyMass[]{
 return schedules.filter(s=>s.date&&s.date>=today).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(s=>({id:s.id,label:s.label,location:s.location,dayLabel:new Intl.DateTimeFormat('id-ID',{dateStyle:'full',timeZone:'UTC'}).format(new Date(s.date+'T00:00:00Z')),times:[s.time],variant:'special',replacesRegular:s.replacesRegular}))
}
