import { Sprout } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

const sizeMap = {
  sm: { icon: 20, text: 'text-lg' },
  md: { icon: 28, text: 'text-xl' },
  lg: { icon: 40, text: 'text-3xl' },
};

export function Logo({ size = 'md', showText = true }: LogoProps) {
  const s = sizeMap[size];
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative">
        <div className="flex items-center justify-center rounded-2xl bg-gradient-to-br from-leaf-500 to-leaf-700 shadow-lg shadow-leaf-600/30">
          <Sprout size={s.icon} className="text-white m-1.5" strokeWidth={2.5} />
        </div>
      </div>
      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`font-display font-extrabold text-bark-900 ${s.text}`}>
            ThaaiMozhi
          </span>
          <span className="text-[0.65em] font-semibold tracking-wider text-leaf-600 uppercase">
            AI
          </span>
        </div>
      )}
    </div>
  );
}
