import { useState } from 'react';
import { Link } from 'react-router';
import { Home, Calculator, CreditCard, PiggyBank, TrendingDown } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Slider } from '../components/ui/slider';

export default function Tools() {
  // Budget Calculator State
  const [income, setIncome] = useState('');
  const [needs, setNeeds] = useState('');
  const [wants, setWants] = useState('');
  const [savings, setSavings] = useState('');

  // Credit Score Simulator State
  const [paymentHistory, setPaymentHistory] = useState([95]);
  const [creditUtilization, setCreditUtilization] = useState([30]);
  const [creditAge, setCreditAge] = useState([5]);

  // Emergency Fund Calculator State
  const [monthlyExpenses, setMonthlyExpenses] = useState('');
  const [targetMonths, setTargetMonths] = useState('6');

  // Debt Payoff Calculator State
  const [debtAmount, setDebtAmount] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [monthlyPayment, setMonthlyPayment] = useState('');

  const calculateBudget = () => {
    const totalIncome = parseFloat(income) || 0;
    const recommended = {
      needs: totalIncome * 0.5,
      wants: totalIncome * 0.3,
      savings: totalIncome * 0.2,
    };
    return recommended;
  };

  const calculateCreditScore = () => {
    const paymentWeight = 0.35;
    const utilizationWeight = 0.30;
    const ageWeight = 0.15;
    
    const paymentScore = (paymentHistory[0] / 100) * 850 * paymentWeight;
    const utilizationScore = ((100 - creditUtilization[0]) / 100) * 850 * utilizationWeight;
    const ageScore = (Math.min(creditAge[0], 10) / 10) * 850 * ageWeight;
    
    const baseScore = 300;
    const calculatedScore = Math.round(baseScore + paymentScore + utilizationScore + ageScore);
    
    return Math.min(850, Math.max(300, calculatedScore));
  };

  const calculateEmergencyFund = () => {
    const expenses = parseFloat(monthlyExpenses) || 0;
    const months = parseFloat(targetMonths) || 0;
    return expenses * months;
  };

  const calculateDebtPayoff = () => {
    const debt = parseFloat(debtAmount) || 0;
    const rate = parseFloat(interestRate) / 100 / 12 || 0;
    const payment = parseFloat(monthlyPayment) || 0;

    if (payment <= 0 || debt <= 0) return null;

    let balance = debt;
    let months = 0;
    let totalInterest = 0;

    while (balance > 0 && months < 600) { // Max 50 years
      const interest = balance * rate;
      totalInterest += interest;
      balance = balance + interest - payment;
      months++;

      if (payment <= interest) {
        return null; // Payment too small
      }
    }

    return {
      months,
      years: (months / 12).toFixed(1),
      totalPaid: debt + totalInterest,
      totalInterest,
    };
  };

  const recommended = calculateBudget();
  const estimatedCreditScore = calculateCreditScore();
  const emergencyFundTarget = calculateEmergencyFund();
  const debtPayoffResult = calculateDebtPayoff();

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
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calculator className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Financial Tools</h1>
          <p className="text-gray-600">Plan your financial future with these calculators</p>
        </div>

        {/* Tools Tabs */}
        <Tabs defaultValue="budget" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
            <TabsTrigger value="budget" className="gap-2">
              <Calculator className="w-4 h-4" />
              Budget
            </TabsTrigger>
            <TabsTrigger value="credit" className="gap-2">
              <CreditCard className="w-4 h-4" />
              Credit Score
            </TabsTrigger>
            <TabsTrigger value="emergency" className="gap-2">
              <PiggyBank className="w-4 h-4" />
              Emergency Fund
            </TabsTrigger>
            <TabsTrigger value="debt" className="gap-2">
              <TrendingDown className="w-4 h-4" />
              Debt Payoff
            </TabsTrigger>
          </TabsList>

          {/* Budget Calculator */}
          <TabsContent value="budget">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="font-bold text-xl mb-4">Budget Calculator (50/30/20 Rule)</h3>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="income">Monthly Income</Label>
                    <Input
                      id="income"
                      type="number"
                      placeholder="3000"
                      value={income}
                      onChange={(e) => setIncome(e.target.value)}
                    />
                  </div>

                  <div className="pt-4 border-t">
                    <h4 className="font-semibold mb-3">Your Current Allocation:</h4>
                    
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="needs">Needs (Housing, Food, Bills)</Label>
                        <Input
                          id="needs"
                          type="number"
                          placeholder="1500"
                          value={needs}
                          onChange={(e) => setNeeds(e.target.value)}
                        />
                      </div>

                      <div>
                        <Label htmlFor="wants">Wants (Entertainment, Dining Out)</Label>
                        <Input
                          id="wants"
                          type="number"
                          placeholder="900"
                          value={wants}
                          onChange={(e) => setWants(e.target.value)}
                        />
                      </div>

                      <div>
                        <Label htmlFor="savings">Savings & Debt Payments</Label>
                        <Input
                          id="savings"
                          type="number"
                          placeholder="600"
                          value={savings}
                          onChange={(e) => setSavings(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold text-xl mb-4">Recommended Budget</h3>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">Monthly Income</span>
                      <span className="font-bold text-xl">${parseFloat(income) || 0}</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="flex justify-between mb-2">
                        <span className="font-semibold text-blue-900">Needs (50%)</span>
                        <span className="font-bold text-blue-600">${recommended.needs.toFixed(0)}</span>
                      </div>
                      <p className="text-sm text-blue-700">Housing, food, utilities, transportation</p>
                      {needs && (
                        <p className="text-xs text-blue-600 mt-2">
                          Your allocation: ${parseFloat(needs)} 
                          ({parseFloat(income) ? ((parseFloat(needs) / parseFloat(income)) * 100).toFixed(1) : 0}%)
                        </p>
                      )}
                    </div>

                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="flex justify-between mb-2">
                        <span className="font-semibold text-green-900">Wants (30%)</span>
                        <span className="font-bold text-green-600">${recommended.wants.toFixed(0)}</span>
                      </div>
                      <p className="text-sm text-green-700">Entertainment, hobbies, dining out</p>
                      {wants && (
                        <p className="text-xs text-green-600 mt-2">
                          Your allocation: ${parseFloat(wants)} 
                          ({parseFloat(income) ? ((parseFloat(wants) / parseFloat(income)) * 100).toFixed(1) : 0}%)
                        </p>
                      )}
                    </div>

                    <div className="p-4 bg-purple-50 rounded-lg">
                      <div className="flex justify-between mb-2">
                        <span className="font-semibold text-purple-900">Savings & Debt (20%)</span>
                        <span className="font-bold text-purple-600">${recommended.savings.toFixed(0)}</span>
                      </div>
                      <p className="text-sm text-purple-700">Emergency fund, investments, debt payments</p>
                      {savings && (
                        <p className="text-xs text-purple-600 mt-2">
                          Your allocation: ${parseFloat(savings)} 
                          ({parseFloat(income) ? ((parseFloat(savings) / parseFloat(income)) * 100).toFixed(1) : 0}%)
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Credit Score Simulator */}
          <TabsContent value="credit">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="font-bold text-xl mb-4">Credit Score Simulator</h3>
                <p className="text-sm text-gray-600 mb-6">
                  Adjust these factors to see how they impact your credit score
                </p>

                <div className="space-y-6">
                  <div>
                    <Label className="mb-2 block">Payment History (35% weight)</Label>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={paymentHistory}
                        onValueChange={setPaymentHistory}
                        max={100}
                        step={1}
                        className="flex-1"
                      />
                      <span className="font-semibold w-12 text-right">{paymentHistory[0]}%</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Percentage of bills paid on time
                    </p>
                  </div>

                  <div>
                    <Label className="mb-2 block">Credit Utilization (30% weight)</Label>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={creditUtilization}
                        onValueChange={setCreditUtilization}
                        max={100}
                        step={1}
                        className="flex-1"
                      />
                      <span className="font-semibold w-12 text-right">{creditUtilization[0]}%</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      How much of your available credit you're using
                    </p>
                  </div>

                  <div>
                    <Label className="mb-2 block">Credit History Age (15% weight)</Label>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={creditAge}
                        onValueChange={setCreditAge}
                        max={20}
                        step={1}
                        className="flex-1"
                      />
                      <span className="font-semibold w-16 text-right">{creditAge[0]} years</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Average age of your credit accounts
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold text-xl mb-4">Estimated Credit Score</h3>
                
                <div className="text-center py-8">
                  <div className="text-6xl font-bold mb-4" style={{
                    color: estimatedCreditScore >= 700 ? '#10b981' : 
                           estimatedCreditScore >= 650 ? '#f59e0b' : '#ef4444'
                  }}>
                    {estimatedCreditScore}
                  </div>
                  <p className="text-lg font-semibold mb-2">
                    {estimatedCreditScore >= 800 ? 'Exceptional' :
                     estimatedCreditScore >= 740 ? 'Very Good' :
                     estimatedCreditScore >= 670 ? 'Good' :
                     estimatedCreditScore >= 580 ? 'Fair' : 'Poor'}
                  </p>
                  <div className="max-w-xs mx-auto bg-gray-100 h-3 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500"
                      style={{ width: `${((estimatedCreditScore - 300) / 550) * 100}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1 max-w-xs mx-auto">
                    <span>300</span>
                    <span>850</span>
                  </div>
                </div>

                <div className="space-y-3 mt-6">
                  <h4 className="font-semibold">Tips to Improve:</h4>
                  <div className="space-y-2 text-sm">
                    {paymentHistory[0] < 95 && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded">
                        <p className="text-red-800 font-medium">Pay all bills on time</p>
                        <p className="text-red-600 text-xs">Payment history is the biggest factor</p>
                      </div>
                    )}
                    {creditUtilization[0] > 30 && (
                      <div className="p-3 bg-orange-50 border border-orange-200 rounded">
                        <p className="text-orange-800 font-medium">Lower credit utilization</p>
                        <p className="text-orange-600 text-xs">Try to keep it below 30%</p>
                      </div>
                    )}
                    {creditAge[0] < 3 && (
                      <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                        <p className="text-blue-800 font-medium">Build credit history</p>
                        <p className="text-blue-600 text-xs">Keep old accounts open</p>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Emergency Fund Calculator */}
          <TabsContent value="emergency">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="font-bold text-xl mb-4">Emergency Fund Calculator</h3>
                <p className="text-sm text-gray-600 mb-6">
                  Calculate how much you should save for emergencies
                </p>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="monthlyExpenses">Monthly Expenses</Label>
                    <Input
                      id="monthlyExpenses"
                      type="number"
                      placeholder="2000"
                      value={monthlyExpenses}
                      onChange={(e) => setMonthlyExpenses(e.target.value)}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Total of all your monthly bills and expenses
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="targetMonths">Target Months of Expenses</Label>
                    <Input
                      id="targetMonths"
                      type="number"
                      placeholder="6"
                      value={targetMonths}
                      onChange={(e) => setTargetMonths(e.target.value)}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Typically 3-6 months recommended
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold text-xl mb-4">Your Emergency Fund Goal</h3>
                
                <div className="text-center py-8">
                  <div className="text-5xl font-bold text-green-600 mb-4">
                    ${emergencyFundTarget.toLocaleString()}
                  </div>
                  <p className="text-gray-600 mb-6">
                    Recommended emergency fund based on {targetMonths} months of expenses
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <p className="font-semibold text-blue-900 mb-2">Why You Need This:</p>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li>• Job loss protection</li>
                      <li>• Medical emergencies</li>
                      <li>• Car repairs</li>
                      <li>• Home repairs</li>
                      <li>• Avoid debt in crises</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-green-50 rounded-lg">
                    <p className="font-semibold text-green-900 mb-2">How to Build It:</p>
                    <ul className="text-sm text-green-700 space-y-1">
                      <li>• Start with $500-$1,000</li>
                      <li>• Automate monthly savings</li>
                      <li>• Use a high-yield savings account</li>
                      <li>• Keep it separate from spending money</li>
                    </ul>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Debt Payoff Calculator */}
          <TabsContent value="debt">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="font-bold text-xl mb-4">Debt Payoff Calculator</h3>
                <p className="text-sm text-gray-600 mb-6">
                  See how long it will take to pay off your debt
                </p>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="debtAmount">Total Debt Amount</Label>
                    <Input
                      id="debtAmount"
                      type="number"
                      placeholder="5000"
                      value={debtAmount}
                      onChange={(e) => setDebtAmount(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="interestRate">Annual Interest Rate (%)</Label>
                    <Input
                      id="interestRate"
                      type="number"
                      placeholder="18"
                      value={interestRate}
                      onChange={(e) => setInterestRate(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="monthlyPayment">Monthly Payment</Label>
                    <Input
                      id="monthlyPayment"
                      type="number"
                      placeholder="200"
                      value={monthlyPayment}
                      onChange={(e) => setMonthlyPayment(e.target.value)}
                    />
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="font-bold text-xl mb-4">Payoff Timeline</h3>
                
                {debtPayoffResult ? (
                  <div>
                    <div className="text-center py-6 border-b mb-6">
                      <div className="text-4xl font-bold text-purple-600 mb-2">
                        {debtPayoffResult.years} years
                      </div>
                      <p className="text-gray-600">
                        ({debtPayoffResult.months} months)
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-600">Original Debt:</span>
                        <span className="font-bold">${parseFloat(debtAmount).toLocaleString()}</span>
                      </div>

                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-600">Total Interest:</span>
                        <span className="font-bold text-red-600">
                          ${debtPayoffResult.totalInterest.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </span>
                      </div>

                      <div className="flex justify-between py-2 border-b">
                        <span className="text-gray-600">Total Amount Paid:</span>
                        <span className="font-bold">
                          ${debtPayoffResult.totalPaid.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                        </span>
                      </div>
                    </div>

                    <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="font-semibold text-yellow-900 mb-2">💡 Tip:</p>
                      <p className="text-sm text-yellow-700">
                        Paying just $50 more per month could significantly reduce your payoff time and total interest paid!
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Calculator className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <p>Enter your debt details to see the payoff timeline</p>
                    {monthlyPayment && interestRate && parseFloat(monthlyPayment) <= (parseFloat(debtAmount) * (parseFloat(interestRate) / 100 / 12)) && (
                      <p className="text-red-600 text-sm mt-2">
                        Monthly payment is too low to pay off the debt!
                      </p>
                    )}
                  </div>
                )}
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}