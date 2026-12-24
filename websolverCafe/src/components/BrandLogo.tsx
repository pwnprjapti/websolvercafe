import React from 'react';
import { useData } from '../context/DataContext';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtext?: boolean;
}

/**
 * Trust & Profit emblem: a protective shield (trust & reliability)
 * enclosing ascending growth bars and an upward profit arrow.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showSubtext = false,
}) => {
  const { siteSettings } = useData();
  const brandName = siteSettings.brandName || 'Pawan.dev';
  const dotIdx = brandName.indexOf('.');
  const prefix = dotIdx !== -1 ? brandName.slice(0, dotIdx) : brandName;
  const suffix = dotIdx !== -1 ? brandName.slice(dotIdx) : '';

  const iconDims =
    size === 'lg' ? 'w-11 h-11' : size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconDims} rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 p-1.5 shadow-sm shadow-blue-600/25 flex items-center justify-center shrink-0`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
        >
          <path
            d="M16 3L6 7.2V14.8C6 21.3 10.25 27.15 16 29C21.75 27.15 26 21.3 26 14.8V7.2L16 3Z"
            stroke="white"
            strokeWidth="1.9"
            strokeLinejoin="round"
            fill="rgba(255,255,255,0.08)"
          />
          <rect x="10.2" y="18" width="2.5" height="5" rx="0.8" fill="#93C5FD" />
          <rect x="14.75" y="15" width="2.5" height="8" rx="0.8" fill="#DBEAFE" />
          <rect x="19.3" y="11.5" width="2.5" height="11.5" rx="0.8" fill="#FFFFFF" />
          <path
            d="M10.2 15.2L15.2 11.4L21.5 8.5M21.5 8.5H18.2M21.5 8.5V11.8"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span className="text-lg font-extrabold tracking-tight text-slate-900 font-heading">
          {prefix}
          {suffix && <span className="text-blue-600">{suffix}</span>}
        </span>
        {showSubtext && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mt-0.5">
            {siteSettings.brandSubtext || 'Build • Trust • Grow'}
          </span>
        )}
      </div>
    </div>
  );
};
