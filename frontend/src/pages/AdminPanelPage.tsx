import React, { useEffect, useState } from 'react';
import {
  fetchVehicles,
  createVehicleRequest,
  updateVehicleRequest,
  deleteVehicleRequest,
  purchaseVehicleRequest,
  restockVehicleRequest
} from '../services/vehicleService';
import { getErrorMessage } from '../services/api';
import { Vehicle, VehicleFormInput } from '../types';
import VehicleCard from '../components/VehicleCard';
import VehicleFormModal from '../components/VehicleFormModal';
import RestockModal from '../components/RestockModal';

const AdminPanelPage: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [restockTargetId, setRestockTargetId] = useState<string | null>(null);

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

  const flashNotice = (message: string) => {
    setNotice(message);
    setTimeout(() => setNotice(''), 3000);
  };

  const handleCreateOrUpdate = async (input: VehicleFormInput) => {
    if (editingVehicle) {
      const updated = await updateVehicleRequest(editingVehicle.id, input);
      setVehicles((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
      flashNotice('Vehicle updated successfully.');
    } else {
      const created = await createVehicleRequest(input);
      setVehicles((prev) => [created, ...prev]);
      flashNotice('Vehicle added successfully.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) return;
    try {
      await deleteVehicleRequest(id);
      setVehicles((prev) => prev.filter((v) => v.id !== id));
      flashNotice('Vehicle deleted.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handlePurchase = async (id: string) => {
    try {
      const updated = await purchaseVehicleRequest(id, 1);
      setVehicles((prev) => prev.map((v) => (v.id === id ? updated : v)));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleRestockConfirm = async (quantity: number) => {
    if (!restockTargetId) return;
    const updated = await restockVehicleRequest(restockTargetId, quantity);
    setVehicles((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
    flashNotice('Vehicle restocked.');
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-900">Admin Panel</h1>
          <p className="text-sm text-slate-500">Add, edit, restock, or remove vehicles from inventory.</p>
        </div>
        <button
          onClick={() => {
            setEditingVehicle(null);
            setShowFormModal(true);
          }}
          className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          + Add Vehicle
        </button>
      </div>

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
          No vehicles yet. Click "Add Vehicle" to create your first listing.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {vehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              onPurchase={handlePurchase}
              isAdmin
              onEdit={(v) => {
                setEditingVehicle(v);
                setShowFormModal(true);
              }}
              onDelete={handleDelete}
              onRestock={async (id) => setRestockTargetId(id)}
            />
          ))}
        </div>
      )}

      {showFormModal && (
        <VehicleFormModal
          initialVehicle={editingVehicle}
          onClose={() => setShowFormModal(false)}
          onSubmit={handleCreateOrUpdate}
        />
      )}

      {restockTargetId && (
        <RestockModal onClose={() => setRestockTargetId(null)} onConfirm={handleRestockConfirm} />
      )}
    </div>
  );
};

export default AdminPanelPage;
