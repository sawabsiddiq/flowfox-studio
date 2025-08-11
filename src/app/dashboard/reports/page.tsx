'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  ArrowLeft,
  Download,
  RefreshCw,
  Calendar
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { getMonthlyExpenseData, getExpensesByCategory, getDashboardStats } from '@/app/actions/dashboard';
import { LoadingPage } from '@/components/ui/loading';
import { formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

// Import chart components from recharts
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from 'recharts';

export default function ReportsPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [monthlyData, setMonthlyData] = useState<{ name: string; amount: number }[]>([]);
  const [categoryData, setCategoryData] = useState<{ name: string; value: number; fill?: string }[]>([]);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [monthlyAverage, setMonthlyAverage] = useState(0);

  // Dummy data as fallback
  const dummyMonthlyData = [
    { name: 'Jan 2024', amount: 4200 },
    { name: 'Feb 2024', amount: 5800 },
    { name: 'Mar 2024', amount: 3900 },
    { name: 'Apr 2024', amount: 6100 },
    { name: 'May 2024', amount: 4800 },
    { name: 'Jun 2024', amount: 5400 },
  ];

  const dummyCategoryData = [
    { name: 'Office Supplies', value: 8500, fill: '#8884d8' },
    { name: 'Travel', value: 6200, fill: '#82ca9d' },
    { name: 'Software', value: 3800, fill: '#ffc658' },
    { name: 'Utilities', value: 2100, fill: '#ff7300' },
    { name: 'Other', value: 1400, fill: '#00ff7f' },
  ];

  const fetchReportsData = async (showRefreshToast = false) => {
    if (!user?.uid) return;

    try {
      setRefreshing(true);
      
      // Fetch real data from database
      const [monthlyExpenses, categoryExpenses] = await Promise.all([
        getMonthlyExpenseData(user.uid, 6),
        getExpensesByCategory(user.uid)
      ]);

      // Use real data if available, otherwise fall back to dummy data
      if (monthlyExpenses.length > 0) {
        setMonthlyData(monthlyExpenses);
        const total = monthlyExpenses.reduce((sum, item) => sum + item.amount, 0);
        setTotalExpenses(total);
        setMonthlyAverage(total / monthlyExpenses.length);
        console.log('Using real monthly data:', monthlyExpenses);
      } else {
        setMonthlyData(dummyMonthlyData);
        const dummyTotal = dummyMonthlyData.reduce((sum, item) => sum + item.amount, 0);
        setTotalExpenses(dummyTotal);
        setMonthlyAverage(dummyTotal / dummyMonthlyData.length);
        console.log('Using dummy monthly data');
      }

      if (categoryExpenses.length > 0) {
        setCategoryData(categoryExpenses);
        console.log('Using real category data:', categoryExpenses);
      } else {
        setCategoryData(dummyCategoryData);
        console.log('Using dummy category data');
      }
      
      if (showRefreshToast) {
        toast.success('Reports data refreshed');
      }
      
    } catch (error) {
      console.error('Error fetching reports data:', error);
      setMonthlyData(dummyMonthlyData);
      setCategoryData(dummyCategoryData);
      const dummyTotal = dummyMonthlyData.reduce((sum, item) => sum + item.amount, 0);
      setTotalExpenses(dummyTotal);
      setMonthlyAverage(dummyTotal / dummyMonthlyData.length);
      toast.error('Failed to load reports data, using demo data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, [user?.uid]);

  const handleRefresh = () => {
    fetchReportsData(true);
  };

  const exportData = () => {
    const csvData = monthlyData
      .map(item => `${item.name},${item.amount}`)
      .join('\n');
    
    const blob = new Blob([`Month,Amount\n${csvData}`], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'expense-report.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    
    toast.success('Report exported successfully');
  };

  if (loading) {
    return <LoadingPage text="Loading reports..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header - Mobile Optimized */}
      <div className="flex flex-col space-y-4 md:flex-row md:justify-between md:items-start md:space-y-0">
        <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4">
          <Link href="/dashboard" className="w-fit">
            <Button variant="outline" size="sm" className="w-full sm:w-auto">
              <ArrowLeft className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Back to Dashboard</span>
              <span className="sm:hidden">Back</span>
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Expense Reports</h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Detailed analytics and insights into your spending patterns
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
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
          <Button size="sm" onClick={exportData} className="w-full sm:w-auto">
            <Download className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Export CSV</span>
            <span className="sm:hidden">Export</span>
          </Button>
        </div>
      </div>

      {/* Summary Stats - Mobile Optimized */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">
              <span className="sm:hidden">Total (6M)</span>
              <span className="hidden sm:inline">Total Expenses (6M)</span>
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600 flex-shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{formatCurrency(totalExpenses, 'AED')}</div>
            <p className="text-xs text-muted-foreground">
              <span className="sm:hidden">Last 6 months</span>
              <span className="hidden sm:inline">Last 6 months total spending</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">
              <span className="sm:hidden">Avg/Month</span>
              <span className="hidden sm:inline">Monthly Average</span>
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-blue-600 flex-shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{formatCurrency(monthlyAverage, 'AED')}</div>
            <p className="text-xs text-muted-foreground">
              <span className="sm:hidden">Monthly average</span>
              <span className="hidden sm:inline">Average monthly spending</span>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Categories</CardTitle>
            <PieChart className="h-4 w-4 text-purple-600 flex-shrink-0" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{categoryData.length}</div>
            <p className="text-xs text-muted-foreground">
              <span className="sm:hidden">Categories tracked</span>
              <span className="hidden sm:inline">Expense categories tracked</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Data Source Indicator */}
      {monthlyData === dummyMonthlyData && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center">
            <div className="h-2 w-2 bg-blue-500 rounded-full mr-2"></div>
            <p className="text-sm text-blue-700">
              Currently showing demo report data. Real data will appear once you have expense records.
            </p>
          </div>
        </div>
      )}

      {/* Charts - Mobile Optimized */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Monthly Expenses Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-base sm:text-lg">
              <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5 mr-2 flex-shrink-0" />
              <span className="sm:hidden">Monthly</span>
              <span className="hidden sm:inline">Monthly Expenses</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="name" 
                    fontSize={10}
                    tick={{ fontSize: 10 }}
                    interval={0}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis 
                    fontSize={10}
                    tick={{ fontSize: 10 }}
                    tickFormatter={(value) => `${value / 1000}k`}
                    width={50}
                  />
                  <Tooltip 
                    formatter={(value: number) => [formatCurrency(value, 'AED'), 'Amount']}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      color: 'hsl(var(--foreground))',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
                    }}
                  />
                  <Bar dataKey="amount" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category Distribution Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-base sm:text-lg">
              <PieChart className="h-4 w-4 sm:h-5 sm:w-5 mr-2 flex-shrink-0" />
              <span className="sm:hidden">Categories</span>
              <span className="hidden sm:inline">Expenses by Category</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <defs>
                    {categoryData.map((entry, index) => (
                      <pattern key={index} id={`pattern-${index}`} width="100%" height="100%">
                        <rect width="100%" height="100%" fill={entry.fill} />
                      </pattern>
                    ))}
                  </defs>
                  <Tooltip 
                    formatter={(value: number) => [formatCurrency(value, 'AED'), 'Amount']}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      color: 'hsl(var(--foreground))',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
                    }}
                  />
                  <defs>
                    {categoryData.map((entry, index) => (
                      <linearGradient key={index} id={`color-${index}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={entry.fill} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={entry.fill} stopOpacity={0.6}/>
                      </linearGradient>
                    ))}
                  </defs>
                  <Pie
                    dataKey="value"
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    outerRadius="70%"
                    label={({ name, percent }: { name: string; percent: number }) => {
                      // Show shorter labels on mobile
                      const shortName = name.length > 10 ? `${name.substring(0, 8)}...` : name;
                      return `${shortName} ${(percent * 100).toFixed(0)}%`;
                    }}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Breakdown Table - Mobile Optimized */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base sm:text-lg">Category Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {categoryData
              .sort((a, b) => b.value - a.value)
              .map((category, index) => {
                const percentage = totalExpenses > 0 ? (category.value / totalExpenses * 100).toFixed(1) : '0';
                return (
                  <div key={index} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-muted/50 rounded-lg space-y-2 sm:space-y-0">
                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                      <div 
                        className="w-4 h-4 rounded-full flex-shrink-0" 
                        style={{ backgroundColor: category.fill }}
                      ></div>
                      <span className="font-medium text-sm sm:text-base truncate">{category.name}</span>
                      <Badge variant="secondary" className="text-xs">{percentage}%</Badge>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="font-medium text-sm sm:text-base">{formatCurrency(category.value, 'AED')}</p>
                    </div>
                  </div>
                );
              })}
          </div>
        </CardContent>
      </Card>

      {/* Time Period Selector - Future Enhancement - Mobile Optimized */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-base sm:text-lg">
            <Calendar className="h-4 w-4 sm:h-5 sm:w-5 mr-2 flex-shrink-0" />
            Report Period
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default" className="text-xs">Last 6 Months</Badge>
            <Badge variant="outline" className="text-xs">Last Year</Badge>
            <Badge variant="outline" className="text-xs">Custom Range</Badge>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2">
            Currently showing data for the last 6 months. More period options coming soon.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}