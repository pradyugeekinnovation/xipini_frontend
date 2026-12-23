import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { useReducedMotion } from '../../hooks/useReducedMotion';
const WovenSilk=React.lazy(()=>import('./WovenSilk'));

const swatches = [
  { name: 'Deep Burgundy', dye: '#861538' },
  { name: 'Forest Green', dye: '#075A50' },
  { name: 'Royal Blue', dye: '#203B70' },
];

export default function FabricDrapingCanvas() {
  const [shade, setShade] = useState(swatches[1]);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const ref=React.useRef(null);
  const [near,setNear]=useState(false);
  React.useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){setNear(true);observer.disconnect();}
    },{rootMargin:'240px'});
    observer.observe(ref.current);
    return ()=>observer.disconnect();
  },[]);
  const still=<div className="silk-still" style={{backgroundColor:shade.dye}}/>;
  return (
    <div ref={ref} className="border border-gold/60 bg-[#1b0813] p-2 shadow-2xl">
      <div className="relative aspect-[16/10] overflow-hidden">
        {near&&!reduced&&!navigator.connection?.saveData?<React.Suspense fallback={still}><WovenSilk colour={shade.dye} paused={paused} /></React.Suspense>:still}
        {!reduced && <button type="button" onClick={()=>setPaused(!paused)}
          aria-label={paused?'Play silk animation':'Pause silk animation'}
          className="absolute right-3 top-3 bg-black/60 border border-ivory/50 p-3 rounded-full text-ivory">
          {paused ? <Play size={15}/> : <Pause size={15}/>}
        </button>}
      </div>
      <div className="p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {swatches.map(s => <button key={s.name} type="button" aria-label={s.name}
            title={s.name} aria-pressed={s===shade} onClick={()=>setShade(s)}
            style={{backgroundColor:s.dye}}
            className="rounded-full h-8 w-8 border border-white/50 aria-pressed:ring-2 ring-gold ring-offset-2 ring-offset-[#1b0813]"/>)}
          <span className="text-xs text-ivory" aria-live="polite">{shade.name}</span>
        </div>
        <Link className="text-gold text-xs inline-flex items-center gap-1 hover:underline"
          to={'/custom-design?'+new URLSearchParams({colour:shade.name,fabric:'Pat Silk'})}>
          Design in this shade <ArrowUpRight size={16}/>
        </Link>
      </div>
    </div>
  );
}
