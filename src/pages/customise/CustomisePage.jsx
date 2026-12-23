import { COLOURS } from '../../data/atelierColours';
import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Check,
  ChevronRight,
  ChevronLeft,
  Bookmark,
  ShoppingBag,
  UploadCloud,
} from 'lucide-react';
import { RevealText } from '../../components/animations/RevealText';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/formatters';
import toast from 'react-hot-toast';

const Customise3DPreview = lazy(() => import('../../components/three/Customise3DPreview'));

const STEPS = [
  '1. Fabric',
  '2. Colour',
  '3. Mekhela Design',
  '4. Sador Border',
  '5. Motifs',
  '6. Finishing',
  '7. Personalisation',
];

const FABRICS = [
  { name: 'Muga Silk', price: 32000, desc: 'Assamese natural golden silk of Assam', days: '4–5 weeks' },
  { name: 'Pat Silk', price: 21000, desc: 'Lustrous mulberry Kesa / Nuni Pat silk', days: '3–4 weeks' },
  { name: 'Eri Silk', price: 16500, desc: 'Ahimsa peace silk with soft organic drape', days: '2–3 weeks' },
  { name: 'Premium Cotton', price: 7800, desc: 'Breathable 100s count Barpeta handloom', days: '2 weeks' },
  { name: 'Muga-Pat Blend', price: 26000, desc: 'Dual sheen combining Pat fluidity with Muga glow', days: '3–4 weeks' },
];



const MEKHELA_DESIGNS = [
  { name: 'Traditional', add: 2500, desc: 'Classic scattered buttis with balanced border proportion' },
  { name: 'Contemporary', add: 1800, desc: 'Clean architectural spacing for modern styling' },
  { name: 'Floral', add: 4200, desc: 'Lush trailing floral creepers across the lower drape' },
  { name: 'Custom', add: 5500, desc: 'Atelier-drawn layout tailored to your exact brief' },
];

const SADOR_BORDERS = [
  { name: 'Traditional', add: 2000, desc: 'Classic 4-inch temple & Gamusa edge border' },
  { name: 'Heavy Woven', add: 6800, desc: 'Dense Bridal Kingkhap & Zari grand pallu' },
  { name: 'Minimal', add: 1000, desc: 'Sleek hairline gold & contrast thread piping' },
  { name: 'Premium Designer', add: 8500, desc: 'Signature layered Kolka & scalloped zari finish' },
];

const MOTIFS = ['Jaapi', 'Kolka', 'Phool', 'Traditional Floral', 'Kingkhap', 'Kopou Phool'];

const FINISHINGS = [
  { name: 'Standard Hand-Hemmed', add: 0, desc: 'Crisp hand-rolled edges & unstitched blouse piece' },
  { name: 'Premium Silk Tassels & Fall', add: 2200, desc: 'Hand-knotted sador fringes + stitched mekhela fall' },
  { name: 'Custom Detailing & Muslin Box', add: 4500, desc: 'Tailored blouse measurement & monogrammed muslin heirloom box' },
];

