'use client';

import * as React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Header } from "@/components/ui/header";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { PlusCircle, Download, TrendingUp } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

// Mock data for the charts
const transactionData = [
  { date: '2024-01-01', amount: 4000, type: 'allocation' },
  { date: '2024-01-05', amount: -1500, type: 'expense' },
  { date: '2024-01-10', amount: -800, type: 'expense' },
  { date: '2024-01-15', amount: 2000, type: 'allocation' },
  { date: '2024-01-20', amount: -1200, type: 'expense' },
  { date: '2024-01-25', amount: -600, type: 'expense' },
];

const balanceData = [
  { date: 'Jan', balance: 4000 },
  { date: 'Feb', balance: 3700 },
  { date: 'Mar', balance: 5000 },
  { date: 'Apr', balance: 4500 },
  { date: 'May', balance: 5200 },
  { date: 'Jun', balance: 4800 },
];

export default function NandakumarPage() {
  // Calculate current balance
  const currentBalance = transactionData.reduce((acc, transaction) => acc + transaction.amount, 0);
  
  // Calculate total expenses
  const totalExpenses = transactionData
    .filter(t => t.type === 'expense')
    .reduce((acc, transaction) => acc + Math.abs(transaction.amount), 0);
    
  // Calculate total allocations
  const totalAllocations = transactionData
    .filter(t => t.type === 'allocation')
    .reduce((acc, transaction) => acc + transaction.amount, 0);

  return (
    <div className="space-y-6">
      <Header
        title="Nandakumar"
        description="Manage allocations and track expenses for Nandakumar."
        actions={
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Allocate Funds
          </Button>
        }
      />
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(currentBalance, 'AED')}</div>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Allocations</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalAllocations, 'AED')}</div>
            <p className="text-xs text-muted-foreground">
              +8% from last month
            </p>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalExpenses, 'AED')}</div>
            <p className="text-xs text-muted-foreground">
              +5% from last month
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Balance Over Time</CardTitle>
            <CardDescription>Your balance history</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={balanceData}
                margin={{
                  top: 5,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip 
                  formatter={(value) => [formatCurrency(Number(value)), 'Balance']}
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    borderColor: 'hsl(var(--border))',
                    borderRadius: 'var(--radius)',
                    color: 'hsl(var(--foreground))',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
                  }} 
                />
                <Bar dataKey="balance" fill="#10b981" name="Balance" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Latest allocations and expenses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {transactionData.slice(0, 5).map((transaction, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">
                      {transaction.type === 'allocation' ? 'Funds Allocated' : 'Expense'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(transaction.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className={`font-medium ${transaction.type === 'allocation' ? 'text-green-600' : 'text-red-600'}`}>
                    {transaction.type === 'allocation' ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount), 'AED')}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}