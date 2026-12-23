import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { FormInput } from '../common/FormInput';
import { useUI } from '../../context/UIContext';
import { useStore } from '../../context/StoreContext';
import { CheckCircle2 } from 'lucide-react';

export function PrivateAppointmentModal() {
  const { isAppointmentOpen, closeAppointment } = useUI();
  const { bookPrivateAppointment } = useStore();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    preferredDate: '',
    mode: 'Video Concierge (Sualkuchi Atelier)',
    notes: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(!await bookPrivateAppointment(form))return;
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    closeAppointment();
  };

  return (
    <Modal
      isOpen={isAppointmentOpen}
      onClose={resetAndClose}
      title="Private Lounge Appointment"
      subtitle="Reserve a one-on-one viewing of our limited-edition Muga & Kingkhap archives."
      dark
    >
      {submitted ? (
        <div className="py-8 text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-gold mx-auto" />
          <h4 className="font-display text-2xl text-ivory">Appointment Requested</h4>
          <p className="text-sm text-champagne max-w-md mx-auto">
            Check Consultations in your dashboard for updates about your
            {form.mode} session.
          </p>
          <button
            type="button"
            onClick={resetAndClose}
            className="px-6 py-2.5 bg-gold text-charcoal text-xs uppercase tracking-widest font-medium"
          >
            Return to Lounge
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-ivory">
          <div className="grid sm:grid-cols-2 gap-4">
            <FormInput
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Anindita Baruah"
            />
            <FormInput
              label="Phone / WhatsApp"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98640 XXXXX"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <FormInput
              label="Email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@domain.com"
            />
            <FormInput
              label="Preferred Date"
              type="date"
              required
              value={form.preferredDate}
              onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
            />
          </div>
          <FormInput
            label="Viewing Mode"
            as="select"
            value={form.mode}
            onChange={(e) => setForm({ ...form, mode: e.target.value })}
          >
            <option>Video Concierge (Sualkuchi Atelier)</option>
            <option>Guwahati Panbazar Salon Visit</option>
            <option>Private Bridal Trunk Preview (Home / Hotel)</option>
          </FormInput>
          <FormInput
            label="Pieces or Motifs of Interest"
            as="textarea"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Share preferred heirloom weaves, bridal dates, or collector editions..."
          />
          <button
            type="submit"
            className="w-full py-3 bg-gold text-charcoal text-xs uppercase tracking-[0.2em] font-semibold hover:bg-ivory transition-colors"
          >
            Request Private Viewing
          </button>
        </form>
      )}
    </Modal>
  );
}
