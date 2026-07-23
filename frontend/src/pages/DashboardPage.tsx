import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchVehicles, searchVehiclesRequest, purchaseVehicleRequest } from '../services/vehicleService';
import { getErrorMessage } from '../services/api';
import { SearchFilters, Vehicle } from '../types';
import VehicleCard from '../components/VehicleCard';

const CATEGORIES = ['All', 'Sedan', 'SUV', 'Truck', 'Electric', 'Coupe', 'Hatchback'];

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [filters, setFilters] = useState<SearchFilters>({
    make: '',
    model: '',
    category: 'All',
    minPrice: '',
    maxPrice: ''
  });

  const loadAll = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchVehicles();
      setVehicles(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const activeFilters: SearchFilters = {
        ...filters,
        category: filters.category === 'All' ? undefined : filters.category
      };
      const hasAnyFilter = Object.values(activeFilters).some((v) => v);
      const data = hasAnyFilter ? await searchVehiclesRequest(activeFilters) : await fetchVehicles();
      setVehicles(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async () => {
    setFilters({ make: '', model: '', category: 'All', minPrice: '', maxPrice: '' });
    await loadAll();
  };

  const handlePurchase = async (id: string) => {
    setNotice('');
    setError('');
    try {
      const updated = await purchaseVehicleRequest(id, 1);
      setVehicles((prev) => prev.map((v) => (v.id === id ? updated : v)));
      setNotice(`Purchase successful! ${updated.make} ${updated.model} added to your order.`);
      setTimeout(() => setNotice(''), 3500);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-900">Vehicle Inventory</h1>
          <p className="text-sm text-slate-500">
            Welcome{user ? `, ${user.email}` : ''}. Browse available vehicles below.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSearch}
        className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6"
      >
        <input
          placeholder="Make"
          value={filters.make}
          onChange={(e) => setFilters({ ...filters, make: e.target.value })}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
        <input
          placeholder="Model"
          value={filters.model}
          onChange={(e) => setFilters({ ...filters, model: e.target.value })}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          placeholder="Min price"
          value={filters.minPrice}
          onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
        <input
          type="number"
          min="0"
          placeholder="Max price"
          value={filters.maxPrice}
          onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Search
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-ink-700 hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
      </form>

      {notice && (
        <div className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {notice}
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</div>
      )}

      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-slate-400">Loading vehicles...</div>
      ) : vehicles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-400">
          No vehicles match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {vehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              onPurchase={handlePurchase}
              isAdmin={false}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
