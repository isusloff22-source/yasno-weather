'use strict';
// Keep dismissal effects and numeric counters inside existing render/show paths, not DOM observers.
const YasnoMotion=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const pending=new WeakMap();
 const numberFrames=new WeakMap();
 const numberJobs=new WeakMap();
 const numberValues=new WeakMap();
 const activeNumbers=new Set();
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
 function numberTextNode(element,text){
  if(element.children&&element.children.length&&typeof element.insertBefore==='function'){
   let node=element._numberText;
   if(!node||node.parentNode!==element){
    node=null;
    for(let child=element.firstChild;child;child=child.nextSibling){
     if(child.nodeType===3){node=child;break;}
    }
    if(!node){
     node=(element.ownerDocument||document).createTextNode('');
     element.insertBefore(node,element.firstChild||null);
    }
    element._numberText=node;
   }
   node.nodeValue=text;
   return;
  }
  element._numberText=null;
  element.textContent=text;
 }
 function cancelNumber(element){
  if(!element)return;
  const frame=numberFrames.get(element);
  if(frame!=null&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(frame);
  numberFrames.delete(element);
  numberJobs.delete(element);
  activeNumbers.delete(element);
 }
 function resetNumber(element){
  if(!element)return;
  cancelNumber(element);
  numberValues.delete(element);
  if(element.dataset)delete element.dataset.v;
 }
 function settleNumber(element){
  const job=numberJobs.get(element);
  if(!job)return;
  cancelNumber(element);
  numberTextNode(element,job.format(job.to));
  numberValues.set(element,job.to);
  if(element.dataset)element.dataset.v=String(job.to);
 }
 function animateNumber(element,to,format,options){
  if(!element)return;
  format=typeof format==='function'?format:String;
  const opts=options||{};
  cancelNumber(element);
  const target=typeof to==='number'?to:(typeof to==='string'&&to.trim()!==''?Number(to):NaN);
  if(!Number.isFinite(target)){
   numberValues.delete(element);
   if(element.dataset)delete element.dataset.v;
   numberTextNode(element,format(to));
   return;
  }
  let previous=numberValues.get(element);
  if(previous===undefined&&element.dataset&&element.dataset.v!==undefined){
   const parsed=parseFloat(element.dataset.v);
   if(Number.isFinite(parsed))previous=parsed;
  }
  const start=Number.isFinite(previous)?previous:(Number.isFinite(opts.from)?opts.from:0);
  numberValues.set(element,target);
  if(element.dataset)element.dataset.v=String(target);
  if(reduced.matches||start===target||typeof requestAnimationFrame!=='function'){
   numberTextNode(element,format(target));
   return;
  }
  const duration=Number.isFinite(opts.duration)?Math.max(0,opts.duration):650;
  if(!duration){
   numberTextNode(element,format(target));
   return;
  }
  const ease=typeof opts.ease==='function'?opts.ease:p=>1-Math.pow(1-p,3);
  const clock=typeof performance!=='undefined'&&typeof performance.now==='function'?()=>performance.now():()=>Date.now();
  const job={to:target,format};
  numberJobs.set(element,job);
  activeNumbers.add(element);
  numberTextNode(element,format(start===0?0:start));
  let origin=clock(),started=false;
  const step=now=>{
   if(numberJobs.get(element)!==job)return;
   const time=typeof now==='number'?now:clock();
   if(!started&&time<origin)origin=time;
   started=true;
   const elapsed=Math.max(0,time-origin);
   const p=Math.min(1,elapsed/duration);
   if(p>=1){
    numberTextNode(element,format(target));
    numberFrames.delete(element);numberJobs.delete(element);activeNumbers.delete(element);
    return;
   }
   const value=start+(target-start)*ease(p);
   numberTextNode(element,format(value===0?0:value));
   numberFrames.set(element,requestAnimationFrame(step));
  };
  numberFrames.set(element,requestAnimationFrame(step));
 }
 reduced.addEventListener('change',()=>{
  if(!reduced.matches)return;
  document.querySelectorAll('.motion-closing').forEach(element=>{
   const job=pending.get(element);if(!job)return;
   reset(element);job.callback();
  });
  [...activeNumbers].forEach(settleNumber);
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
 return {show,finish,closeDialog,setupDialog,animateNumber,number:animateNumber,setNumber:animateNumber,cancelNumber,resetNumber};
})();
