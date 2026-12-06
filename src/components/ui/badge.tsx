import { cn } from '../../lib/utils';
import { COLORS } from '../../lib/design-system';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'status' | 'urgency';
  value?: string;
}

export function Badge({ children, variant = 'status', value }: BadgeProps) {
  const getColorConfig = () => {
    if (variant === 'status') {
      if (value === 'Diterima') return COLORS.statusDiterima;
      if (value === 'Diproses') return COLORS.statusDiproses;
      if (value === 'Selesai') return COLORS.statusSelesai;
    } else if (variant === 'urgency') {
      if (value === 'Kritis') return COLORS.urgencyKritis;
      if (value === 'Tinggi') return COLORS.urgencyTinggi;
      if (value === 'Sedang') return COLORS.urgencySedang;
      if (value === 'Rendah') return COLORS.urgencyRendah;
      return COLORS.urgencyBelumDitentukan;
    }
    return COLORS.urgencyBelumDitentukan;
  };

  const colors = getColorConfig();

  return (
    <span
      className={cn(
        'inline-flex min-h-6 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-tight',
        colors.pulse && "gap-1.5 before:size-1.5 before:shrink-0 before:rounded-full before:bg-current before:content-['']"
      )}
      style={{
        backgroundColor: colors.bg,
        color: colors.text,
        borderColor: colors.border
      }}
    >
      {children}
    </span>
  );
}
