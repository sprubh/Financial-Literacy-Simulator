import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { Home, Bitcoin, TrendingUp, TrendingDown, AlertTriangle, Shield, Wallet, ArrowUpDown, RefreshCw } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface CryptoAsset {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  owned: number;
  marketCap?: number;
  volume24h?: number;
}

interface CryptoHistoryData {
  timestamp: number;
  price: number;
}

export default function CryptoModule() {
  const [virtualBalance, setVirtualBalance] = useState(10000);
  const [portfolio, setPortfolio] = useState<{ [key: string]: number }>({});
  const [selectedCrypto, setSelectedCrypto] = useState<CryptoAsset | null>(null);
  const [tradeAmount, setTradeAmount] = useState('');
  const [cryptoAssets, setCryptoAssets] = useState<CryptoAsset[]>([]);
  const [priceHistory, setPriceHistory] = useState<CryptoHistoryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Fetch real-time crypto prices using CoinGecko API
  const fetchCryptoPrices = async () => {
    try {
      setLoading(true);
      
      // Using CoinGecko public API (no API key required, CORS-friendly)
      const response = await fetch(
        'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,solana,cardano,dogecoin,ripple&order=market_cap_desc&sparkline=false&price_change_percentage=24h'
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch crypto prices');
      }
      
      const data = await response.json();
      
      const cryptoData: CryptoAsset[] = data.map((coin: any) => {
        const symbolMap: { [key: string]: string } = {
          'bitcoin': 'BTC',
          'ethereum': 'ETH',
          'solana': 'SOL',
          'cardano': 'ADA',
          'dogecoin': 'DOGE',
          'ripple': 'XRP'
        };
        
        const cryptoId = coin.id === 'ripple' ? 'xrp' : coin.symbol.toLowerCase();
        
        return {
          id: cryptoId,
          symbol: symbolMap[coin.id] || coin.symbol.toUpperCase(),
          name: coin.name,
          price: coin.current_price,
          change24h: coin.price_change_percentage_24h || 0,
          owned: portfolio[cryptoId] || 0,
          marketCap: coin.market_cap,
          volume24h: coin.total_volume,
        };
      });

      setCryptoAssets(cryptoData);
      setLastUpdate(new Date());
      
      // If a crypto is selected, update it with new data
      if (selectedCrypto) {
        const updatedCrypto = cryptoData.find(c => c.id === selectedCrypto.id);
        if (updatedCrypto) {
          setSelectedCrypto(updatedCrypto);
        }
      }
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching crypto prices:', error);
      setLoading(false);
      
      // Fallback to mock data if API fails
      setCryptoAssets([
        { id: 'btc', symbol: 'BTC', name: 'Bitcoin', price: 95000, change24h: 2.5, owned: portfolio['btc'] || 0 },
        { id: 'eth', symbol: 'ETH', name: 'Ethereum', price: 3500, change24h: -1.2, owned: portfolio['eth'] || 0 },
        { id: 'sol', symbol: 'SOL', name: 'Solana', price: 180, change24h: 5.8, owned: portfolio['sol'] || 0 },
        { id: 'ada', symbol: 'ADA', name: 'Cardano', price: 0.95, change24h: -3.4, owned: portfolio['ada'] || 0 },
        { id: 'doge', symbol: 'DOGE', name: 'Dogecoin', price: 0.35, change24h: 1.8, owned: portfolio['doge'] || 0 },
        { id: 'xrp', symbol: 'XRP', name: 'XRP', price: 2.15, change24h: -0.5, owned: portfolio['xrp'] || 0 },
      ]);
    }
  };

  // Fetch historical price data for selected crypto using CoinGecko API
  const fetchPriceHistory = async (cryptoId: string) => {
    try {
      // Map symbols to CoinGecko IDs
      const coinGeckoIds: { [key: string]: string } = {
        'btc': 'bitcoin',
        'eth': 'ethereum',
        'sol': 'solana',
        'ada': 'cardano',
        'doge': 'dogecoin',
        'xrp': 'ripple'
      };
      
      const geckoId = coinGeckoIds[cryptoId] || cryptoId;
      
      const response = await fetch(
        `https://api.coingecko.com/api/v3/coins/${geckoId}/market_chart?vs_currency=usd&days=30&interval=daily`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch price history');
      }
      
      const data = await response.json();
      
      if (data.prices && data.prices.length > 0) {
        const history: CryptoHistoryData[] = data.prices.map((item: [number, number]) => ({
          timestamp: Math.floor(item[0] / 1000), // Convert to seconds
          price: item[1],
        }));
        
        setPriceHistory(history);
      }
    } catch (error) {
      console.error('Error fetching price history:', error);
      // Fallback to generated data
      const mockHistory = Array.from({ length: 30 }, (_, i) => ({
        timestamp: Math.floor(Date.now() / 1000) - (29 - i) * 24 * 60 * 60,
        price: selectedCrypto ? selectedCrypto.price * (0.85 + Math.random() * 0.3) : 0,
      }));
      setPriceHistory(mockHistory);
    }
  };

  useEffect(() => {
    fetchCryptoPrices();
    // Refresh prices every 60 seconds
    const interval = setInterval(fetchCryptoPrices, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedCrypto) {
      fetchPriceHistory(selectedCrypto.id);
    }
  }, [selectedCrypto]);

  // Update portfolio ownership when cryptoAssets changes
  useEffect(() => {
    if (cryptoAssets.length > 0) {
      setCryptoAssets(prev => 
        prev.map(crypto => ({
          ...crypto,
          owned: portfolio[crypto.id] || 0,
        }))
      );
    }
  }, [portfolio]);

  const handleBuy = (crypto: CryptoAsset) => {
    const amount = parseFloat(tradeAmount);
    if (isNaN(amount) || amount <= 0) return;

    const cost = amount * crypto.price;
    if (cost > virtualBalance) {
      alert('Insufficient balance!');
      return;
    }

    setVirtualBalance(prev => prev - cost);
    setPortfolio(prev => ({
      ...prev,
      [crypto.id]: (prev[crypto.id] || 0) + amount,
    }));
    setTradeAmount('');
  };

  const handleSell = (crypto: CryptoAsset) => {
    const amount = parseFloat(tradeAmount);
    if (isNaN(amount) || amount <= 0) return;

    const owned = portfolio[crypto.id] || 0;
    if (amount > owned) {
      alert('You don\'t own that much!');
      return;
    }

    const revenue = amount * crypto.price;
    setVirtualBalance(prev => prev + revenue);
    setPortfolio(prev => ({
      ...prev,
      [crypto.id]: owned - amount,
    }));
    setTradeAmount('');
  };

  const totalPortfolioValue = cryptoAssets.reduce(
    (sum, crypto) => sum + (crypto.owned * crypto.price),
    0
  );

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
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
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500">
                Updated: {lastUpdate.toLocaleTimeString()}
              </span>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={fetchCryptoPrices}
                disabled={loading}
                className="gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bitcoin className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Cryptocurrency Trading Sandbox</h1>
          <p className="text-gray-600">Practice crypto trading with real-time prices and virtual money</p>
        </div>

        {/* Warning Banner */}
        <Card className="p-4 mb-6 bg-orange-50 border-orange-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-orange-900 mb-1">Educational Tool Only - Real-Time Prices</p>
              <p className="text-sm text-orange-700">
                Prices are live from CoinGecko API, but you're trading with virtual money. Real cryptocurrency is highly volatile and risky. 
                Only invest what you can afford to lose, and always research thoroughly before investing real money.
              </p>
            </div>
          </div>
        </Card>

        {/* Balance Cards */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Virtual Balance</span>
              <Wallet className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-2xl font-bold">${virtualBalance.toFixed(2)}</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Portfolio Value</span>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-2xl font-bold">${totalPortfolioValue.toFixed(2)}</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Total Value</span>
              <ArrowUpDown className="w-5 h-5 text-purple-500" />
            </div>
            <p className="text-2xl font-bold">${(virtualBalance + totalPortfolioValue).toFixed(2)}</p>
            <p className={`text-sm ${(virtualBalance + totalPortfolioValue - 10000) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {(virtualBalance + totalPortfolioValue - 10000) >= 0 ? '+' : ''}
              {((virtualBalance + totalPortfolioValue - 10000) / 10000 * 100).toFixed(2)}% from start
            </p>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Market List */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold">Live Cryptocurrencies</h3>
                {loading && (
                  <Badge variant="secondary" className="gap-1">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    Loading...
                  </Badge>
                )}
              </div>
              <div className="space-y-3">
                {cryptoAssets.map((crypto) => (
                  <div
                    key={crypto.id}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedCrypto?.id === crypto.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedCrypto(crypto)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-yellow-400 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold text-sm">{crypto.symbol[0]}</span>
                        </div>
                        <div>
                          <p className="font-semibold">{crypto.name}</p>
                          <p className="text-sm text-gray-500">{crypto.symbol}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">${crypto.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        <Badge
                          variant={crypto.change24h >= 0 ? 'default' : 'destructive'}
                          className="text-xs"
                        >
                          {crypto.change24h >= 0 ? '+' : ''}{crypto.change24h.toFixed(2)}%
                        </Badge>
                      </div>
                    </div>
                    {crypto.owned > 0 && (
                      <div className="mt-2 pt-2 border-t">
                        <p className="text-sm text-gray-600">
                          Owned: <span className="font-semibold">{crypto.owned.toFixed(4)} {crypto.symbol}</span>
                          {' '}(${(crypto.owned * crypto.price).toFixed(2)})
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>

            {/* Price Chart */}
            {selectedCrypto && priceHistory.length > 0 && (
              <Card className="p-6">
                <h3 className="font-bold mb-4">{selectedCrypto.name} Price History (30 Days)</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={priceHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="timestamp" 
                      tickFormatter={formatDate}
                      domain={['dataMin', 'dataMax']}
                    />
                    <YAxis 
                      domain={['auto', 'auto']}
                      tickFormatter={(value) => `$${value.toLocaleString()}`}
                    />
                    <Tooltip 
                      labelFormatter={formatDate}
                      formatter={(value: number) => [`$${value.toFixed(2)}`, 'Price']}
                    />
                    <Line
                      type="monotone"
                      dataKey="price"
                      stroke={selectedCrypto.change24h >= 0 ? '#10b981' : '#ef4444'}
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            )}
          </div>

          {/* Trading Panel */}
          <div className="space-y-6">
            {selectedCrypto ? (
              <Card className="p-6">
                <h3 className="font-bold mb-4">Trade {selectedCrypto.symbol}</h3>
                
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">Amount ({selectedCrypto.symbol})</p>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={tradeAmount}
                    onChange={(e) => setTradeAmount(e.target.value)}
                  />
                  {tradeAmount && !isNaN(parseFloat(tradeAmount)) && (
                    <p className="text-sm text-gray-500 mt-1">
                      ≈ ${(parseFloat(tradeAmount) * selectedCrypto.price).toFixed(2)}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    onClick={() => handleBuy(selectedCrypto)}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    Buy
                  </Button>
                  <Button
                    onClick={() => handleSell(selectedCrypto)}
                    variant="outline"
                    className="w-full border-red-300 text-red-600 hover:bg-red-50"
                  >
                    Sell
                  </Button>
                </div>

                <div className="mt-4 pt-4 border-t">
                  <p className="text-xs text-gray-500 mb-2">Quick amounts:</p>
                  <div className="grid grid-cols-4 gap-2">
                    {[0.01, 0.1, 0.5, 1].map((amount) => (
                      <Button
                        key={amount}
                        size="sm"
                        variant="outline"
                        onClick={() => setTradeAmount(amount.toString())}
                        className="text-xs"
                      >
                        {amount}
                      </Button>
                    ))}
                  </div>
                </div>
              </Card>
            ) : (
              <Card className="p-6">
                <p className="text-center text-gray-500">
                  Select a cryptocurrency to start trading
                </p>
              </Card>
            )}

            {/* Education Card */}
            <Card className="p-6">
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" />
                Crypto Safety Tips
              </h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex gap-2">
                  <span className="text-blue-600">•</span>
                  <span>Never invest more than you can afford to lose</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600">•</span>
                  <span>Research thoroughly before investing</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600">•</span>
                  <span>Use reputable exchanges with 2FA enabled</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600">•</span>
                  <span>Be wary of "guaranteed returns" - they're scams</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600">•</span>
                  <span>Never share your private keys with anyone</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600">•</span>
                  <span>Diversify - don't put everything in one coin</span>
                </li>
              </ul>
            </Card>

            {/* Learn More */}
            <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50">
              <h3 className="font-bold mb-2">Want to learn more?</h3>
              <p className="text-sm text-gray-600 mb-3">
                Ask our AI Coach about cryptocurrency, blockchain, and safe investing practices.
              </p>
              <Link to="/ai-coach">
                <Button variant="outline" size="sm" className="w-full">
                  Talk to AI Coach
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}