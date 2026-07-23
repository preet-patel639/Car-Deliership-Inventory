import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage: React.FC = () => (
  <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
    <p className="text-6xl font-black text-brand-600">404</p>
    <h1 className="mt-2 text-xl font-bold text-ink-900">Page not found</h1>
    <p className="mt-1 text-sm text-slate-500">The page you're looking for doesn't exist.</p>
    <Link
      to="/"
      className="mt-6 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
    >
      Go home
    </Link>
  </div>
);

export default NotFoundPage;
