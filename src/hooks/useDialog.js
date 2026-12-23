import { useLayoutEffect, useRef } from 'react';

// Only the topmost panel handles keys when a dialog opens over a drawer.
const stack=[];
let overflow;
export function useDialog(open,close){
  const ref=useRef(null);
  const dismiss=useRef(close);
  dismiss.current=close;
  useLayoutEffect(()=>{
    const panel=ref.current;
    if(!open||!panel)return;
    const trigger=document.activeElement;
    if(!stack.length)overflow=document.body.style.overflow;
    const controls=()=>[...panel.querySelectorAll('a[href],button,input,textarea,select,[tabindex]')]
      .filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length&&!el.closest('[inert]'));
    const focus=el=>(el||panel).focus({preventScroll:true});
    const top=()=>stack.at(-1)===panel;
    const redirect=e=>{
      if(top()&&!panel.contains(e.target))focus(controls()[0]);
    };
    function keyboard(e){
      if(!top())return;
      if(e.key==='Escape'){
        e.preventDefault();
        e.stopPropagation();
        dismiss.current();
      }
      if(e.key==='Tab'){
        const items=controls(),first=items[0],last=items.at(-1);
        if(!first||document.activeElement===(e.shiftKey?first:last)||document.activeElement===panel){
          e.preventDefault();
          focus(e.shiftKey?last:first);
        }
      }
    }
    stack.push(panel);
    document.body.style.overflow='hidden';
    document.addEventListener('keydown',keyboard,true);
    document.addEventListener('focusin',redirect);
    focus(panel.querySelector('[data-initial-focus]')||controls()[0]);
    return ()=>{
      const restore=top();
      stack.splice(stack.lastIndexOf(panel),1);
      document.removeEventListener('keydown',keyboard,true);
      document.removeEventListener('focusin',redirect);
      if(!stack.length)document.body.style.overflow=overflow;
      if(restore)queueMicrotask(()=>{
        if(trigger?.isConnected&&(!stack.length||stack.at(-1).contains(trigger)))focus(trigger);
      });
    };
  },[open]);
  return ref;
}
