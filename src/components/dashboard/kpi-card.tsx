
'use client';
import { StatCard } from '@/components/dashboard/stat-card';
import {
  Wallet,
  User,
  Reply,
  Send,
  TrendingDown,
  CreditCard,
  AlertCircle,
} from 'lucide-react';
import type { FC } from 'react';
import { formatCurrency } from '@/lib/utils';

type KpiCardIcon = 'Wallet' | 'User' | 'Reply' | 'Send' | 'TrendingDown' | 'CreditCard';

interface KpiCardProps {
  title: string;
  value: number | undefined;
  icon: KpiCardIcon;
  currency?: string;
  isWarning?: boolean;
  isLoading?: boolean;
}

const iconMap: Record<KpiCardIcon, React.ElementType> = {
  Wallet: Wallet,
  User: User,
  Reply: Reply,
  Send: Send,
  TrendingDown: TrendingDown,
  CreditCard: CreditCard,
};

export const KpiCard: FC<KpiCardProps> = ({ title, value, icon, currency = 'AED', isWarning = false, isLoading = false }) => {
  const Icon = iconMap[icon];
  
  return (
    <div className="relative">
      <StatCard 
        title={title} 
        value={isLoading ? 0 : formatCurrency(value ?? 0, currency)} 
        icon={<Icon />} 
        isLoading={isLoading} 
      />
      {isWarning && !isLoading && (
        <div className="absolute top-2 right-2">
          <AlertCircle className="h-4 w-4 text-amber-600" />
        </div>
      )}
    </div>
  );
};
