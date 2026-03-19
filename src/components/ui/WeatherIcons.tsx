import React from 'react';

type IconProps = { className?: string; strokeWidth?: number };

export function PremiumSun({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sunBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      
      <circle cx="50" cy="50" r="40" fill="url(#sunGlow)" className="animate-pulse" />
      <circle cx="50" cy="50" r="22" fill="url(#sunBody)" />
      
      <g className="origin-center animate-[spin_12s_linear_infinite]">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <line
            key={angle}
            x1="50"
            y1="16"
            x2="50"
            y2="8"
            stroke="url(#sunBody)"
            strokeWidth="4"
            strokeLinecap="round"
            transform={`rotate(${angle} 50 50)`}
          />
        ))}
      </g>
    </svg>
  );
}

export function PremiumMoon({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#818CF8" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#3730A3" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="moonBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="30%" stopColor="#E0E7FF" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="35" fill="url(#moonGlow)" className="animate-pulse" />
      
      <g>
        <circle cx="50" cy="50" r="28" fill="url(#moonBody)" />
        <g fill="#4F46E5" opacity="0.15" style={{ mixBlendMode: 'multiply' }}>
           <circle cx="40" cy="34" r="4.5" />
           <circle cx="60" cy="44" r="6" />
           <circle cx="48" cy="62" r="5" />
           <circle cx="35" cy="50" r="3" />
           <circle cx="58" cy="64" r="2.5" />
        </g>
      </g>
      
      <circle cx="75" cy="25" r="2" fill="#E0E7FF" className="animate-[ping_4s_ease-in-out_infinite]" />
      <circle cx="20" cy="35" r="1.5" fill="#E0E7FF" className="animate-[ping_3s_ease-in-out_infinite_1s]" />
      <circle cx="80" cy="65" r="1.5" fill="#E0E7FF" className="animate-[ping_5s_ease-in-out_infinite_2s]" />
      <circle cx="25" cy="75" r="1" fill="#E0E7FF" className="animate-[ping_6s_ease-in-out_infinite]" />
    </svg>
  );
}

export function PremiumCloud({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cloudBody" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
      </defs>
      <g >
        <path
          d="M75 65H25C16.7157 65 10 58.2843 10 50C10 42.149 16.0337 35.7001 23.7196 35.068C26.1517 23.7547 36.3312 15 48.5 15C59.9056 15 69.5694 22.8465 72.8028 33.447C73.5186 33.3516 74.2525 33.3023 75 33.3023C83.2843 33.3023 90 40.018 90 48.3023C90 56.5866 83.2843 65 75 65Z"
          fill="url(#cloudBody)"
        />
      </g>
    </svg>
  );
}

export function PremiumCloudSun({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="csSunBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id="csCloudBody" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>
      
      <g className="origin-[28px_28px] animate-[spin_16s_linear_infinite]">
        <circle cx="28" cy="28" r="16" fill="url(#csSunBody)" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <line
            key={angle}
            x1="28"
            y1="6"
            x2="28"
            y2="0"
            stroke="url(#csSunBody)"
            strokeWidth="3.5"
            strokeLinecap="round"
            transform={`rotate(${angle} 28 28)`}
          />
        ))}
      </g>

      <g >
        <path
          d="M80 68H35C26.7157 68 20 61.2843 20 53C20 45.149 26.0337 38.7001 33.7196 38.068C36.1517 26.7547 46.3312 18 58.5 18C69.9056 18 79.5694 25.8465 82.8028 36.447C83.5186 36.3516 84.2525 36.3023 85 36.3023C93.2843 36.3023 100 43.018 100 51.3023C100 59.5866 93.2843 68 85 68H80Z"
          fill="url(#csCloudBody)"
        />
      </g>
    </svg>
  );
}

