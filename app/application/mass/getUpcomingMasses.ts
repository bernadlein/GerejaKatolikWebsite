import type { MassDay, UpcomingMass, WeeklyMassSchedule } from '#shared/domain/mass/types'
import type { MassRepository } from '#shared/domain/mass/MassRepository'
import { getZonedDateParts,zonedDateTimeToDate } from '#shared/utils/dateTime'
const days:MassDay[]=['sunday','monday','tuesday','wednesday','thursday','friday','saturday']
const key=(date:Date)=>date.toISOString().slice(0,10)
const addDays=(date:Date,n:number)=>new Date(date.getTime()+n*86400000)
function occurrence(schedule:WeeklyMassSchedule,date:Date,zone:string):UpcomingMass {
 const [hour,minute]=schedule.time.split(':').map(Number)
 if(hour===undefined||minute===undefined||!Number.isInteger(hour)||!Number.isInteger(minute)||hour<0||hour>23||minute<0||minute>59)throw new Error('Invalid mass schedule time')
 return {id:schedule.id+'-'+key(date),day:days[date.getUTCDay()]!,time:schedule.time,label:schedule.label,location:schedule.location,startsAt:zonedDateTimeToDate({year:date.getUTCFullYear(),month:date.getUTCMonth()+1,day:date.getUTCDate(),hour,minute},zone)}
}
export async function getUpcomingMasses(repository:MassRepository,now:Date,timeZone:string,limit=4):Promise<UpcomingMass[]>{
 const schedules=await repository.getWeeklySchedule()
 const p=getZonedDateParts(now,timeZone)
 const today=new Date(Date.UTC(p.year,p.month-1,p.day))
 const special=schedules.filter(s=>s.date)
 const replacements=new Set(special.filter(s=>s.replacesRegular).map(s=>s.date))
 const results:UpcomingMass[]=special.filter(s=>s.date!>=key(today)).map(s=>occurrence(s,new Date(s.date+'T00:00:00Z'),timeZone)).filter(s=>s.startsAt>now)
 // Advance by weeks for each regular service; skip overridden days. Finite set of replacements.
 for(const schedule of schedules.filter(s=>!s.date)){
  for(const day of schedule.days){
   let date=addDays(today,(days.indexOf(day)-today.getUTCDay()+7)%7)
   let added=0
   for(let attempts=0;attempts<limit+replacements.size+1&&added<limit;attempts++,date=addDays(date,7)){
    if(replacements.has(key(date)))continue
    const mass=occurrence(schedule,date,timeZone)
    if(mass.startsAt>now){results.push(mass);added++}
   }
  }
 }
 return results.sort((a,b)=>a.startsAt.getTime()-b.startsAt.getTime()).slice(0,limit)
}
