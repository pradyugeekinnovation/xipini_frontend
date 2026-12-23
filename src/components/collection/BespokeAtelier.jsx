import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { MagneticButton } from '../animations/MagneticButton';
import { COLOURS } from '../../data/atelierColours';

const looks = [
  { shade: 'Muga Gold', fabric: 'Muga Silk', photo: 'muga-gold-sador', position: '50% 53%' },
  { shade: 'Warm Ivory', fabric: 'Pat Silk', photo: 'pat-ivory-crimson', position: '50% 35%' },
  { shade: 'Traditional Red', fabric: 'Pat Silk', photo: 'bridal-mekhela', position: '50% 32%' },
  { shade: 'Forest Green', fabric: 'Muga Silk', photo: 'lounge-emerald-muga', position: '50% 30%' },
];

export function BespokeAtelier() {
  const [selected, setSelected] = useState(0);
  const look = looks[selected];
  const params = new URLSearchParams({ fabric: look.fabric, colour: look.shade });

  return (
    <section aria-labelledby="atelier-heading" className="bg-ivory px-4 sm:px-8 store-section">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 bg-[#f6ead8]">
        <figure className="relative overflow-hidden bg-burgundy aspect-[5/4] sm:aspect-[16/10] lg:aspect-auto">
          {looks.map(({ photo, position }, i) => (
            <img key={photo} src={`/images/${photo}.jpg`} alt="" loading="lazy"
              style={{ objectPosition: position }}
              className={`absolute inset-0 w-full h-full object-cover motion-safe:transition-all motion-safe:duration-700 ${selected === i ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`} />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-[#210910]/85 via-transparent to-transparent" />
          <div className="absolute inset-3 md:inset-5 border border-[#f7dd9b]/60" />
          <figcaption className="absolute inset-x-8 bottom-7 md:inset-x-12 md:bottom-10 flex items-end justify-between text-ivory">
            <div>
              <p className="uppercase text-[10px] tracking-[0.26em] text-champagne mb-1">Fabric inspiration</p>
              <p className="font-editorial text-3xl md:text-4xl italic">{look.fabric}</p>
            </div>
            <span className="font-editorial text-xl">0{selected + 1} &nbsp;/&nbsp; 0{looks.length}</span>
          </figcaption>
        </figure>

        <div className="relative overflow-hidden px-6 py-9 sm:p-12 xl:p-16">
          <div aria-hidden="true" className="absolute -top-12 -right-16 w-56 h-72 opacity-20 pointer-events-none"
            style={{background: 'url(/images/woven-diamond.svg) center / 64px 86px', maskImage: 'linear-gradient(225deg,black,transparent 72%)'}} />
          <div className="relative">
            <p className="flex items-center gap-3 text-[10px] md:text-xs font-medium tracking-[0.26em] text-burgundy uppercase">
              <span className="h-px w-10 bg-gold" /> The xipini atelier
            </p>
            <h2 id="atelier-heading" className="mt-5 text-burgundy font-display text-[clamp(2rem,4vw,3.8rem)] leading-[1.13]">
              Designed by you.<br />
              <em className="font-editorial text-[1.17em]">Woven for you.</em>
            </h2>
            <p className="mt-4 font-editorial text-xl sm:text-2xl leading-snug max-w-md">
              Start with a shade. Choose the border and motifs for your Mekhela Sador, then see the drape in 3D.
            </p>
            <fieldset className="mt-7 pt-4">
              <legend className="text-sm">
                <span className="text-[10px] tracking-[0.18em] uppercase font-semibold">Silk palette</span>
                <span aria-live="polite" className="ml-3 pl-3 border-l border-gold text-burgundy">{look.shade}</span>
              </legend>
              <div className="flex gap-2 sm:gap-4">
                {looks.map(({ shade, fabric }, i) => (
                  <button key={shade} type="button" aria-label={shade + ', ' + fabric} title={shade}
                    aria-pressed={i === selected} onClick={() => setSelected(i)}
                    className={`w-12 h-12 rounded-full border p-[3px] transition-colors hover:border-burgundy focus-visible:outline-burgundy ${i === selected ? 'border-burgundy' : 'border-transparent'}`}>
                    <span className="flex h-full w-full items-center justify-center rounded-full shadow-inner"
                      style={{ backgroundColor: COLOURS.find(c => c.name === shade).hex,
                        backgroundImage: 'linear-gradient(120deg, #0002, transparent 24%, #fff5 47%, #0001 69%, #fff3)' }}>
                      {i === selected && <Check size={17} className={i < 2 ? 'text-burgundy' : 'text-ivory'} />}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="mt-7">
              <MagneticButton to={'/custom-design?' + params} className="!px-5 sm:!px-7">
                Start designing <ArrowRight className="ml-3 w-4 h-4" />
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
