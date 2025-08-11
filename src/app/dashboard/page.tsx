'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  DollarSign, 
  Users, 
  FileText, 
  TrendingDown,
  CreditCard,
  Send,
  Plus,
  BarChart3,
  RefreshCw
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { LoadingPage } from '@/components/ui/loading';
import { useAuth } from '@/contexts/auth-context';
import { getDashboardStats, getRecentInvoices } from '@/app/actions/dashboard';
import { DashboardStats, Invoice } from '@/lib/types';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentInvoices, setRecentInvoices] = useState<Invoice[]>([]);

  // Dummy data as fallback
  const dummyStats: DashboardStats = {
    pettyCash: 15000,
    totalAssistantBalance: 8500,
    pendingReimbursements: 2300,
    awaitingVendorPayment: 1200,
    thisMonthExpenses: 5800,
    creditCardPending: 950,
  };

  const fetchDashboardData = async (showRefreshToast = false) => {
    if (!user?.uid) return;

    try {
      setRefreshing(true);
      
      // Fetch real data from database
      const [dashboardStats, invoices] = await Promise.all([
        getDashboardStats(user.uid),
        getRecentInvoices(user.uid, 5)
      ]);

      // Use real data if available, otherwise fall back to dummy data
      if (dashboardStats) {
        setStats(dashboardStats);
        console.log('Using real dashboard data:', dashboardStats);
      } else {
        setStats(dummyStats);
        console.log('Using dummy dashboard data');
      }

      setRecentInvoices(invoices);
      
      if (showRefreshToast) {
        toast.success('Dashboard data refreshed');
      }
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setStats(dummyStats);
      toast.error('Failed to load dashboard data, using demo data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user?.uid]);

  const handleRefresh = () => {
    fetchDashboardData(true);
  };

  if (loading) {
    return <LoadingPage text="Loading dashboard..." />;
  }

  const currentStats = stats || dummyStats;

  const statCards = [
    {
      title: 'Current Petty Cash',
      shortTitle: 'Petty Cash',
      value: currentStats.pettyCash,
      icon: DollarSign,
      trend: '+2.1%',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      description: 'Available cash balance'
    },
    {
      title: 'Total Assistant Balance',
      shortTitle: 'Assistant Balance',
      value: currentStats.totalAssistantBalance,
      icon: Users,
      trend: '-5.2%',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      description: 'Combined assistant funds'
    },
    {
      title: 'Pending Reimbursements',
      shortTitle: 'Pending',
      value: currentStats.pendingReimbursements,
      icon: FileText,
      trend: '+8.1%',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      description: 'Awaiting approval'
    },
    {
      title: 'Awaiting Vendor Payment',
      shortTitle: 'Vendor Payment',
      value: currentStats.awaitingVendorPayment,
      icon: Send,
      trend: '+12.3%',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      description: 'Payments due to vendors'
    },
    {
      title: 'This Month\'s Expenses',
      shortTitle: 'Monthly Expenses',
      value: currentStats.thisMonthExpenses,
      icon: TrendingDown,
      trend: '+3.8%',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      description: 'Current month spending'
    },
    {
      title: 'Credit Cards Pending',
      shortTitle: 'Credit Cards',
      value: currentStats.creditCardPending,
      icon: CreditCard,
      trend: '-1.5%',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      description: 'Pending credit card expenses'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header - Mobile Optimized */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Welcome back, {user?.displayName || user?.email || 'User'}!
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh} 
            disabled={refreshing}
            className="w-full sm:w-auto"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          <Link href="/dashboard/reports" className="w-full sm:w-auto">
            <Button size="sm" className="w-full">
              <BarChart3 className="h-4 w-4 mr-2" />
              View Reports
            </Button>
          </Link>
        </div>
      </div>

      {/* Data Source Indicator */}
      {!stats && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center">
            <div className="h-2 w-2 bg-blue-500 rounded-full mr-2 flex-shrink-0"></div>
            <p className="text-sm text-blue-700">
              Currently showing demo data. Real data will appear once you start using the system.
            </p>
          </div>
        </div>
      )}

      {/* Stats Grid - Mobile Optimized */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {/* Show short title on mobile, full title on larger screens */}
                  <span className="sm:hidden">{stat.shortTitle}</span>
                  <span className="hidden sm:inline">{stat.title}</span>
                </CardTitle>
                <div className={`p-2 rounded-md ${stat.bgColor}`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold">
                  {formatCurrency(stat.value, 'AED')}
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mt-2 gap-1">
                  <Badge 
                    variant={stat.trend.startsWith('+') ? 'default' : 'secondary'}
                    className="text-xs w-fit"
                  >
                    {stat.trend}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {stat.description}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Bottom Section - Mobile Optimized */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Invoices */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-lg">Recent Invoices</CardTitle>
            <Link href="/invoices">
              <Button variant="outline" size="sm">
                <span className="hidden sm:inline">View All</span>
                <span className="sm:hidden">All</span>
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {recentInvoices.length > 0 ? (
              <div className="space-y-3">
                {recentInvoices.map((invoice) => (
                  <div key={invoice.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-muted/50 rounded-lg gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{invoice.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {invoice.vendorName} • {new Date(invoice.purchaseDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center justify-between sm:flex-col sm:items-end sm:justify-center">
                      <p className="font-medium text-sm">{formatCurrency(invoice.amount, 'AED')}</p>
                      <Badge variant="secondary" className="text-xs">
                        {invoice.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No recent invoices</p>
                <p className="text-sm mb-4">Create your first invoice to get started</p>
                <Link href="/invoices/new">
                  <Button size="sm" className="w-full sm:w-auto">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Invoice
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions - Mobile Optimized */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/invoices/new">
              <button className="w-full text-left p-4 rounded-lg hover:bg-accent transition-colors border border-dashed border-border">
                <div className="flex items-center">
                  <div className="p-2 bg-primary/10 rounded-md mr-3 flex-shrink-0">
                    <Plus className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">Create New Invoice</div>
                    <div className="text-sm text-muted-foreground">Add a new expense record</div>
                  </div>
                </div>
              </button>
            </Link>
            
            <Link href="/assistants">
              <button className="w-full text-left p-4 rounded-lg hover:bg-accent transition-colors">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-50 rounded-md mr-3 flex-shrink-0">
                    <Users className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">Manage Assistants</div>
                    <div className="text-sm text-muted-foreground">Update assistant balances</div>
                  </div>
                </div>
              </button>
            </Link>
            
            <Link href="/dashboard/reports">
              <button className="w-full text-left p-4 rounded-lg hover:bg-accent transition-colors">
                <div className="flex items-center">
                  <div className="p-2 bg-green-50 rounded-md mr-3 flex-shrink-0">
                    <BarChart3 className="h-5 w-5 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">View Reports</div>
                    <div className="text-sm text-muted-foreground">Analyze your expenses</div>
                  </div>
                </div>
              </button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}