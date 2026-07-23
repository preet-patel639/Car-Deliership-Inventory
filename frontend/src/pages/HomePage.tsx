import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HomePage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center px-6 py-24 text-center">
      <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
        Full-Stack Car Dealership Inventory System
      </span>
      <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink-900 sm:text-5xl">
        Find, manage, and sell vehicles <br className="hidden sm:block" /> with{' '}
        <span className="text-brand-600">DriveHub</span>
      </h1>
      <p className="mt-4 max-w-xl text-slate-500">
        Browse live inventory, search by make, model, category or price, and purchase in a click.
        Admins get full control to add, update, restock, and remove listings.
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          to={user ? '/dashboard' : '/register'}
          className="rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          {user ? 'Go to Dashboard' : 'Get Started'}
        </Link>
        {!user && (
          <Link
            to="/login"
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-ink-700 hover:bg-slate-50"
          >
            Log In
          </Link>
        )}
      </div>
    </div>
  );
};

export default HomePage;
