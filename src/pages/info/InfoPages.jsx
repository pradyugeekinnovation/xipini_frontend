import { api } from '../../utils/api';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, MapPin, Phone, CheckCircle2 } from 'lucide-react';
import { PageTransition } from '../../components/animations/PageTransition';
import { RevealText } from '../../components/animations/RevealText';
import { ParallaxImage } from '../../components/animations/ParallaxImage';
import { FormInput } from '../../components/common/FormInput';
import { JaapiMotif } from '../../components/common/AssameseMotifs';
import toast from 'react-hot-toast';

export function AboutPage() {
  return (
    <PageTransition pageTitle="About xipini">
      <section className="bg-burgundy text-ivory store-section">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-4">
          <p className="text-xs uppercase tracking-[0.26em] text-gold font-semibold">Our Heritage</p>
          <RevealText as="h1" className="font-display text-4xl md:text-5xl text-ivory">
            The Heritage of Assam, Woven for You.
          </RevealText>
          <p className="font-editorial text-xl text-champagne max-w-2xl mx-auto">
            Named after the Assamese word for master weaver — <em>xipini</em> (শিপিনী) — we exist
            to honour Assam’s loom houses and bring authentic Mekhela Sador couture to the world.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 store-section grid md:grid-cols-2 gap-y-6 gap-x-10 items-center">
        <ParallaxImage
          src="/images/weaver-loom.jpg"
          alt="Master Assamese Weaver"
          className="aspect-[4/3] border border-champagne"
        />
        <div className="space-y-4 text-sm text-charcoal leading-relaxed">
          <h2 className="font-display text-3xl text-burgundy">From Sualkuchi Looms to Global Wardrobes</h2>
          <p>
            xipini partners directly with independent Assamese designers and heritage weaving guilds
            across Sualkuchi, Jorhat, Sibsagar, Majuli, Tezpur, Dibrugarh, and Barpeta.
          </p>
          <p>
            Every design undergoes rigorous provenance curation for pure Golden Muga, Kesa Pat,
            Ahimsa Eri, and hand-spun cotton before reaching our storefront.
          </p>
          <Link
            to="/designer/register"
            className="inline-block mt-2 px-6 py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest"
          >
            Join as an Assamese Designer
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}

export function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <PageTransition pageTitle="Contact Concierge">
      <div className="max-w-5xl mx-auto px-4 store-section grid md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-5">
          <p className="text-xs uppercase tracking-widest text-gold-dark font-semibold">Guwahati Salon</p>
          <h1 className="font-display text-3xl md:text-4xl text-burgundy">Speak with Our Concierge</h1>
          <p className="text-sm text-secondary leading-relaxed">
            Whether tracking a bridal loom, requesting custom measurements, or inquiring about designer
            onboarding, our Assam concierge team responds within 4 business hours.
          </p>
          <div className="space-y-3 text-sm pt-2">
            <p className="flex items-center gap-2.5"><MapPin className="w-4 h-4 text-burgundy" /> House 14, Panbazar Heritage Lane, Guwahati 781001</p>
            <p className="flex items-center gap-2.5"><Phone className="w-4 h-4 text-burgundy" /> +91 361 248 9100</p>
            <p className="flex items-center gap-2.5"><Mail className="w-4 h-4 text-burgundy" /> concierge@xipini.in</p>
          </div>
        </div>

        <div className="md:col-span-7 bg-white border border-champagne p-6 md:p-8">
          {sent ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-800 mx-auto" />
              <h3 className="font-display text-2xl text-burgundy">Message Received</h3>
              <p className="text-sm text-secondary">Your reference is {sent}. Our team can reply by email.</p>
            </div>
          ) : (
            <form
              onSubmit={async e=>{
                e.preventDefault();
                const body=Object.fromEntries(new FormData(e.currentTarget));
                try{setSent((await api('/contact',{method:'POST',body})).data);}
                catch(err){toast.error(err.message);return;}
                toast.success('Inquiry sent to xipini Concierge');
              }}
              className="space-y-4"
            >
              <FormInput name="name" label="Full Name" required placeholder="Your name" />
              <FormInput name="email" label="Email" type="email" required placeholder="you@domain.com" />
              <FormInput name="message" label="Message" as="textarea" rows={4} required placeholder="How may we assist you?" />
              <button
                type="submit"
                className="w-full py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
              >
                Send Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </PageTransition>
  );
}

export function PolicyPage({ title, subtitle, sections }) {
  return (
    <PageTransition pageTitle={title}>
      <div className="max-w-4xl mx-auto px-4 store-section space-y-8">
        <div className="border-b border-champagne pb-6">
          <p className="text-xs uppercase tracking-widest text-gold-dark font-semibold">xipini Policies</p>
          <h1 className="font-display text-3xl md:text-4xl text-burgundy mt-2">{title}</h1>
          <p className="font-editorial text-xl text-secondary mt-2">{subtitle}</p>
        </div>
        <div className="space-y-6">
          {sections.map((s) => (
            <div key={s.heading} className="bg-white border border-champagne p-6 space-y-2">
              <h2 className="font-display text-xl text-burgundy">{s.heading}</h2>
              <p className="text-sm text-charcoal leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </PageTransition>
  );
}

export function NotFoundPage() {
  return (
    <PageTransition pageTitle="404">
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center space-y-5">
        <motion.div
          animate={{ rotate: [0, 3, -3, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
        >
          <JaapiMotif className="w-16 h-11 text-gold" color="#C6A15B" />
        </motion.div>
        <p className="text-xs uppercase tracking-[0.28em] text-gold-dark font-semibold">
          Thread Not Found • 404
        </p>
        <h1 className="font-display text-4xl md:text-5xl text-burgundy">
          This Pattern Has Left the Loom
        </h1>
        <p className="text-sm text-secondary max-w-md">
          The page you are looking for has moved or been archived. Return to explore authentic Assamese handloom weaves.
        </p>
        <Link
          to="/"
          className="px-7 py-3 bg-burgundy text-ivory text-xs uppercase tracking-widest hover:bg-gold hover:text-charcoal transition-colors"
        >
          Return to xipini Home
        </Link>
      </div>
    </PageTransition>
  );
}
