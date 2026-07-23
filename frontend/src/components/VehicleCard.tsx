import React, { useState } from 'react';
import { Vehicle } from '../types';

interface VehicleCardProps {
  vehicle: Vehicle;
  onPurchase: (id: string) => Promise<void>;
  isAdmin: boolean;
  onEdit?: (vehicle: Vehicle) => void;
  onDelete?: (id: string) => Promise<void>;
  onRestock?: (id: string) => Promise<void>;
}

const categoryStyles: Record<string, string> = {
  sedan: 'bg-sky-50 text-sky-700',
  suv: 'bg-emerald-50 text-emerald-700',
  truck: 'bg-amber-50 text-amber-700',
  electric: 'bg-violet-50 text-violet-700'
};

const getCategoryStyle = (category: string) =>
  categoryStyles[category.toLowerCase()] ?? 'bg-slate-100 text-slate-700';

const VehicleCard: React.FC<VehicleCardProps> = ({
  vehicle,
  onPurchase,
  isAdmin,
  onEdit,
  onDelete,
  onRestock
}) => {
  const [isPurchasing, setIsPurchasing] = useState(false);
  const outOfStock = vehicle.quantity === 0;

  const handlePurchase = async () => {
    setIsPurchasing(true);
    try {
      await onPurchase(vehicle.id);
    } finally {
      setIsPurchasing(false);
    }
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex h-32 items-center justify-center bg-gradient-to-br from-slate-100 to-slate-50">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" className="text-slate-300 transition group-hover:text-brand-300">
          <path
            d="M3 13l1.5-4.5A2 2 0 0 1 6.4 7h11.2a2 2 0 0 1 1.9 1.5L21 13m-18 0v5a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-5m-18 0h18"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="7" cy="16.5" r="1.4" fill="currentColor" />
          <circle cx="17" cy="16.5" r="1.4" fill="currentColor" />
        </svg>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-ink-900">
              {vehicle.make} {vehicle.model}
            </h3>
            <span
              className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${getCategoryStyle(
                vehicle.category
              )}`}
            >
              {vehicle.category}
            </span>
          </div>
          <p className="text-lg font-extrabold text-brand-700">
            ${vehicle.price.toLocaleString()}
          </p>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className={outOfStock ? 'font-medium text-red-500' : 'text-slate-500'}>
            {outOfStock ? 'Out of stock' : `${vehicle.quantity} in stock`}
          </span>
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-2">
          <button
            onClick={handlePurchase}
            disabled={outOfStock || isPurchasing}
            className="w-full rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            {isPurchasing ? 'Processing...' : outOfStock ? 'Sold Out' : 'Purchase'}
          </button>

          {isAdmin && (
            <div className="flex gap-2">
              <button
                onClick={() => onEdit?.(vehicle)}
                className="flex-1 rounded-xl border border-slate-200 py-1.5 text-xs font-semibold text-ink-700 hover:bg-slate-50"
              >
                Edit
              </button>
              <button
                onClick={() => onRestock?.(vehicle.id)}
                className="flex-1 rounded-xl border border-slate-200 py-1.5 text-xs font-semibold text-ink-700 hover:bg-slate-50"
              >
                Restock
              </button>
              <button
                onClick={() => onDelete?.(vehicle.id)}
                className="flex-1 rounded-xl border border-red-200 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VehicleCard;
