import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function PasswordInput({ name = 'password', autoComplete = 'current-password', ...props }) {
  const [visible, setVisible] = useState(false);
  const label = name === 'confirmPassword' ? 'Confirm password' : 'Password';
  const action = (visible ? 'Hide ' : 'Show ') +
    (name === 'confirmPassword' ? 'password confirmation' : 'password');
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className="relative">
      <input
        required
        aria-label={label}
        name={name}
        autoComplete={autoComplete}
        className="w-full border border-champagne bg-white pl-3.5 pr-12 py-2.5 text-sm focus:outline-burgundy"
        {...props}
        type={visible ? 'text' : 'password'}
      />
      <button
        type="button"
        aria-label={action}
        title={action}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-secondary hover:text-burgundy focus-visible:outline-burgundy"
        onClick={() => setVisible(value => !value)}
      >
        <Icon size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