export function PremiumRain({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="rainCloud" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <linearGradient id="raindrop" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="1" />
        </linearGradient>
      </defs>
      <style>
        {`
          @keyframes globalRainDrop {
            0% { transform: translateY(-5px) scaleY(0.5); opacity: 0; }
            50% { transform: translateY(10px) scaleY(1); opacity: 1; }
            100% { transform: translateY(25px) scaleY(0.5); opacity: 0; }
          }
          .p-drop-1 { animation: globalRainDrop 1.2s linear infinite; }
          .p-drop-2 { animation: globalRainDrop 1.2s linear infinite 0.4s; }
          .p-drop-3 { animation: globalRainDrop 1.2s linear infinite 0.8s; }
        `}
      </style>
      
      <rect x="35" y="65" width="4" height="14" rx="2" fill="url(#raindrop)" className="p-drop-1" />
      <rect x="50" y="60" width="4" height="14" rx="2" fill="url(#raindrop)" className="p-drop-2" />
      <rect x="65" y="65" width="4" height="14" rx="2" fill="url(#raindrop)" className="p-drop-3" />

      <g>
        <path
          d="M75 55H25C16.7157 55 10 48.2843 10 40C10 32.149 16.0337 25.7001 23.7196 25.068C26.1517 13.7547 36.3312 5 48.5 5C59.9056 5 69.5694 12.8465 72.8028 23.447C73.5186 23.3516 74.2525 23.3023 75 23.3023C83.2843 23.3023 90 30.018 90 38.3023C90 46.5866 83.2843 55 75 55Z"
          fill="url(#rainCloud)"
        />
      </g>
    </svg>
  );
}

export function PremiumLightning({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="stormCloud" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id="bolt" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      <style>
        {`
          @keyframes strike {
            0% { opacity: 0; }
            10% { opacity: 1; filter: brightness(1.5); }
            20% { opacity: 0; }
            30% { opacity: 1; }
            40% { opacity: 0; }
            100% { opacity: 0; }
          }
          .p-bolt { animation: strike 3s infinite; }
        `}
      </style>

      <path
        d="M45 55 L35 75 L50 75 L45 95 L65 65 L50 65 L55 55 Z"
        fill="url(#bolt)"
        className="p-bolt"
      />

      <g>
        <path
          d="M75 60H25C16.7157 60 10 53.2843 10 45C10 37.149 16.0337 30.7001 23.7196 30.068C26.1517 18.7547 36.3312 10 48.5 10C59.9056 10 69.5694 17.8465 72.8028 28.447C73.5186 28.3516 74.2525 28.3023 75 28.3023C83.2843 28.3023 90 35.018 90 43.3023C90 51.5866 83.2843 60 75 60Z"
          fill="url(#stormCloud)"
        />
      </g>
    </svg>
  );
}

export function PremiumFog({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="fogCloud" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
      </defs>
      <style>
        {`
          @keyframes fogDrift {
            0% { transform: translateX(-4px); opacity: 0.5; }
            50% { transform: translateX(4px); opacity: 0.8; }
            100% { transform: translateX(-4px); opacity: 0.5; }
          }
          .p-fog-1 { animation: fogDrift 6s ease-in-out infinite; }
          .p-fog-2 { animation: fogDrift 8s ease-in-out infinite reverse; }
        `}
      </style>
      <g>
        <path
          d="M75 55H25C16.7157 55 10 48.2843 10 40C10 32.149 16.0337 25.7001 23.7196 25.068C26.1517 13.7547 36.3312 5 48.5 5C59.9056 5 69.5694 12.8465 72.8028 23.447C73.5186 23.3516 74.2525 23.3023 75 23.3023C83.2843 23.3023 90 30.018 90 38.3023C90 46.5866 83.2843 55 75 55Z"
          fill="url(#fogCloud)"
        />
      </g>
      <rect x="20" y="65" width="60" height="6" rx="3" fill="url(#fogCloud)" className="p-fog-1" />
      <rect x="30" y="75" width="40" height="6" rx="3" fill="url(#fogCloud)" className="p-fog-2" />
    </svg>
  );
}

