import { Link } from 'react-router';
import { Brain, TrendingUp, Shield, Trophy, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full mb-6">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">The Future of Financial Education</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            MoneyMind
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 mb-4">
            The Financial Literacy Simulator
          </p>
          
          <p className="text-lg text-gray-500 mb-8 max-w-2xl mx-auto">
            Master real-world money management through interactive simulations, gamification, and AI-driven feedback. 
            Learn by living it—before costly mistakes happen.
          </p>
          
          <div className="flex gap-4 justify-center">
            <Link to="/select-profile">
              <Button size="lg" className="gap-2">
                Start Your Journey
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button size="lg" variant="outline">
                View Demo
              </Button>
            </Link>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16">
          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <Brain className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold mb-2">Life Simulation</h3>
            <p className="text-sm text-gray-600">
              Experience real-life financial scenarios with income, bills, and unexpected expenses
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold mb-2">AI Financial Coach</h3>
            <p className="text-sm text-gray-600">
              Get personalized guidance and learn from your mistakes with AI-powered feedback
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold mb-2">Crypto Sandbox</h3>
            <p className="text-sm text-gray-600">
              Practice cryptocurrency trading safely with virtual money and learn about blockchain
            </p>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <Trophy className="w-6 h-6 text-orange-600" />
            </div>
            <h3 className="font-semibold mb-2">Gamification</h3>
            <p className="text-sm text-gray-600">
              Earn XP, unlock badges, and level up your financial literacy skills
            </p>
          </Card>
        </div>

        {/* Why It Matters Section */}
        <div className="mt-24 bg-white rounded-2xl p-8 md:p-12 shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-8 h-8 text-blue-600" />
            <h2 className="text-3xl font-bold">Why It Matters</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="text-4xl font-bold text-blue-600 mb-2">66%</div>
              <p className="text-gray-600">
                of teens graduate without understanding credit cards, loans, or taxes
              </p>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-600 mb-2">$80B</div>
              <p className="text-gray-600">
                lost to crypto scams targeting young investors annually
              </p>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-600 mb-2">Early</div>
              <p className="text-gray-600">
                Poor financial habits start early—learn good ones before it's too late
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Build Your Financial Future?</h2>
          <p className="text-gray-600 mb-6">
            Choose your profile and start your financial literacy journey today
          </p>
          <Link to="/select-profile">
            <Button size="lg" className="gap-2">
              Get Started Free
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}