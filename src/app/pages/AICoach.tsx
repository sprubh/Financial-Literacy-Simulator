import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { Bot, Send, Home, Sparkles, TrendingUp, DollarSign, CreditCard, PiggyBank, Key, AlertCircle, CheckCircle } from 'lucide-react';
import { useUser } from '../context/UserContext';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { financialDataService } from '../services/financialDataService';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

export default function AICoach() {
  const { user } = useUser();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: `Hello! I'm your AI Financial Coach. I'm here to help you make smarter financial decisions. Based on your profile, I see you're managing a balance of $${user.financial.balance.toFixed(2)} with a credit score of ${user.financial.creditScore}. What would you like to learn about today?`,
      sender: 'ai',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [tempApiKey, setTempApiKey] = useState('');
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load API key from localStorage
  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) {
      setApiKey(savedKey);
    }
    // No default API key - users must provide their own
  }, []);

  const quickTopics = [
    { icon: PiggyBank, label: 'Building Emergency Fund', color: 'blue' },
    { icon: CreditCard, label: 'Improving Credit Score', color: 'green' },
    { icon: TrendingUp, label: 'Investment Basics', color: 'purple' },
    { icon: DollarSign, label: 'Budgeting Tips', color: 'orange' },
  ];

  const aiResponses: { [key: string]: string } = {
    'emergency fund': `Great question! An emergency fund is crucial for financial security. Here's what I recommend:\n\n1. **Start small**: Aim for $500-1000 initially\n2. **Build to 3-6 months**: Eventually save 3-6 months of expenses\n3. **Keep it accessible**: Use a high-yield savings account\n4. **Automate it**: Set up automatic transfers each month\n\nBased on your monthly expenses of $${user.financial.expenses.reduce((sum, e) => sum + e.amount, 0)}, you should aim for ${(user.financial.expenses.reduce((sum, e) => sum + e.amount, 0) * 3).toFixed(0)} - ${(user.financial.expenses.reduce((sum, e) => sum + e.amount, 0) * 6).toFixed(0)}.`,
    
    'credit score': `Your current credit score is ${user.financial.creditScore}. Here's how to improve it:\n\n1. **Pay on time**: Payment history is 35% of your score\n2. **Keep utilization low**: Use less than 30% of available credit\n3. **Don't close old accounts**: Credit history length matters\n4. **Mix credit types**: Having different types helps\n5. **Limit new applications**: Too many hurt your score\n\nYour score is ${user.financial.creditScore >= 700 ? 'good' : 'fair'}. ${user.financial.creditScore < 700 ? 'Focus on paying all bills on time for the next 6 months to see improvement.' : 'Keep up the good work!'}`,
    
    'investment': `Investing is key to building wealth! Here are the basics:\n\n1. **Start early**: Time is your best friend with compound interest\n2. **Diversify**: Don't put all eggs in one basket\n3. **Low-cost index funds**: Great for beginners\n4. **401(k) match**: Free money from your employer\n5. **Emergency fund first**: Have 3-6 months saved before investing heavily\n\nWith your current income of $${user.financial.monthlyIncome}, I'd suggest starting with 10-15% for retirement savings.`,
    
    'budget': `Budgeting is the foundation of financial success! Try the 50/30/20 rule:\n\n- **50%** Needs (rent, groceries, utilities)\n- **30%** Wants (entertainment, dining out)\n- **20%** Savings & Debt\n\nYour current monthly income: $${user.financial.monthlyIncome}\nYour expenses: $${user.financial.expenses.reduce((sum, e) => sum + e.amount, 0)}\nLeft over: $${user.financial.monthlyIncome - user.financial.expenses.reduce((sum, e) => sum + e.amount, 0)}\n\n${user.financial.monthlyIncome - user.financial.expenses.reduce((sum, e) => sum + e.amount, 0) < 0 ? 'You\'re spending more than you earn. Let\'s work on reducing expenses!' : 'Great job having money left over! Consider putting it towards savings or investments.'}`,
    
    'crypto': `Cryptocurrency can be exciting but risky! Here's what you need to know:\n\n⚠️ **Important Warnings:**\n- Very volatile - prices swing wildly\n- Not FDIC insured\n- Many scams exist\n- Only invest what you can afford to lose\n\n**If you decide to invest:**\n1. Start with just 1-5% of your portfolio\n2. Use reputable exchanges (Coinbase, Kraken)\n3. Enable 2-factor authentication\n4. Never share your private keys\n5. Be wary of "guaranteed returns"\n\nTry our Crypto Sandbox to practice with fake money first!`,
    
    'debt': `Let's tackle your debt! ${user.financial.debt > 0 ? `You currently have $${user.financial.debt} in debt.` : 'Great news - you\'re debt-free!'}\n\n**Two popular strategies:**\n\n**Avalanche Method** (Save more money):\n- Pay minimums on all debts\n- Put extra toward highest interest rate\n\n**Snowball Method** (Build momentum):\n- Pay minimums on all debts\n- Put extra toward smallest balance\n\n${user.financial.debt > 0 ? 'I recommend trying the avalanche method to save on interest. Would you like help creating a payoff plan?' : 'Stay debt-free by avoiding unnecessary purchases and building an emergency fund!'}`,
    
    'default': `That's a great question! Let me help you with that.\n\nAs your AI coach, I can explain financial concepts in simple terms and help you make better decisions. Some topics I can help with:\n\n- Building an emergency fund\n- Improving your credit score\n- Understanding investments\n- Creating a budget\n- Managing debt\n- Cryptocurrency basics\n- Saving strategies\n\nWhat specific topic would you like to explore?`,
  };

  const handleSaveApiKey = () => {
    if (tempApiKey.trim()) {
      setApiKey(tempApiKey);
      localStorage.setItem('gemini_api_key', tempApiKey);
      setShowApiKeyInput(false);
      
      const successMessage: Message = {
        id: Date.now().toString(),
        text: "Great! Your Google Gemini API key has been saved. I'm now powered by AI and can have more natural conversations with you. Ask me anything about finance!",
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, successMessage]);
    }
  };

  const handleRemoveApiKey = () => {
    setApiKey('');
    setTempApiKey('');
    localStorage.removeItem('gemini_api_key');
    
    const infoMessage: Message = {
      id: Date.now().toString(),
      text: "API key removed. I'll now use my built-in responses for common questions. You can still ask me about budgeting, credit scores, investments, and more!",
      sender: 'ai',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, infoMessage]);
  };

  const generateAIResponse = async (userInput: string): Promise<string> => {
    // Check if user is asking about specific stocks or crypto
    const lowerInput = userInput.toLowerCase();
    
    // Detect stock/crypto queries
    const stockSymbols = ['spy', 's&p 500', 's&p500', 'apple', 'aapl', 'tesla', 'tsla', 'google', 'googl', 'microsoft', 'msft', 'amazon', 'amzn', 'nvidia', 'nvda', 'meta', 'netflix', 'nflx'];
    const cryptoKeywords = ['bitcoin', 'btc', 'ethereum', 'eth', 'crypto', 'cryptocurrency'];
    const marketKeywords = ['s&p 500', 's&p', 'dow', 'nasdaq', 'market', 'stock market', 'indices'];
    
    const isStockQuery = stockSymbols.some(symbol => lowerInput.includes(symbol)) || lowerInput.includes('stock');
    const isCryptoQuery = cryptoKeywords.some(keyword => lowerInput.includes(keyword));
    const isMarketQuery = marketKeywords.some(keyword => lowerInput.includes(keyword));
    
    // Fetch real-time data if it's a stock/crypto query
    if (isMarketQuery || lowerInput.includes('s&p')) {
      try {
        const indices = await financialDataService.getMarketIndices();
        const sp500 = indices.find(idx => idx.symbol === '^GSPC');
        const dow = indices.find(idx => idx.symbol === '^DJI');
        const nasdaq = indices.find(idx => idx.symbol === '^IXIC');
        
        let response = '📊 **Current Market Overview**\\n\\n';
        
        if (sp500) {
          response += `**S&P 500**: ${financialDataService.formatCurrency(sp500.price)} `;
          response += `(${financialDataService.formatPercent(sp500.changePercent)}) `;
          response += `${sp500.changePercent >= 0 ? '📈' : '📉'}\\n\\n`;
        }
        
        if (dow) {
          response += `**Dow Jones**: ${financialDataService.formatCurrency(dow.price, 0)} `;
          response += `(${financialDataService.formatPercent(dow.changePercent)}) `;
          response += `${dow.changePercent >= 0 ? '📈' : '📉'}\\n\\n`;
        }
        
        if (nasdaq) {
          response += `**NASDAQ**: ${financialDataService.formatCurrency(nasdaq.price)} `;
          response += `(${financialDataService.formatPercent(nasdaq.changePercent)}) `;
          response += `${nasdaq.changePercent >= 0 ? '📈' : '📉'}\\n\\n`;
        }
        
        response += '\\n**What this means:**\\n';
        const avgChange = indices.reduce((sum, idx) => sum + idx.changePercent, 0) / indices.length;
        
        if (avgChange > 1) {
          response += '✅ The market is having a strong positive day! This is generally good for investors with stock holdings.';
        } else if (avgChange > 0) {
          response += '✅ The market is up slightly today. Modest gains across major indices.';
        } else if (avgChange > -1) {
          response += '⚠️ The market is down slightly today. Minor corrections are normal and healthy.';
        } else {
          response += '📉 The market is down significantly today. Remember: stay calm and focus on long-term goals!';
        }
        
        return response;
      } catch (error) {
        console.error('Error fetching market data:', error);
      }
    }
    
    if (isStockQuery && !isCryptoQuery) {
      // Extract potential stock symbol
      const words = userInput.toUpperCase().split(/\s+/);
      const commonStocks: { [key: string]: string } = {
        'APPLE': 'AAPL',
        'TESLA': 'TSLA',
        'GOOGLE': 'GOOGL',
        'MICROSOFT': 'MSFT',
        'AMAZON': 'AMZN',
        'NVIDIA': 'NVDA',
        'META': 'META',
        'NETFLIX': 'NFLX',
        'SPY': 'SPY',
        'S&P': 'SPY',
      };
      
      let symbol = '';
      for (const word of words) {
        if (commonStocks[word]) {
          symbol = commonStocks[word];
          break;
        }
        // Check if it looks like a stock symbol (2-5 uppercase letters)
        if (/^[A-Z]{2,5}$/.test(word)) {
          symbol = word;
          break;
        }
      }
      
      if (symbol) {
        try {
          const stockData = await financialDataService.getStockQuote(symbol);
          if (stockData) {
            let response = `📈 **${stockData.name} (${stockData.symbol})**\\n\\n`;
            response += `**Current Price**: ${financialDataService.formatCurrency(stockData.price)}\\n`;
            response += `**Change**: ${financialDataService.formatCurrency(stockData.change)} `;
            response += `(${financialDataService.formatPercent(stockData.changePercent)}) `;
            response += `${stockData.changePercent >= 0 ? '📈' : '📉'}\\n\\n`;
            
            if (stockData.marketCap) {
              response += `**Market Cap**: ${financialDataService.formatLargeNumber(stockData.marketCap)}\\n`;
            }
            if (stockData.volume) {
              response += `**Volume**: ${financialDataService.formatLargeNumber(stockData.volume)}\\n`;
            }
            
            response += '\\n**Investment Perspective:**\\n';
            if (stockData.changePercent >= 0) {
              response += '✅ The stock is up today. Remember to consider long-term trends rather than daily fluctuations.';
            } else {
              response += '⚠️ The stock is down today. This could be a buying opportunity, but always do thorough research first!';
            }
            
            response += '\\n\\n💡 **Tip**: Never invest money you cannot afford to lose, and always diversify your portfolio!';
            
            return response;
          }
        } catch (error) {
          console.error('Error fetching stock data:', error);
        }
      }
    }
    
    if (isCryptoQuery) {
      const cryptoMap: { [key: string]: string } = {
        'bitcoin': 'bitcoin',
        'btc': 'bitcoin',
        'ethereum': 'ethereum',
        'eth': 'ethereum',
        'dogecoin': 'dogecoin',
        'doge': 'dogecoin',
      };
      
      let cryptoId = '';
      for (const [keyword, id] of Object.entries(cryptoMap)) {
        if (lowerInput.includes(keyword)) {
          cryptoId = id;
          break;
        }
      }
      
      if (cryptoId) {
        try {
          const cryptoData = await financialDataService.getCryptoQuote(cryptoId);
          if (cryptoData) {
            let response = `₿ **${cryptoData.name} (${cryptoData.symbol})**\\n\\n`;
            response += `**Current Price**: ${financialDataService.formatCurrency(cryptoData.price)}\\n`;
            response += `**24h Change**: ${financialDataService.formatPercent(cryptoData.change24h)} `;
            response += `${cryptoData.change24h >= 0 ? '📈' : '📉'}\\n\\n`;
            
            if (cryptoData.marketCap) {
              response += `**Market Cap**: ${financialDataService.formatLargeNumber(cryptoData.marketCap)}\\n`;
            }
            if (cryptoData.volume24h) {
              response += `**24h Volume**: ${financialDataService.formatLargeNumber(cryptoData.volume24h)}\\n`;
            }
            
            response += '\\n**⚠️ Important Reminders:**\\n';
            response += '• Crypto is extremely volatile\\n';
            response += '• Only invest what you can afford to lose\\n';
            response += '• Never invest based on hype or FOMO\\n';
            response += '• Consider it a small part (1-5%) of your portfolio\\n';
            response += '\\n💡 Try our Crypto Sandbox to practice trading with virtual money first!';
            
            return response;
          }
        } catch (error) {
          console.error('Error fetching crypto data:', error);
        }
      } else {
        // General crypto info
        return aiResponses['crypto'];
      }
    }
    
    // If not using Gemini API, use keyword-based responses
    if (!apiKey) {
      const lowerInput = userInput.toLowerCase();
      for (const [key, value] of Object.entries(aiResponses)) {
        if (lowerInput.includes(key)) {
          return value;
        }
      }
      return aiResponses['default'];
    }

    // Use Gemini AI if API key is set
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      
      // Use the most compatible model
      const model = genAI.getGenerativeModel({ 
        model: 'gemini-1.5-flash',
        generationConfig: {
          maxOutputTokens: 500,
        }
      });

      const context = `You are a helpful AI financial coach for MoneyMind, an educational financial literacy platform. 

Current user financial profile:
- Monthly Income: $${user.financial.monthlyIncome}
- Current Balance: $${user.financial.balance}
- Credit Score: ${user.financial.creditScore}
- Debt: $${user.financial.debt}
- Monthly Expenses: $${user.financial.expenses.reduce((sum, e) => sum + e.amount, 0)}
- Savings: $${user.financial.savings}

Provide friendly, educational, and personalized financial advice. Keep responses concise (under 200 words). Use bullet points and clear formatting. Focus on practical, actionable advice for young adults learning about money management.

User question: ${userInput}`;

      const result = await model.generateContent(context);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini API Error:', error);
      
      // Fallback to keyword-based responses on any error
      const lowerInput = userInput.toLowerCase();
      for (const [key, value] of Object.entries(aiResponses)) {
        if (lowerInput.includes(key)) {
          return value;
        }
      }
      
      // Return a helpful message explaining the fallback
      return "I'm currently using my built-in financial knowledge base to help you. I can answer questions about budgeting, credit scores, emergency funds, investments, debt management, and more! What would you like to learn about?";
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Generate AI response
    const responseText = await generateAIResponse(input);

    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: responseText,
      sender: 'ai',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, aiMessage]);
    setIsLoading(false);
  };

  const handleQuickTopic = (topic: string) => {
    setInput(topic);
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

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bot className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2">AI Financial Coach</h1>
          <p className="text-gray-600">Get personalized guidance and learn from your mistakes</p>
        </div>

        {/* Quick Topics */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-3">Quick Topics:</p>
          <div className="flex flex-wrap gap-2">
            {quickTopics.map((topic, index) => {
              const Icon = topic.icon;
              return (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickTopic(topic.label)}
                  className="gap-2"
                >
                  <Icon className="w-4 h-4" />
                  {topic.label}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Chat Messages */}
        <Card className="p-6 mb-6 min-h-[500px] max-h-[600px] overflow-y-auto">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] ${message.sender === 'user' ? 'order-2' : 'order-1'}`}>
                  <div
                    className={`p-4 rounded-lg ${
                      message.sender === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    {message.sender === 'ai' && (
                      <div className="flex items-center gap-2 mb-2">
                        <Bot className="w-4 h-4 text-purple-600" />
                        <span className="text-xs font-medium text-purple-600">AI Coach</span>
                      </div>
                    )}
                    <p className="whitespace-pre-line text-sm">{message.text}</p>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 px-2">
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </Card>

        {/* Input */}
        <div className="flex gap-2">
          <Input
            placeholder="Ask me anything about finances..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1"
          />
          <Button onClick={handleSend} className="gap-2">
            <Send className="w-4 h-4" />
            Send
          </Button>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-4 mt-8">
          <Card className="p-4">
            <Sparkles className="w-8 h-8 text-yellow-500 mb-2" />
            <h3 className="font-semibold mb-1">Simple Explanations</h3>
            <p className="text-sm text-gray-600">
              Complex financial concepts broken down into easy-to-understand language
            </p>
          </Card>

          <Card className="p-4">
            <TrendingUp className="w-8 h-8 text-green-500 mb-2" />
            <h3 className="font-semibold mb-1">Personalized Advice</h3>
            <p className="text-sm text-gray-600">
              Recommendations based on your specific financial situation
            </p>
          </Card>

          <Card className="p-4">
            <Bot className="w-8 h-8 text-purple-500 mb-2" />
            <h3 className="font-semibold mb-1">24/7 Available</h3>
            <p className="text-sm text-gray-600">
              Get financial guidance whenever you need it
            </p>
          </Card>
        </div>

        {/* API Key Input */}
        {showApiKeyInput && (
          <Card className="p-4 mt-8">
            <Key className="w-8 h-8 text-gray-500 mb-2" />
            <h3 className="font-semibold mb-1">Enter Google Gemini API Key</h3>
            <p className="text-sm text-gray-600 mb-4">
              Enter your Google Gemini API key to enable advanced AI responses.
            </p>
            <Input
              placeholder="Your API key here"
              value={tempApiKey}
              onChange={(e) => setTempApiKey(e.target.value)}
              className="w-full mb-4"
            />
            <div className="flex gap-2">
              <Button onClick={handleSaveApiKey} className="gap-2">
                <CheckCircle className="w-4 h-4" />
                Save API Key
              </Button>
              <Button onClick={() => setShowApiKeyInput(false)} className="gap-2">
                <AlertCircle className="w-4 h-4" />
                Cancel
              </Button>
            </div>
          </Card>
        )}

        {/* API Key Actions */}
        {!showApiKeyInput && (
          <Card className="p-4 mt-8">
            <Key className="w-8 h-8 text-gray-500 mb-2" />
            <h3 className="font-semibold mb-1">Google Gemini API Key</h3>
            <p className="text-sm text-gray-600 mb-4">
              {apiKey ? 'API key is set. I can use AI for more natural conversations.' : 'API key is not set. I will use built-in responses.'}
            </p>
            <div className="flex gap-2">
              {!apiKey && (
                <Button onClick={() => setShowApiKeyInput(true)} className="gap-2">
                  <Key className="w-4 h-4" />
                  Set API Key
                </Button>
              )}
              {apiKey && (
                <Button onClick={handleRemoveApiKey} className="gap-2">
                  <AlertCircle className="w-4 h-4" />
                  Remove API Key
                </Button>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}