export function PremiumSnow({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="snowCloud" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>
      <style>
        {`
          @keyframes spinSlow {
            from { transform: rotate(0deg) translateY(0px); opacity: 0.2; }
            50% { opacity: 1; }
            to { transform: rotate(360deg) translateY(20px); opacity: 0; }
          }
          .p-flake-1 { animation: spinSlow 3s linear infinite; transform-origin: 35px 65px; }
          .p-flake-2 { animation: spinSlow 3s linear infinite 1s; transform-origin: 50px 70px; }
          .p-flake-3 { animation: spinSlow 3s linear infinite 2s; transform-origin: 65px 65px; }
        `}
      </style>
      
      <path d="M35 60 V70 M30 65 H40 M32 62 L38 68 M32 68 L38 62" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" className="p-flake-1" />
      <path d="M50 65 V75 M45 70 H55 M47 67 L53 73 M47 73 L53 67" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" className="p-flake-2" />
      <path d="M65 60 V70 M60 65 H70 M62 62 L68 68 M62 68 L68 62" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" className="p-flake-3" />

      <g>
        <path
          d="M75 55H25C16.7157 55 10 48.2843 10 40C10 32.149 16.0337 25.7001 23.7196 25.068C26.1517 13.7547 36.3312 5 48.5 5C59.9056 5 69.5694 12.8465 72.8028 23.447C73.5186 23.3516 74.2525 23.3023 75 23.3023C83.2843 23.3023 90 30.018 90 38.3023C90 46.5866 83.2843 55 75 55Z"
          fill="url(#snowCloud)"
        />
      </g>
    </svg>
  );
}

export function PremiumCloudMoon({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="cmMoonBody" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="30%" stopColor="#E0E7FF" />
          <stop offset="100%" stopColor="#6366F1" />
        </radialGradient>
        <linearGradient id="cmCloudBody" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
      </defs>
      
      <g className="animate-pulse">
        <circle cx="45" cy="39" r="24" fill="url(#cmMoonBody)" />
        <g fill="#4F46E5" opacity="0.15" style={{ mixBlendMode: 'multiply' }}>
           <circle cx="35" cy="28" r="3.5" />
           <circle cx="54" cy="35" r="5" />
           <circle cx="42" cy="50" r="4" />
           <circle cx="32" cy="42" r="2" />
        </g>
      </g>

      <g >
        <path
          d="M80 68H35C26.7157 68 20 61.2843 20 53C20 45.149 26.0337 38.7001 33.7196 38.068C36.1517 26.7547 46.3312 18 58.5 18C69.9056 18 79.5694 25.8465 82.8028 36.447C83.5186 36.3516 84.2525 36.3023 85 36.3023C93.2843 36.3023 100 43.018 100 51.3023C100 59.5866 93.2843 68 85 68H80Z"
          fill="url(#cmCloudBody)"
        />
      </g>
    </svg>
  );
}

export function PremiumDrizzle({ className = '' }: IconProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="dzCloud" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id="dzDrop" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>
      <style>
        {`
          @keyframes drizzleDrop {
            0% { transform: translateY(-3px) scaleY(0.5); opacity: 0; }
            50% { opacity: 0.8; }
            100% { transform: translateY(12px) scaleY(1); opacity: 0; }
          }
          .p-dz-1 { animation: drizzleDrop 1.5s linear infinite; }
          .p-dz-2 { animation: drizzleDrop 1.5s linear infinite 0.7s; }
        `}
      </style>
      
      <rect x="42" y="60" width="3" height="10" rx="1.5" fill="url(#dzDrop)" className="p-dz-1" />
      <rect x="58" y="60" width="3" height="10" rx="1.5" fill="url(#dzDrop)" className="p-dz-2" />

      <g>
        <path
          d="M75 55H25C16.7157 55 10 48.2843 10 40C10 32.149 16.0337 25.7001 23.7196 25.068C26.1517 13.7547 36.3312 5 48.5 5C59.9056 5 69.5694 12.8465 72.8028 23.447C73.5186 23.3516 74.2525 23.3023 75 23.3023C83.2843 23.3023 90 30.018 90 38.3023C90 46.5866 83.2843 55 75 55Z"
          fill="url(#dzCloud)"
        />
      </g>
    </svg>
  );
}
