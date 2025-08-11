'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  DollarSign, 
  Users, 
  FileText, 
  TrendingDown,
  CreditCard,
  Send
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { LoadingPage } from '@/components/ui/loading';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);

  // Simulate loading for now
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return <LoadingPage text="Loading dashboard..." />;
  }

  // Mock data for now
  const stats = {
    pettyCash: 15000,
    totalAssistantBalance: 8500,
    pendingReimbursements: 2300,
    awaitingVendorPayment: 1200,
    thisMonthExpenses: 5800,
    creditCardPending: 950,
  };

  const statCards = [
    {
      title: 'Current Petty Cash',
      value: stats.pettyCash,
      icon: DollarSign,
      trend: '+2.1%',
      color: 'text-green-600',
    },
    {
      title: 'Total Assistant Balance',
      value: stats.totalAssistantBalance,
      icon: Users,
      trend: '-5.2%',
      color: 'text-blue-600',
    },
    {
      title: 'Pending Reimbursements',
      value: stats.pendingReimbursements,
      icon: FileText,
      trend: '+8.1%',
      color: 'text-orange-600',
    },
    {
      title: 'Awaiting Vendor Payment',
      value: stats.awaitingVendorPayment,
      icon: Send,
      trend: '+12.3%',
      color: 'text-purple-600',
    },
    {
      title: 'This Month\'s Expenses',
      value: stats.thisMonthExpenses,
      icon: TrendingDown,
      trend: '+3.8%',
      color: 'text-red-600',
    },
    {
      title: 'Credit Cards Pending',
      value: stats.creditCardPending,
      icon: CreditCard,
      trend: '-1.5%',
      color: 'text-indigo-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">
          Here&apos;s an overview of your expense management
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(stat.value, 'AED')}
                </div>
                <div className="flex items-center space-x-1 text-xs text-muted-foreground mt-1">
                  <Badge 
                    variant={stat.trend.startsWith('+') ? 'default' : 'secondary'}
                    className="text-xs"
                  >
                    {stat.trend}
                  </Badge>
                  <span>from last month</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Invoices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No recent invoices</p>
              <p className="text-sm">Create your first invoice to get started</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <button className="w-full text-left p-3 rounded-lg hover:bg-accent transition-colors">
              <div className="font-medium">Create New Invoice</div>
              <div className="text-sm text-muted-foreground">Add a new expense record</div>
            </button>
            <button className="w-full text-left p-3 rounded-lg hover:bg-accent transition-colors">
              <div className="font-medium">Manage Assistants</div>
              <div className="text-sm text-muted-foreground">Update assistant balances</div>
            </button>
            <button className="w-full text-left p-3 rounded-lg hover:bg-accent transition-colors">
              <div className="font-medium">View Reports</div>
              <div className="text-sm text-muted-foreground">Analyze your expenses</div>
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}