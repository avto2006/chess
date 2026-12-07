import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-emerald-100/80 dark:border-slate-800/80 py-2.5 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
      <span>
        © {new Date().getFullYear()} <strong className="text-slate-700 dark:text-slate-200">მოჭადრაკე</strong> — ქართული საჭადრაკო პლატფორმა
      </span>
    </footer>
  );
};