export function CustomisePage({ active }) {
  const [searchParams] = useSearchParams();
  const baseId = searchParams.get('base');
  const { approvedProducts, submitCustomRequest } = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();

  const baseProduct = useMemo(
    () => (baseId ? approvedProducts.find((p) => p.id === baseId) : null),
    [baseId, approvedProducts]
  );

  const [step, setStep] = useState(0);
  const initialColour = COLOURS.find(c => c.name === searchParams.get('colour')) || COLOURS.find(c => c.name === 'Muga Gold');
  const initialFabric = FABRICS.find(f => f.name === searchParams.get('fabric')) || FABRICS[0];
  const [config, setConfig] = useState({
    fabric: initialFabric.name,
    colourName: initialColour.name,
    colourHex: initialColour.hex,
    mekhelaDesign: 'Traditional',
    sadorBorder: 'Heavy Woven',
    motifs: ['Kolka', 'Phool'],
    finishing: 'Premium Silk Tassels & Fall',
    instructions: '',
    referenceImage: '',
    baseDesignName: '',
  });

  useEffect(() => {
    if (baseProduct) {
      const matchedColour = COLOURS.find((c) =>
        c.name.toLowerCase().includes(baseProduct.colour.toLowerCase())
      );
      setConfig((prev) => ({
        ...prev,
        fabric: FABRICS.some((f) => f.name === baseProduct.fabric) ? baseProduct.fabric : 'Muga Silk',
        colourName: matchedColour ? matchedColour.name : baseProduct.colour,
        colourHex: matchedColour ? matchedColour.hex : '#E8C56B',
        motifs: baseProduct.motifs?.length ? baseProduct.motifs : prev.motifs,
        baseDesignName: baseProduct.name,
      }));
    }
  }, [baseProduct]);

  const estimatedPrice = useMemo(() => {
    const f = FABRICS.find((x) => x.name === config.fabric)?.price || 24000;
    const m = MEKHELA_DESIGNS.find((x) => x.name === config.mekhelaDesign)?.add || 0;
    const b = SADOR_BORDERS.find((x) => x.name === config.sadorBorder)?.add || 0;
    const fin = FINISHINGS.find((x) => x.name === config.finishing)?.add || 0;
    const motifAdd = Math.max(0, config.motifs.length - 1) * 1400;
    return f + m + b + fin + motifAdd;
  }, [config]);

  const deliveryTime = useMemo(
    () => FABRICS.find((x) => x.name === config.fabric)?.days || '3–4 weeks',
    [config.fabric]
  );

  const toggleMotif = (motif) => {
    setConfig((prev) => {
      const exists = prev.motifs.includes(motif);
      if (exists && prev.motifs.length === 1) return prev;
      return {
        ...prev,
        motifs: exists ? prev.motifs.filter((m) => m !== motif) : [...prev.motifs, motif],
      };
    });
  };

  const handleReferenceUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setConfig((prev) => ({ ...prev, referenceImage: URL.createObjectURL(file) }));
  };

  const handleSaveDesign = async () => {
    if(user?.role!=='customer')return toast.error('Sign in as a customer to save a design.');
    const payload = {
      customerId: user.id,
      name: config.baseDesignName
        ? `Customised ${config.baseDesignName}`
        : `Bespoke ${config.colourName} ${config.fabric}`,
      fabric: config.fabric,
      colour: config.colourHex,
      colourName: config.colourName,
      mekhelaDesign: config.mekhelaDesign,
      sadorBorder: config.sadorBorder,
      motifs: config.motifs,
      finishing: config.finishing,
      instructions: config.instructions,
      estimatedPrice,
      deliveryEstimate: deliveryTime,
      customerName: user.name,
      email: user.email,
    };
    if(/^[a-f0-9-]{36}$/i.test(baseProduct?.designerId))payload.assignedDesignerId=baseProduct.designerId;
    if(await submitCustomRequest(payload))navigate('/account/dashboard?tab=custom');
  };

  return (
    <div hidden={!active}>
      <section className="bg-burgundy text-ivory store-section border-b border-gold/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.26em] text-gold font-semibold">
              7-Step Interactive Atelier
            </p>
            <RevealText as="h1" className="font-display text-3xl md:text-5xl text-ivory mt-1">
              Designed by You. Woven for You.
            </RevealText>
            {baseProduct && (
              <p className="text-xs text-champagne mt-2">
                Customising inspiration from: <strong className="text-gold">{baseProduct.name}</strong> by{' '}
                {baseProduct.designerName}
              </p>
            )}
          </div>
          <div className="bg-[#4A1223] border border-gold/40 px-5 py-3 text-right">
            <p className="text-[10px] uppercase tracking-widest text-champagne">
              Live Loom Estimate
            </p>
            <p className="font-display text-2xl text-gold">{formatINR(estimatedPrice)}</p>
            <p className="text-[11px] text-champagne">Est. weaving: {deliveryTime}</p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 store-section">
        {/* Progress Thread Stepper */}
        <div className="mb-8 overflow-x-auto pb-2">
          <div className="flex items-center justify-between min-w-[680px] gap-2">
            {STEPS.map((label, idx) => {
              const active = idx === step;
              const completed = idx < step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setStep(idx)}
                  className={`flex-1 py-2.5 px-3 text-xs border text-center transition-colors ${
                    active
                      ? 'bg-burgundy text-ivory border-burgundy font-medium'
                      : completed
                      ? 'bg-beige text-burgundy border-gold'
                      : 'bg-white text-muted border-champagne'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left 3D Preview + Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            {active && <Suspense fallback={<div className="h-80 sm:h-96 skeleton-shimmer border border-gold/40" />}>
              <Customise3DPreview
                fabricType={config.fabric}
                fabricHex={config.colourHex}
                borderStyle={config.sadorBorder}
                mekhelaPattern={config.mekhelaDesign}
                motifName={config.motifs[0] || 'Kolka'}
              />
            </Suspense>}

            <div className="bg-white border border-champagne p-5 space-y-3">
              <h3 className="font-display text-lg text-burgundy border-b border-champagne/60 pb-2">
                Your Loom Specification
              </h3>
              <dl className="grid grid-cols-2 gap-y-2 text-xs">
                <dt className="text-muted">Silk / Fabric</dt>
                <dd className="font-medium text-right">{config.fabric}</dd>
                <dt className="text-muted">Colour</dt>
                <dd className="font-medium text-right inline-flex items-center justify-end gap-1.5">
                  <span
                    className="w-3 h-3 rounded-full border border-charcoal/30 inline-block"
                    style={{ backgroundColor: config.colourHex }}
                  />
                  {config.colourName}
                </dd>
                <dt className="text-muted">Mekhela Pattern</dt>
                <dd className="font-medium text-right">{config.mekhelaDesign}</dd>
                <dt className="text-muted">Sador Border</dt>
                <dd className="font-medium text-right">{config.sadorBorder}</dd>
                <dt className="text-muted">Motifs</dt>
                <dd className="font-medium text-right">{config.motifs.join(', ')}</dd>
                <dt className="text-muted">Finishing</dt>
                <dd className="font-medium text-right">{config.finishing}</dd>
              </dl>
              <div className="pt-3 border-t border-champagne/60 flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-secondary">Estimated Total</span>
                <span className="font-display text-xl text-burgundy font-semibold">
                  {formatINR(estimatedPrice)}
                </span>
              </div>
            </div>
          </div>

          {/* Right Step Controls */}
          <div className="lg:col-span-7 bg-white border border-champagne p-6 md:p-8 min-h-[460px] flex flex-col justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {step === 0 && (
                  <>
                    <div>
                      <h2 className="font-display text-2xl text-burgundy">Choose Your Handloom Fabric</h2>
                      <p className="text-sm text-muted mt-1">
                        Every base yarn is sourced directly from Assamese sericulture cooperatives.
                      </p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3.5">
                      {FABRICS.map((f) => {
                        const active = config.fabric === f.name;
                        return (
                          <button
                            key={f.name}
                            type="button"
                            onClick={() => setConfig({ ...config, fabric: f.name })}
                            className={`text-left p-4 border transition-all ${
                              active
                                ? 'border-burgundy bg-beige/70 ring-1 ring-gold'
                                : 'border-champagne hover:border-burgundy'
                            }`}
                          >
                            <div className="flex justify-between items-baseline">
                              <span className="font-display text-lg text-burgundy">{f.name}</span>
                              <span className="text-xs font-semibold text-gold-dark">
                                Base {formatINR(f.price)}
                              </span>
                            </div>
                            <p className="text-xs text-secondary mt-1">{f.desc}</p>
                            <p className="text-[11px] text-muted mt-2">Weave time: {f.days}</p>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {step === 1 && (
                  <>
                    <div>
                      <h2 className="font-display text-2xl text-burgundy">Select Dye & Silk Shade</h2>
                      <p className="text-sm text-muted mt-1">
                        Choose a classic Assamese palette or pick a bespoke custom hex tint.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                      {COLOURS.map((col) => {
                        const active = config.colourName === col.name;
                        return (
                          <button
                            key={col.name}
                            type="button"
                            onClick={() =>
                              setConfig({ ...config, colourName: col.name, colourHex: col.hex })
                            }
                            className={`p-3 border text-center transition-all ${
                              active ? 'border-burgundy ring-1 ring-gold bg-beige/50' : 'border-champagne'
                            }`}
                          >
                            <div
                              className="w-12 h-12 mx-auto border border-charcoal/20 mb-2"
                              style={{ backgroundColor: col.hex }}
                            />
                            <span className="text-xs font-medium text-charcoal">{col.name}</span>
                          </button>
                        );
                      })}
                      <label className="p-3 border border-champagne text-center cursor-pointer flex flex-col items-center justify-center">
                        <input
                          type="color"
                          value={config.colourHex}
                          onChange={(e) =>
                            setConfig({
                              ...config,
                              colourName: 'Custom Shade',
                              colourHex: e.target.value,
                            })
                          }
                          className="w-12 h-10 border-0 cursor-pointer mb-1.5"
                        />
                        <span className="text-xs font-medium text-burgundy">Custom Picker</span>
                      </label>
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <div>
                      <h2 className="font-display text-2xl text-burgundy">Mekhela Body Pattern</h2>
                      <p className="text-sm text-muted mt-1">
                        Define how woven motifs are distributed across the lower Mekhela drape.
                      </p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {MEKHELA_DESIGNS.map((d) => {
                        const active = config.mekhelaDesign === d.name;
                        return (
                          <button
                            key={d.name}
                            type="button"
                            onClick={() => setConfig({ ...config, mekhelaDesign: d.name })}
                            className={`text-left p-4 border ${
                              active ? 'border-burgundy bg-beige/70 ring-1 ring-gold' : 'border-champagne'
                            }`}
                          >
                            <div className="flex justify-between">
                              <span className="font-display text-lg text-burgundy">{d.name}</span>
                              <span className="text-xs text-gold-dark font-semibold">
                                +{formatINR(d.add)}
                              </span>
                            </div>
                            <p className="text-xs text-secondary mt-1">{d.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <div>
                      <h2 className="font-display text-2xl text-burgundy">Sador Design & Border</h2>
                      <p className="text-sm text-muted mt-1">
                        Select the weight and intricacy of your Sador pallu and side borders.
                      </p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {SADOR_BORDERS.map((b) => {
                        const active = config.sadorBorder === b.name;
                        return (
                          <button
                            key={b.name}
                            type="button"
                            onClick={() => setConfig({ ...config, sadorBorder: b.name })}
                            className={`text-left p-4 border ${
                              active ? 'border-burgundy bg-beige/70 ring-1 ring-gold' : 'border-champagne'
                            }`}
                          >
                            <div className="flex justify-between">
                              <span className="font-display text-lg text-burgundy">{b.name}</span>
                              <span className="text-xs text-gold-dark font-semibold">
                                +{formatINR(b.add)}
                              </span>
                            </div>
                            <p className="text-xs text-secondary mt-1">{b.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {step === 4 && (
                  <>
                    <div>
                      <h2 className="font-display text-2xl text-burgundy">Heritage Assamese Motifs</h2>
                      <p className="text-sm text-muted mt-1">
                        Select one or more traditional motifs to weave into your border & buttis.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                      {MOTIFS.map((m) => {
                        const active = config.motifs.includes(m);
                        return (
                          <button
                            key={m}
                            type="button"
                            onClick={() => toggleMotif(m)}
                            className={`p-4 border flex items-center justify-between text-left ${
                              active
                                ? 'bg-burgundy text-ivory border-burgundy'
                                : 'bg-ivory/40 text-charcoal border-champagne hover:border-burgundy'
                            }`}
                          >
                            <span className="font-display text-base">{m}</span>
                            {active && <Check className="w-4 h-4 text-gold" />}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {step === 5 && (
                  <>
                    <div>
                      <h2 className="font-display text-2xl text-burgundy">Atelier Finishing</h2>
                      <p className="text-sm text-muted mt-1">
                        Choose tailoring readiness, hand-knotted tassels, and heirloom presentation.
                      </p>
                    </div>
                    <div className="space-y-3">
                      {FINISHINGS.map((fin) => {
                        const active = config.finishing === fin.name;
                        return (
                          <button
                            key={fin.name}
                            type="button"
                            onClick={() => setConfig({ ...config, finishing: fin.name })}
                            className={`w-full text-left p-4 border flex items-center justify-between gap-4 ${
                              active ? 'border-burgundy bg-beige/70 ring-1 ring-gold' : 'border-champagne'
                            }`}
                          >
                            <div>
                              <p className="font-display text-lg text-burgundy">{fin.name}</p>
                              <p className="text-xs text-secondary mt-0.5">{fin.desc}</p>
                            </div>
                            <span className="text-xs font-semibold text-gold-dark shrink-0">
                              {fin.add === 0 ? 'Included' : `+${formatINR(fin.add)}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {step === 6 && (
                  <>
                    <div>
                      <h2 className="font-display text-2xl text-burgundy">Personalisation & Summary</h2>
                      <p className="text-sm text-muted mt-1">
                        Add custom measurements, pallu initials, or upload an inspiration sketch.
                      </p>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs uppercase tracking-wider font-medium text-charcoal mb-1.5">
                          Weaving Instructions / Blouse Notes
                        </label>
                        <textarea
                          rows={4}
                          value={config.instructions}
                          onChange={(e) => setConfig({ ...config, instructions: e.target.value })}
                          placeholder="E.g., Weave subtle gold initials on inner pallu; Mekhela height 41 inches..."
                          className="w-full border border-champagne p-3 text-sm focus:outline-none focus:border-burgundy"
                        />
                      </div>

                      <div>
                        <label className="block text-xs uppercase tracking-wider font-medium text-charcoal mb-1.5">
                          Reference Sketch / Inspiration Image (Optional)
                        </label>
                        <label className="flex items-center gap-3 border border-dashed border-gold/60 bg-ivory/70 p-3.5 cursor-pointer">
                          <UploadCloud className="w-5 h-5 text-burgundy" />
                          <span className="text-xs text-charcoal">
                            {config.referenceImage ? 'Reference uploaded — click to change' : 'Upload motif or colour reference'}
                          </span>
                          <input type="file" accept="image/*" onChange={handleReferenceUpload} className="hidden" />
                        </label>
                        {config.referenceImage && (
                          <img
                            src={config.referenceImage}
                            alt="Reference preview"
                            className="mt-2 h-24 w-24 object-cover border border-champagne"
                          />
                        )}
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3 pt-2">
                        <button
                          type="button"
                          onClick={handleSaveDesign}
                          className="py-3.5 px-4 border border-burgundy text-burgundy text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-beige transition-colors"
                        >
                          <Bookmark className="w-4 h-4" />
                          <span>Submit for Approval</span>
                        </button>
                        <p className="text-sm">Once approved, add your design to the bag from your dashboard.</p>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Step Navigation Footer */}
            <div className="flex items-center justify-between pt-6 mt-6 border-t border-champagne/70">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-widest border border-champagne disabled:opacity-70 hover:border-burgundy"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
                >
                  <span>Next Step</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <span className="text-xs text-gold-dark font-medium inline-flex items-center gap-1">
                  <Sparkles className="w-4 h-4" /> Ready to Commission
                </span>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
