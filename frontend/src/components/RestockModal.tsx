import React, { useState } from 'react';

interface RestockModalProps {
  onClose: () => void;
  onConfirm: (quantity: number) => Promise<void>;
}

const RestockModal: React.FC<RestockModalProps> = ({ onClose, onConfirm }) => {
  const [quantity, setQuantity] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleConfirm = async () => {
    if (quantity <= 0) {
      setError('Enter a quantity greater than zero.');
      return;
    }
    setIsSubmitting(true);
    try {
      await onConfirm(quantity);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to restock.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4">
      <div className="w-full max-w-xs rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-bold text-ink-900">Restock Vehicle</h2>
        <p className="mt-1 text-sm text-slate-500">How many units are being added?</p>

        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />

        {error && <p className="mt-2 text-sm font-medium text-red-500">{error}</p>}

        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-ink-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isSubmitting}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {isSubmitting ? 'Adding...' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RestockModal;
