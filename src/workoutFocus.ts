import {ArrowRight, createElement, TimerOff, X} from 'lucide';
let active=false;
let index=0;
let deadline=0;
let timer:ReturnType<typeof setInterval>|undefined;

export function bindWorkoutFocus() {
 const root=document.getElementById('content');
 const cards=[...(root?.querySelectorAll<HTMLElement>('.workout-exercise')??[])];
 const start=root?.querySelector<HTMLButtonElement>('[data-focus-start]');
 const nav=root?.querySelector<HTMLElement>('[data-focus-nav]');
 if(!root||!start||!nav)return;
 const label=nav.querySelector<HTMLElement>('[data-focus-label]')!;
 const clock=nav.querySelector<HTMLElement>('[data-focus-timer]')!;
 const next=nav.querySelector<HTMLButtonElement>('[data-focus-next]')!;
 const leave=nav.querySelector<HTMLButtonElement>('[data-focus-exit]')!;
 const skip=nav.querySelector<HTMLButtonElement>('[data-focus-skip]')!;
 next.prepend(createElement(ArrowRight, {'aria-hidden':'true'}));
 leave.prepend(createElement(X, {'aria-hidden':'true'}));
 skip.prepend(createElement(TimerOff, {'aria-hidden':'true'}));
 if(timer!==undefined)clearInterval(timer);
 const updateClock=()=>{
  const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));
  clock.textContent=seconds?'Descanso · '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'';
  skip.hidden=!seconds;
 };
 const paint=()=>{
  index=Math.max(0,Math.min(index,cards.length-1));
  root.classList.toggle('focused-workout',active);
  nav.hidden=!active;
  document.body.classList.toggle('has-focused-workout',active);
  cards.forEach((card,i)=>{
   card.hidden=active&&i!==index;
   if(active&&i===index)card.querySelector<HTMLDetailsElement>('.workout-expand')?.setAttribute('open','');
  });
  if(active){
   label.textContent='Exercício '+(index+1)+' de '+cards.length;
   next.disabled=index===cards.length-1;
   root.scrollTop=0;
  }
  updateClock();
 };
 start.onclick=()=>{if(!cards.length)return;active=true;if(timer===undefined)timer=setInterval(updateClock,1000);paint();leave.focus();};
 leave.onclick=()=>{stopWorkoutFocus();paint();start.focus();};
 next.onclick=()=>{index++;deadline=0;paint();leave.focus();};
 skip.onclick=()=>{deadline=0;updateClock();};
 nav.onkeydown=event=>{if(event.key==='Escape'){stopWorkoutFocus();paint();start.focus();}};
 timer=active?setInterval(updateClock,1000):undefined;
 paint();
}

export function stopWorkoutFocus() {
 active=false;index=0;deadline=0;
 document.getElementById('content')?.classList.remove('focused-workout');
 document.body.classList.remove('has-focused-workout');
 if(timer!==undefined){clearInterval(timer);timer=undefined;}
}
export function startExerciseRest(card:Element) {
 if(!active)return;
 const seconds=Number(card.querySelector<HTMLElement>('[data-rest-seconds]')?.dataset.restSeconds);
 if(seconds>0)deadline=Date.now()+seconds*1000;
}
