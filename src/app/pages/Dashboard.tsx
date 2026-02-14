import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { 
  Home, 
  Wallet, 
  TrendingUp, 
  Bot, 
  Trophy, 
  Calculator,
  ArrowRight,
  DollarSign,
  CreditCard,
  PiggyBank,
  AlertCircle,
  TrendingDown,
  Calendar
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import EventModal from '../components/EventModal';
import { Event } from '../types';

export default function Dashboard() {
  const { user, nextMonth, earnXP } = useUser();
  const navigate = useNavigate();
  const [showEvent, setShowEvent] = useState(false);
  const [currentEvent, setCurrentEvent] = useState<Event | null>(null);

  if (!user.profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">No Profile Selected</h2>
          <p className="text-gray-600 mb-6">Please select a profile to start your simulation</p>
          <Link to="/select-profile">
            <Button>Select Profile</Button>
          </Link>
        </div>
      </div>
    );
  }

  const totalExpenses = user.financial.expenses.reduce((sum, e) => sum + e.amount, 0);
  const netIncome = user.financial.monthlyIncome - totalExpenses;
  const xpToNextLevel = (user.game.level * 1000) - user.game.xp;

  // Mock data for charts
  const balanceHistory = Array.from({ length: 6 }, (_, i) => ({
    month: `Month ${i + 1}`,
    balance: user.financial.balance - (5 - i) * 200 + Math.random() * 400,
  }));

  const expensesByCategory = [
    { name: 'Housing', value: 1200, color: '#3b82f6' },
    { name: 'Food', value: 300, color: '#10b981' },
    { name: 'Transportation', value: 350, color: '#f59e0b' },
    { name: 'Utilities', value: 150, color: '#8b5cf6' },
    { name: 'Other', value: 200, color: '#6b7280' },
  ];

  const handleNextMonth = () => {
    // Randomly trigger events
    if (Math.random() > 0.6) {
      const randomEvents: Event[] = [
        {
          id: '1',
          title: 'Car Breakdown',
          description: 'Your car broke down and needs repairs. How do you handle this unexpected expense?',
          type: 'decision',
          amount: 800,
          choices: [
            {
              id: '1a',
              text: 'Pay in full with savings',
              impact: { balance: -800, xp: 100 },
            },
            {
              id: '1b',
              text: 'Put it on credit card',
              impact: { balance: 0, creditScore: -10, xp: 20 },
            },
            {
              id: '1c',
              text: 'Get a payment plan',
              impact: { balance: -200, xp: 80 },
            },
          ],
        },
        {
          id: '2',
          title: 'Side Gig Opportunity',
          description: 'A friend offers you a side gig that pays $500, but it requires 20 hours of work this month.',
          type: 'decision',
          choices: [
            {
              id: '2a',
              text: 'Accept the gig',
              impact: { balance: 500, xp: 150 },
            },
            {
              id: '2b',
              text: 'Decline and focus on studies/work',
              impact: { xp: 50 },
            },
          ],
        },
        {
          id: '3',
          title: 'Credit Card Offer',
          description: 'You received a credit card offer with 0% APR for 12 months. What do you do?',
          type: 'decision',
          choices: [
            {
              id: '3a',
              text: 'Accept and use responsibly',
              impact: { creditScore: 20, xp: 100 },
            },
            {
              id: '3b',
              text: 'Decline the offer',
              impact: { xp: 50 },
            },
          ],
        },
      ];

      const randomEvent = randomEvents[Math.floor(Math.random() * randomEvents.length)];
      setCurrentEvent(randomEvent);
      setShowEvent(true);
    } else {
      nextMonth();
    }
  };

  const handleEventClose = () => {
    setShowEvent(false);
    setCurrentEvent(null);
    nextMonth();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2 font-bold text-xl">
              <Home className="w-6 h-6" />
              MoneyMind
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/crypto">
                <Button variant="ghost" size="sm">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Crypto Module
                </Button>
              </Link>
              <Link to="/ai-coach">
                <Button variant="ghost" size="sm">
                  <Bot className="w-4 h-4 mr-2" />
                  AI Coach
                </Button>
              </Link>
              <Link to="/progress">
                <Button variant="ghost" size="sm">
                  <Trophy className="w-4 h-4 mr-2" />
                  Progress
                </Button>
              </Link>
              <Link to="/tools">
                <Button variant="ghost" size="sm">
                  <Calculator className="w-4 h-4 mr-2" />
                  Tools
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Header Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Balance</span>
              <Wallet className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-2xl font-bold">${user.financial.balance.toFixed(2)}</p>
            <p className={`text-sm ${netIncome >= 0 ? 'text-green-600' : 'text-red-600'} flex items-center gap-1 mt-1`}>
              {netIncome >= 0 ? '+' : ''}{netIncome.toFixed(0)} this month
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Credit Score</span>
              <CreditCard className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-2xl font-bold">{user.financial.creditScore}</p>
            <p className="text-sm text-gray-500 mt-1">
              {user.financial.creditScore >= 700 ? 'Good' : user.financial.creditScore >= 650 ? 'Fair' : 'Poor'}
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Monthly Income</span>
              <DollarSign className="w-5 h-5 text-purple-500" />
            </div>
            <p className="text-2xl font-bold">${user.financial.monthlyIncome.toFixed(2)}</p>
            <p className="text-sm text-gray-500 mt-1">
              -{totalExpenses.toFixed(0)} expenses
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Level {user.game.level}</span>
              <Trophy className="w-5 h-5 text-orange-500" />
            </div>
            <Progress value={(user.game.xp % 1000) / 10} className="mb-2" />
            <p className="text-sm text-gray-500">
              {xpToNextLevel} XP to next level
            </p>
          </Card>
        </div>

        {/* Month Indicator */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-gray-500" />
            <div>
              <p className="text-sm text-gray-500">Current Month</p>
              <p className="text-xl font-bold">Month {user.month}</p>
            </div>
          </div>
          <Button onClick={handleNextMonth} size="lg" className="gap-2">
            Next Month
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Charts */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <h3 className="font-bold mb-4">Balance Over Time</h3>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={balanceHistory}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="balance" stroke="#3b82f6" fill="#93c5fd" />
                </AreaChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-6">
              <Tabs defaultValue="expenses">
                <TabsList className="mb-4">
                  <TabsTrigger value="expenses">Expenses</TabsTrigger>
                  <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
                </TabsList>
                
                <TabsContent value="expenses" className="space-y-3">
                  {user.financial.expenses.map((expense) => (
                    <div key={expense.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{expense.name}</p>
                        <p className="text-sm text-gray-500">{expense.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">${expense.amount}</p>
                        {expense.recurring && (
                          <Badge variant="secondary" className="text-xs">Recurring</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {user.financial.expenses.length === 0 && (
                    <p className="text-center text-gray-500 py-8">No expenses yet</p>
                  )}
                </TabsContent>

                <TabsContent value="breakdown">
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={expensesByCategory}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {expensesByCategory.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </TabsContent>
              </Tabs>
            </Card>
          </div>

          {/* Right Column - Quick Actions & Alerts */}
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-bold mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Link to="/tools/budget">
                  <Button variant="outline" className="w-full justify-start" size="sm">
                    <Calculator className="w-4 h-4 mr-2" />
                    Budget Planner
                  </Button>
                </Link>
                <Link to="/crypto">
                  <Button variant="outline" className="w-full justify-start" size="sm">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Invest/Trade
                  </Button>
                </Link>
                <Link to="/ai-coach">
                  <Button variant="outline" className="w-full justify-start" size="sm">
                    <Bot className="w-4 h-4 mr-2" />
                    Ask AI Coach
                  </Button>
                </Link>
                <Link to="/tools/credit">
                  <Button variant="outline" className="w-full justify-start" size="sm">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Credit Simulator
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Financial Health Alerts */}
            <Card className="p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-500" />
                Alerts
              </h3>
              <div className="space-y-3">
                {user.financial.balance < 1000 && (
                  <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <p className="text-sm font-medium text-orange-800">Low Balance</p>
                    <p className="text-xs text-orange-600 mt-1">
                      Your balance is below $1,000. Consider building an emergency fund.
                    </p>
                  </div>
                )}
                
                {user.financial.creditScore < 700 && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm font-medium text-blue-800">Credit Score Tip</p>
                    <p className="text-xs text-blue-600 mt-1">
                      Pay bills on time and keep credit utilization low to improve your score.
                    </p>
                  </div>
                )}

                {netIncome < 0 && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm font-medium text-red-800">Spending Alert</p>
                    <p className="text-xs text-red-600 mt-1">
                      You're spending more than you earn. Review your expenses.
                    </p>
                  </div>
                )}

                {user.financial.debt > 0 && (
                  <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <p className="text-sm font-medium text-purple-800">Debt: ${user.financial.debt}</p>
                    <p className="text-xs text-purple-600 mt-1">
                      Create a debt payoff plan to become debt-free faster.
                    </p>
                  </div>
                )}
              </div>
            </Card>

            {/* Investments */}
            {user.financial.investments.length > 0 && (
              <Card className="p-6">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <PiggyBank className="w-5 h-5 text-green-500" />
                  Investments
                </h3>
                <div className="space-y-2">
                  {user.financial.investments.map((inv) => (
                    <div key={inv.id} className="p-3 bg-green-50 rounded-lg">
                      <div className="flex justify-between items-start mb-1">
                        <p className="font-medium text-sm">{inv.name}</p>
                        <Badge variant="secondary" className="text-xs">{inv.type}</Badge>
                      </div>
                      <p className="text-lg font-bold">${inv.amount}</p>
                      <p className="text-xs text-green-600">
                        {inv.returnRate > 0 ? '+' : ''}{inv.returnRate}% return
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Event Modal */}
      {showEvent && currentEvent && (
        <EventModal event={currentEvent} onClose={handleEventClose} />
      )}
    </div>
  );
}