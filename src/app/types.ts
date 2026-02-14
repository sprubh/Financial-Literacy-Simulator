// Core types for MoneyMind application

export type UserProfile = 'high-school' | 'college' | 'young-professional' | 'small-business';

export interface FinancialState {
  balance: number;
  monthlyIncome: number;
  expenses: Expense[];
  creditScore: number;
  debt: number;
  savings: number;
  investments: Investment[];
}

export interface Expense {
  id: string;
  name: string;
  amount: number;
  category: string;
  recurring: boolean;
  dueDate?: string;
}

export interface Investment {
  id: string;
  name: string;
  amount: number;
  type: 'stock' | 'crypto' | 'bond' | 'savings';
  returnRate: number;
}

export interface GameState {
  level: number;
  xp: number;
  badges: Badge[];
  streak: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned: boolean;
  earnedDate?: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  type: 'expense' | 'income' | 'decision';
  amount?: number;
  choices?: EventChoice[];
}

export interface EventChoice {
  id: string;
  text: string;
  impact: {
    balance?: number;
    creditScore?: number;
    xp?: number;
  };
}

export interface UserState {
  profile: UserProfile | null;
  month: number;
  financial: FinancialState;
  game: GameState;
  completedTutorials: string[];
}
