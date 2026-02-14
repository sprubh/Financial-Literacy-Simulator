import { Link } from 'react-router';
import { Home, Trophy, Star, Award, Zap, TrendingUp, Target, Calendar } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { Card } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { Badge } from '../components/ui/badge';

export default function ProgressPage() {
  const { user } = useUser();

  const allBadges = [
    {
      id: 'first-month',
      name: 'First Month',
      description: 'Complete your first month',
      icon: Calendar,
      color: 'blue',
      earned: user.month >= 1,
    },
    {
      id: 'save-master',
      name: 'Savings Master',
      description: 'Save $1,000 in your account',
      icon: Target,
      color: 'green',
      earned: user.financial.balance >= 1000,
    },
    {
      id: 'credit-builder',
      name: 'Credit Builder',
      description: 'Reach a credit score of 700',
      icon: TrendingUp,
      color: 'purple',
      earned: user.financial.creditScore >= 700,
    },
    {
      id: 'investor',
      name: 'First Investment',
      description: 'Make your first investment',
      icon: Award,
      color: 'orange',
      earned: user.financial.investments.length > 0,
    },
    {
      id: 'budget-pro',
      name: 'Budget Pro',
      description: 'Maintain positive cash flow for 3 months',
      icon: Star,
      color: 'yellow',
      earned: user.month >= 3 && user.financial.monthlyIncome > user.financial.expenses.reduce((s, e) => s + e.amount, 0),
    },
    {
      id: 'level-5',
      name: 'Level 5 Achieved',
      description: 'Reach level 5',
      icon: Zap,
      color: 'pink',
      earned: user.game.level >= 5,
    },
  ];

  const earnedBadges = allBadges.filter(b => b.earned);
  const xpToNextLevel = (user.game.level * 1000) - user.game.xp;
  const xpProgress = (user.game.xp % 1000) / 10;

  const levelTitles = [
    'Budget Beginner',
    'Money Learner',
    'Finance Student',
    'Savings Expert',
    'Wealth Builder',
    'Investment Pro',
    'Financial Strategist',
    'Money Master',
    'Wealth Guru',
    'Financial Legend',
  ];

  const currentTitle = levelTitles[Math.min(user.game.level - 1, levelTitles.length - 1)];
  const nextTitle = levelTitles[Math.min(user.game.level, levelTitles.length - 1)];

  const milestones = [
    {
      title: 'Complete First Month',
      completed: user.month >= 1,
      xp: 100,
    },
    {
      title: 'Reach $5,000 Balance',
      completed: user.financial.balance >= 5000,
      xp: 500,
    },
    {
      title: 'Get 700+ Credit Score',
      completed: user.financial.creditScore >= 700,
      xp: 300,
    },
    {
      title: 'Make 5 Investments',
      completed: user.financial.investments.length >= 5,
      xp: 400,
    },
    {
      title: 'Reach Month 12',
      completed: user.month >= 12,
      xp: 1000,
    },
  ];

  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
    yellow: 'bg-yellow-100 text-yellow-600',
    pink: 'bg-pink-100 text-pink-600',
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/dashboard" className="flex items-center gap-2 font-bold text-xl">
              <Home className="w-6 h-6" />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Your Progress</h1>
          <p className="text-gray-600">Track your financial literacy journey</p>
        </div>

        {/* Level Progress */}
        <Card className="p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm text-gray-500 mb-1">Current Level</p>
              <h2 className="text-3xl font-bold flex items-center gap-2">
                Level {user.game.level}
                <Badge className="bg-gradient-to-r from-orange-500 to-yellow-500">
                  {currentTitle}
                </Badge>
              </h2>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500 mb-1">Total XP</p>
              <p className="text-2xl font-bold text-purple-600">{user.game.xp}</p>
            </div>
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Progress to Level {user.game.level + 1}</span>
              <span>{xpToNextLevel} XP remaining</span>
            </div>
            <Progress value={xpProgress} className="h-3" />
          </div>

          <p className="text-sm text-gray-500 text-center">
            Next Title: <span className="font-semibold text-gray-700">{nextTitle}</span>
          </p>
        </Card>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Badges */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
                <Award className="w-6 h-6 text-orange-500" />
                Badges ({earnedBadges.length}/{allBadges.length})
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {allBadges.map((badge) => {
                  const Icon = badge.icon;
                  return (
                    <div
                      key={badge.id}
                      className={`p-4 rounded-lg border-2 text-center transition-all ${
                        badge.earned
                          ? 'border-gray-300 bg-white'
                          : 'border-gray-200 bg-gray-50 opacity-50'
                      }`}
                    >
                      <div
                        className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 ${
                          badge.earned
                            ? colorClasses[badge.color as keyof typeof colorClasses]
                            : 'bg-gray-200 text-gray-400'
                        }`}
                      >
                        <Icon className="w-8 h-8" />
                      </div>
                      <p className="font-semibold text-sm mb-1">{badge.name}</p>
                      <p className="text-xs text-gray-500">{badge.description}</p>
                      {badge.earned && (
                        <Badge variant="default" className="mt-2 text-xs">
                          Earned!
                        </Badge>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Milestones */}
            <Card className="p-6">
              <h3 className="font-bold text-xl mb-4 flex items-center gap-2">
                <Target className="w-6 h-6 text-blue-500" />
                Milestones
              </h3>
              <div className="space-y-3">
                {milestones.map((milestone, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border-2 flex items-center justify-between ${
                      milestone.completed
                        ? 'border-green-300 bg-green-50'
                        : 'border-gray-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          milestone.completed ? 'bg-green-500' : 'bg-gray-300'
                        }`}
                      >
                        {milestone.completed ? (
                          <Star className="w-5 h-5 text-white" />
                        ) : (
                          <span className="text-white font-bold">{index + 1}</span>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold">{milestone.title}</p>
                        <p className="text-sm text-gray-500">+{milestone.xp} XP</p>
                      </div>
                    </div>
                    {milestone.completed && (
                      <Badge className="bg-green-600">Completed</Badge>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Stats Sidebar */}
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-bold mb-4">Statistics</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Months Played</span>
                    <span className="font-bold">{user.month}</span>
                  </div>
                  <Progress value={Math.min((user.month / 12) * 100, 100)} />
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Credit Score</span>
                    <span className="font-bold">{user.financial.creditScore}</span>
                  </div>
                  <Progress value={((user.financial.creditScore - 300) / 550) * 100} />
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Badges Earned</span>
                    <span className="font-bold">{earnedBadges.length}/{allBadges.length}</span>
                  </div>
                  <Progress value={(earnedBadges.length / allBadges.length) * 100} />
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Investments</span>
                    <span className="font-bold">{user.financial.investments.length}</span>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-purple-50 to-blue-50">
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-600" />
                Keep Going!
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                You're making great progress on your financial literacy journey. Keep learning and making smart decisions!
              </p>
              <Link to="/ai-coach">
                <Button size="sm" className="w-full">
                  Get Coaching
                </Button>
              </Link>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold mb-3">Leaderboard Position</h3>
              <div className="text-center py-4">
                <div className="text-4xl font-bold text-blue-600 mb-2">
                  #{Math.floor(Math.random() * 100) + 1}
                </div>
                <p className="text-sm text-gray-600">
                  Out of {Math.floor(Math.random() * 1000) + 500} players
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}