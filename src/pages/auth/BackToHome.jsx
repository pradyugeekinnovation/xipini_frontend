import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function BackToHome() {
  return (
    <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/60 bg-ivory px-4 text-sm font-medium text-burgundy transition-colors hover:bg-burgundy hover:text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy">
      <ArrowLeft size={16} aria-hidden="true" />
      Back to Home
    </Link>
  );
}
