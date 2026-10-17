// datetime-local has no offset. Interpret wall time in the campus IANA zone.
export function localDateTimeToUtc(value: string, timeZone: string): string {
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new Error('INVALID_TIME');
  const wall=Date.parse(value+':00Z');
  if(!Number.isFinite(wall) || new Date(wall).toISOString().slice(0,16)!==value) throw new Error('INVALID_TIME');
  const formatter=new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function displayed(ms:number) {
    const p=Object.fromEntries(formatter.formatToParts(ms).map(part=>[part.type,part.value]));
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
  }
  let instant=wall;
  for(let i=0;i<3;i++) instant+=wall-Date.parse(displayed(instant)+':00Z');
  if(displayed(instant)!==value) throw new Error('INVALID_TIME');
  return new Date(instant).toISOString();
}
