import { BackToHome } from './BackToHome';
import { PasswordInput } from '../../components/common/PasswordInput';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { XipiniLogo } from '../../components/common/AssameseMotifs';
import { ApplicationDocuments } from '../../components/designer/ApplicationDocuments';
import { ImageUploader } from '../../components/common/ImageUploader';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const steps = [
  ['Studio', 'Tell us about your studio', 'Enter your contact details and studio location.'],
  ['Portfolio', 'Show us your craft', 'Introduce your work and choose the images for your public profile.'],
  ['Documents', 'Attach your documents', 'These files are for the application review only.'],
  ['Review', 'Review your application', 'Check your details and create your studio login.'],
];

export function DesignerRegisterPage() {
  const { registerDesigner, busy } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedDesigner, setSubmittedDesigner] = useState(null);
  const [files, setFiles] = useState({});
  const [form, setForm] = useState({
    name: '',
    labelName: '',
    email: '',
    phone: '',
    city: 'Sualkuchi', district:'Kamrup', pin:'781103', sellerType:'Independent Designer',
    yearsExperience: 5,
    specialisation: 'Muga & Pat Bridal',
    bio: '',
    portfolioImages: ['/images/muga-gold-sador.jpg', '/images/weaver-loom.jpg'],
    instagram: '',
    website: '',
    password: '',
    confirmPassword: '',
    agree: false,
  });


  const inputStyle = 'w-full min-w-0 bg-[#fffcf7] text-charcoal border border-champagne p-3 mt-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-burgundy focus:border-burgundy';
  function field(key, title, options = {}) {
    const {optional, ...props} = options;
    return <label className="block text-xs font-medium text-charcoal min-w-0">
      {title} {optional ? <span className="font-normal text-muted">(optional)</span> : <span className="text-burgundy">*</span>}
      <input className={inputStyle} name={key} required={!optional} value={form[key]} {...props}
        onChange={e => setForm({...form, [key]: e.target.value})} />
    </label>;
  }

  function goTo(index) {
    setErrorMsg('');
    setStep(index);
    window.scrollTo(0,0);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    if (step === 0) {
      if (![form.name, form.labelName, form.phone, form.city, form.district].every(v => v.trim()))
        return setErrorMsg('Complete all the studio fields.');
      if (!/^[1-9]\d{5}$/.test(form.pin) || form.pin === '999999')
        return setErrorMsg('Choose a serviceable six-digit PIN.');
    }
    if (step === 1 && !form.bio.trim()) return setErrorMsg('Please add your studio story.');
    if (step >= 2 && !(files.photo && files.proof && files.signature))
      return setErrorMsg('Please attach a photo, ID proof and signature.');
    if (step < 3) return goTo(step + 1);
    if (form.password !== form.confirmPassword) return setErrorMsg('Passwords do not match.');
    const res = await registerDesigner(form, files);
    if (!res.ok) {
      setErrorMsg(res.error);
      toast.error(res.error);
      return;
    }

    setSubmittedDesigner(res.user);
    toast.success('Designer application submitted for curator review!');
  };


  return (
    <main className="min-h-screen bg-ivory silk-texture px-4 sm:px-8 pb-12">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-center py-5">
          <Link to="/" aria-label="xipini home"><XipiniLogo /></Link>
          <Link to="/designer/login" className="text-xs text-burgundy">
            Already applied? <span className="underline underline-offset-4">Sign in</span>
          </Link>
        </header>
        {!submittedDesigner && <div className="mb-4"><BackToHome /></div>}
        {submittedDesigner ? (
          <div className="bg-white border border-gold max-w-2xl mx-auto p-6 sm:p-10 text-center space-y-5 shadow-luxury">
            <CheckCircle2 className="w-14 h-14 text-emerald-800 mx-auto" />
            <p className="text-xs uppercase tracking-[0.26em] text-gold-dark font-semibold">
              Application Received
            </p>
            <h1 className="font-display text-3xl text-burgundy">
              Submitted for Curator Review
            </h1>
            <p className="text-sm text-secondary max-w-lg mx-auto leading-relaxed">
              Thank you, <strong>{submittedDesigner.name}</strong>. Your studio{' '}
              <strong>{submittedDesigner.labelName}</strong> ({submittedDesigner.email}) is now
              registered and <strong>Pending</strong> review by the xipini Admin Curator.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/designer/dashboard')}
                className="px-6 py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest"
              >
                Open Designer Portal
              </button>
              <Link
                to="/"
                className="px-6 py-3 border border-champagne text-xs uppercase tracking-widest"
              >
                Back to Home
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[36%_1fr] shadow-luxury border border-champagne bg-white">
            <aside className="relative overflow-hidden bg-burgundy text-ivory flex flex-col justify-end p-6 sm:p-9 lg:p-10">
              <img src="/images/weaver-loom.jpg" alt="" className="absolute inset-0 w-full h-full object-cover object-center" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2a0815] via-[#430e23]/60 to-black/15" />
              <div className="absolute inset-3 border border-gold/60 pointer-events-none" />
              <div className="relative">
                <p className="uppercase text-[10px] tracking-[0.24em] text-champagne flex gap-3 items-center"><span className="w-8 h-px bg-gold"/> Sell with xipini</p>
                <p className="mt-3 font-display text-3xl lg:text-5xl leading-tight">Bring your craft<br/><em className="font-editorial text-champagne">to xipini.</em></p>
                <p className="hidden lg:block font-editorial text-xl leading-snug mt-4 mb-3">Join designers, boutiques and weavers from across Assam.</p>
              </div>
            </aside>
            <form onSubmit={handleSubmit} className="min-w-0 p-5 sm:p-9 xl:p-12 space-y-6">
              <ol className="grid grid-cols-4">
                {steps.map(([label],i) => (
                  <li key={label} aria-current={i===step?'step':undefined} className="relative text-center">
                    {i>0 && <span className={'absolute top-4 right-1/2 w-full h-px '+(i<=step?'bg-gold':'bg-champagne')} />}
                    <button type="button" disabled={i>=step} onClick={()=>goTo(i)} className="relative w-full">
                      <span className={'mx-auto grid place-items-center w-8 h-8 rounded-full text-xs border '+(i===step?'bg-burgundy text-ivory border-burgundy ring-4 ring-beige':i<step?'bg-beige text-burgundy border-gold':'bg-white border-champagne text-secondary')}>
                        {i<step?<Check size={15}/>:i+1}
                      </span>
                      <span className={'block mt-2 text-[10px] sm:text-xs '+(i===step?'font-semibold text-burgundy':'text-secondary')}>{label}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div aria-live="polite" className="pt-4 border-t border-champagne">
                <p className="text-[10px] uppercase tracking-[0.22em] text-burgundy">Designer application &middot; {step+1} / 4</p>
                <h1 className="font-display text-2xl sm:text-3xl text-burgundy mt-2">{steps[step][1]}</h1>
                <p className="text-xs text-secondary mt-2 leading-relaxed">{steps[step][2]}</p>
              </div>

              {step===0 && <div className="grid sm:grid-cols-2 gap-4">
                {field('name','Designer name',{placeholder:'Bornali Kalita'})}
                {field('labelName','Studio or label',{placeholder:'Kamrup Heritage Looms'})}
                {field('email','Email',{type:'email',placeholder:'studio@example.com'})}
                {field('phone','Phone',{type:'tel',placeholder:'+91 00000 00000'})}
                <label className="text-xs font-medium text-charcoal">Studio type *
                  <select className={inputStyle} value={form.sellerType} onChange={e=>setForm({...form,sellerType:e.target.value})}>
                    <option>Independent Designer</option><option>Boutique</option><option>Weaver / Artisan</option>
                  </select>
                </label>
                {field('district','Assam district')}
                {field('city','Town or village')}
                {field('pin','Pickup and return PIN',{inputMode:'numeric',maxLength:6})}
              </div>}

              {step===1 && <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  {field('specialisation','Specialisation')}
                  {field('yearsExperience','Years of experience',{type:'number',min:1})}
                  {field('instagram','Instagram',{optional:true,placeholder:'@yourlabel'})}
                  {field('website','Portfolio URL',{optional:true,placeholder:'https://...'})}
                </div>
                <label className="block text-xs font-medium">Studio story *
                  <textarea name="bio" className={inputStyle} rows={3} required placeholder="Tell us about your weavers, techniques and signature motifs."
                    value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})} />
                </label>
                <ImageUploader label="Public portfolio" images={form.portfolioImages}
                  onChange={portfolioImages=>setForm(prev=>({...prev,portfolioImages}))} max={4} />
              </div>}

              {step===2 && <ApplicationDocuments files={files} setFiles={setFiles} />}

              {step===3 && <div className="space-y-5">
                <div className="bg-ivory border-l-2 border-gold p-4 space-y-2 text-sm break-words">
                  <h2 className="font-display text-xl text-burgundy">{form.labelName}</h2>
                  <p>{form.name} &middot; {form.sellerType}</p>
                  <p>{form.email} &middot; {form.phone}</p>
                  <p>{form.city}, {form.district} &middot; {form.pin}</p>
                  <button type="button" className="flex items-center gap-2 text-xs text-burgundy underline" onClick={()=>goTo(2)}>
                    <Check size={14}/> Review 3 attached files
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {['password', 'confirmPassword'].map(key => (
                    <div key={key} className="space-y-1.5">
                      <label htmlFor={key} className="block text-xs font-medium text-charcoal">
                        {key === 'password' ? 'Password' : 'Confirm password'} *
                      </label>
                      <PasswordInput
                        id={key} name={key} autoComplete="new-password" minLength={8}
                        placeholder={key === 'password' ? 'At least 8 characters' : ''}
                        value={form[key]}
                        onChange={e => setForm({ ...form, [key]: e.target.value })}
                      />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-secondary">The default commission is 15%. The curator confirms your rate on approval.</p>
                <label className="flex gap-3 text-xs leading-relaxed">
                  <input type="checkbox" required checked={form.agree} onChange={e=>setForm({...form,agree:e.target.checked})} className="accent-burgundy" />
                  I confirm that my weaves are authentic handloom and accept the xipini Designer Terms.
                </label>
              </div>}

              {errorMsg && <p role="alert" className="text-xs text-rose-800 bg-rose-50 p-3">{errorMsg}</p>}
              <div className="flex items-center justify-between gap-2 pt-5 border-t border-champagne">
                <button type="button" disabled={!step} onClick={()=>goTo(step-1)} className="inline-flex items-center gap-1 text-burgundy text-xs disabled:invisible">
                  <ChevronLeft size={16}/> Back
                </button>
                <button type="submit" disabled={busy} className="inline-flex items-center gap-2 px-4 sm:px-6 py-3 bg-burgundy text-ivory text-xs uppercase tracking-wider hover:bg-maroon">
                  {step===3?'Submit application':'Continue'} <ChevronRight size={16}/>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
