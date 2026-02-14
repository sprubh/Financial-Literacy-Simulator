import React, { createContext, useContext, useState, ReactNode } from 'react';
import { UserState, UserProfile, FinancialState, GameState, Event, EventChoice } from '../types';

interface UserContextType {
  user: UserState;
  setProfile: (profile: UserProfile) => void;
  updateFinancials: (updates: Partial<FinancialState>) => void;
  addExpense: (expense: any) => void;
  removeExpense: (id: string) => void;
  addInvestment: (investment: any) => void;
  earnXP: (amount: number) => void;
  earnBadge: (badgeId: string) => void;
  nextMonth: () => void;
  handleEventChoice: (event: Event, choice: EventChoice) => void;
  resetProgress: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const initialFinancialState: FinancialState = {
  balance: 0,
  monthlyIncome: 0,
  expenses: [],
  creditScore: 650,
  debt: 0,
  savings: 0,
  investments: [],
};

const initialGameState: GameState = {
  level: 1,
  xp: 0,
  badges: [],
  streak: 0,
};

const initialUserState: UserState = {
  profile: null,
  month: 1,
  financial: initialFinancialState,
  game: initialGameState,
  completedTutorials: [],
};

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserState>(initialUserState);

  const setProfile = (profile: UserProfile) => {
    let financial: FinancialState;
    
    switch (profile) {
      case 'high-school':
        financial = {
          ...initialFinancialState,
          balance: 500,
          monthlyIncome: 800,
          expenses: [
            { id: '1', name: 'Phone Bill', amount: 50, category: 'utilities', recurring: true },
            { id: '2', name: 'Gas', amount: 100, category: 'transportation', recurring: true },
          ],
        };
        break;
      case 'college':
        financial = {
          ...initialFinancialState,
          balance: 1500,
          monthlyIncome: 1200,
          debt: 5000,
          expenses: [
            { id: '1', name: 'Rent', amount: 600, category: 'housing', recurring: true },
            { id: '2', name: 'Groceries', amount: 200, category: 'food', recurring: true },
            { id: '3', name: 'Phone Bill', amount: 50, category: 'utilities', recurring: true },
          ],
        };
        break;
      case 'young-professional':
        financial = {
          ...initialFinancialState,
          balance: 3000,
          monthlyIncome: 3500,
          debt: 15000,
          creditScore: 680,
          expenses: [
            { id: '1', name: 'Rent', amount: 1200, category: 'housing', recurring: true },
            { id: '2', name: 'Car Payment', amount: 350, category: 'transportation', recurring: true },
            { id: '3', name: 'Groceries', amount: 300, category: 'food', recurring: true },
            { id: '4', name: 'Utilities', amount: 150, category: 'utilities', recurring: true },
          ],
        };
        break;
      case 'small-business':
        financial = {
          ...initialFinancialState,
          balance: 10000,
          monthlyIncome: 5000,
          debt: 25000,
          creditScore: 700,
          expenses: [
            { id: '1', name: 'Rent', amount: 1500, category: 'housing', recurring: true },
            { id: '2', name: 'Business Expenses', amount: 1000, category: 'business', recurring: true },
            { id: '3', name: 'Utilities', amount: 200, category: 'utilities', recurring: true },
          ],
        };
        break;
    }

    setUser({
      ...initialUserState,
      profile,
      financial,
    });
  };

  const updateFinancials = (updates: Partial<FinancialState>) => {
    setUser(prev => ({
      ...prev,
      financial: { ...prev.financial, ...updates },
    }));
  };

  const addExpense = (expense: any) => {
    setUser(prev => ({
      ...prev,
      financial: {
        ...prev.financial,
        expenses: [...prev.financial.expenses, { ...expense, id: Date.now().toString() }],
      },
    }));
  };

  const removeExpense = (id: string) => {
    setUser(prev => ({
      ...prev,
      financial: {
        ...prev.financial,
        expenses: prev.financial.expenses.filter(e => e.id !== id),
      },
    }));
  };

  const addInvestment = (investment: any) => {
    setUser(prev => ({
      ...prev,
      financial: {
        ...prev.financial,
        investments: [...prev.financial.investments, { ...investment, id: Date.now().toString() }],
        balance: prev.financial.balance - investment.amount,
      },
    }));
  };

  const earnXP = (amount: number) => {
    setUser(prev => {
      const newXP = prev.game.xp + amount;
      const newLevel = Math.floor(newXP / 1000) + 1;
      return {
        ...prev,
        game: {
          ...prev.game,
          xp: newXP,
          level: newLevel,
        },
      };
    });
  };

  const earnBadge = (badgeId: string) => {
    setUser(prev => ({
      ...prev,
      game: {
        ...prev.game,
        badges: prev.game.badges.map(b =>
          b.id === badgeId ? { ...b, earned: true, earnedDate: new Date().toISOString() } : b
        ),
      },
    }));
  };

  const nextMonth = () => {
    setUser(prev => {
      // Calculate recurring expenses
      const recurringExpenses = prev.financial.expenses.filter(e => e.recurring);
      const totalExpenses = recurringExpenses.reduce((sum, e) => sum + e.amount, 0);
      
      // Calculate investment returns
      const investmentReturns = prev.financial.investments.reduce(
        (sum, inv) => sum + (inv.amount * inv.returnRate / 12 / 100),
        0
      );

      const newBalance = prev.financial.balance + prev.financial.monthlyIncome - totalExpenses + investmentReturns;
      
      return {
        ...prev,
        month: prev.month + 1,
        financial: {
          ...prev.financial,
          balance: newBalance,
        },
      };
    });
  };

  const handleEventChoice = (event: Event, choice: EventChoice) => {
    setUser(prev => ({
      ...prev,
      financial: {
        ...prev.financial,
        balance: prev.financial.balance + (choice.impact.balance || 0),
        creditScore: Math.max(300, Math.min(850, prev.financial.creditScore + (choice.impact.creditScore || 0))),
      },
      game: {
        ...prev.game,
        xp: prev.game.xp + (choice.impact.xp || 0),
      },
    }));
  };

  const resetProgress = () => {
    setUser(initialUserState);
  };

  return (
    <UserContext.Provider
      value={{
        user,
        setProfile,
        updateFinancials,
        addExpense,
        removeExpense,
        addInvestment,
        earnXP,
        earnBadge,
        nextMonth,
        handleEventChoice,
        resetProgress,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
