import type {DoneSet,ProductData} from './productWeek';

function sameSet(a:DoneSet,b:DoneSet) {
 return a.id===b.id&&a.week===b.week&&a.day===b.day&&a.exerciseId===b.exerciseId&&a.name===b.name&&
  a.reps===b.reps&&a.load===b.load&&a.rpe===b.rpe&&a.rir===b.rir&&a.number===b.number&&a.at===b.at;
}

// Keep both copies when devices have different values for the same set.
export function mergeProductSeries(local:ProductData, remote:ProductData) {
 const series={...local.series};
 const conflicts:string[]=[];
 for(const [id,incoming] of Object.entries(remote.series)){
  const existing=series[id];
  if(!existing){series[id]=incoming;continue;}
  if(!sameSet(existing,incoming))conflicts.push(id);
 }
 return {series,conflicts};
}
