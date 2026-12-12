'use strict';
// Keep dismissal effects inside the existing show/hide paths, not DOM observers.
const YasnoMotion=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const pending=new WeakMap();
 function reset(element){
  const job=pending.get(element);
  if(job){clearTimeout(job.timer);pending.delete(element);}
  element.classList.remove('motion-closing');
 }
 function finish(element,callback){
  if(pending.has(element))return;
  if(reduced.matches){callback();return;}
  element.classList.add('motion-closing');
  const job={callback,timer:setTimeout(()=>{
   pending.delete(element);element.classList.remove('motion-closing');callback();
  },200)};
  pending.set(element,job);
 }
 reduced.addEventListener('change',()=>{
  if(!reduced.matches)return;
  document.querySelectorAll('.motion-closing').forEach(element=>{
   const job=pending.get(element);if(!job)return;
   reset(element);job.callback();
  });
 });
 function show(element,callback){reset(element);callback();}
 function closeDialog(dialog){if(dialog.open)finish(dialog,()=>dialog.close());}
 function setupDialog(dialog){
  dialog.addEventListener('cancel',event=>{event.preventDefault();closeDialog(dialog);});
  dialog.addEventListener('close',()=>reset(dialog));
  dialog.addEventListener('click',event=>{
   if(event.target!==dialog)return;
   const r=dialog.getBoundingClientRect();
   if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeDialog(dialog);
  });
 }
 return {show,finish,closeDialog,setupDialog};
})();
