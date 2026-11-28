export function completeRunMetrics(fields: Record<string,string>) {
   const d=Number(fields.distance),mins=Number(fields.duration);
   if(fields.distance && (!Number.isFinite(d)||d<0))return null;
   if(fields.duration && (!Number.isFinite(mins)||mins<0))return null;
   if(fields.effort && (Number(fields.effort)<0||Number(fields.effort)>10))return null;
   if(d>0&&mins>0){if(!fields.pace){const seconds=Math.round(mins*60/d);fields.pace=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}if(!fields.speed)fields.speed=(d*60/mins).toFixed(2);}
   return fields;
}
