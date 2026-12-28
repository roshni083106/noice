import React from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { CheckIcon } from './Icons.jsx';

export default function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  return (
    <div className="toast" role="status" aria-live="polite">
      <CheckIcon size={15} />
      <span>{toast.message}</span>
    </div>
  );
}
