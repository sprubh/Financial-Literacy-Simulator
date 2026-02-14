import { useNavigate } from 'react-router';
import { GraduationCap, BookOpen, Briefcase, Store, ArrowRight } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { UserProfile } from '../types';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';

export default function SelectProfile() {
  const navigate = useNavigate();
  const { setProfile } = useUser();

  const profiles = [
    {
      id: 'high-school' as UserProfile,
      icon: GraduationCap,
      title: 'High School Student',
      income: '$800/month',
      description: 'Part-time job, basic expenses, learning the fundamentals',
      color: 'blue',
      starting: {
        balance: '$500',
        debt: '$0',
        creditScore: '650',
      },
    },
    {
      id: 'college' as UserProfile,
      icon: BookOpen,
      title: 'College Student',
      income: '$1,200/month',
      description: 'Managing rent, student loans, and budgeting basics',
      color: 'purple',
      starting: {
        balance: '$1,500',
        debt: '$5,000',
        creditScore: '650',
      },
    },
    {
      id: 'young-professional' as UserProfile,
      icon: Briefcase,
      title: 'Young Professional',
      income: '$3,500/month',
      description: 'Full-time career, managing car payments and building credit',
      color: 'green',
      starting: {
        balance: '$3,000',
        debt: '$15,000',
        creditScore: '680',
      },
    },
    {
      id: 'small-business' as UserProfile,
      icon: Store,
      title: 'Small Business Owner',
      income: '$5,000/month',
      description: 'Running a business, managing investments and larger expenses',
      color: 'orange',
      starting: {
        balance: '$10,000',
        debt: '$25,000',
        creditScore: '700',
      },
    },
  ];

  const handleSelect = (profileId: UserProfile) => {
    setProfile(profileId);
    navigate('/dashboard');
  };

  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    purple: 'from-purple-500 to-purple-600',
    green: 'from-green-500 to-green-600',
    orange: 'from-orange-500 to-orange-600',
  };

  const bgColorClasses = {
    blue: 'bg-blue-100',
    purple: 'bg-purple-100',
    green: 'bg-green-100',
    orange: 'bg-orange-100',
  };

  const iconColorClasses = {
    blue: 'text-blue-600',
    purple: 'text-purple-600',
    green: 'text-green-600',
    orange: 'text-orange-600',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Choose Your Profile</h1>
          <p className="text-lg text-gray-600">
            Select the life simulation that matches your current stage
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {profiles.map((profile) => {
            const Icon = profile.icon;
            return (
              <Card
                key={profile.id}
                className="p-6 hover:shadow-xl transition-all cursor-pointer border-2 hover:border-gray-300"
                onClick={() => handleSelect(profile.id)}
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className={`w-16 h-16 ${bgColorClasses[profile.color as keyof typeof bgColorClasses]} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-8 h-8 ${iconColorClasses[profile.color as keyof typeof iconColorClasses]}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold mb-1">{profile.title}</h3>
                    <p className="text-sm text-gray-500 mb-2">{profile.income}</p>
                    <p className="text-sm text-gray-600">{profile.description}</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <p className="text-xs text-gray-500 mb-2 font-medium">Starting Conditions:</p>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div>
                      <p className="text-lg font-bold">{profile.starting.balance}</p>
                      <p className="text-xs text-gray-500">Balance</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold">{profile.starting.debt}</p>
                      <p className="text-xs text-gray-500">Debt</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold">{profile.starting.creditScore}</p>
                      <p className="text-xs text-gray-500">Credit</p>
                    </div>
                  </div>
                </div>

                <Button className={`w-full bg-gradient-to-r ${colorClasses[profile.color as keyof typeof colorClasses]}`}>
                  Start Simulation
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}