// Financial Data Service - Fetches real-time stock and crypto data
// Uses CoinGecko for crypto and Yahoo Finance for stocks

export interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  marketCap?: number;
  volume?: number;
  high?: number;
  low?: number;
  open?: number;
}

export interface CryptoData {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  marketCap?: number;
  volume24h?: number;
}

export interface IndexData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

class FinancialDataService {
  // Fetch stock data from Yahoo Finance
  async getStockQuote(symbol: string): Promise<StockData | null> {
    try {
      // Using Yahoo Finance API v8 (public endpoint)
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1d`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch stock data for ${symbol}`);
      }
      
      const data = await response.json();
      const result = data.chart.result[0];
      const meta = result.meta;
      const quote = result.indicators.quote[0];
      
      const currentPrice = meta.regularMarketPrice || quote.close[quote.close.length - 1];
      const previousClose = meta.previousClose || meta.chartPreviousClose;
      const change = currentPrice - previousClose;
      const changePercent = (change / previousClose) * 100;
      
      return {
        symbol: meta.symbol,
        name: meta.longName || meta.shortName || symbol,
        price: currentPrice,
        change: change,
        changePercent: changePercent,
        marketCap: meta.marketCap,
        volume: meta.regularMarketVolume,
        high: quote.high[quote.high.length - 1],
        low: quote.low[quote.low.length - 1],
        open: quote.open[0],
      };
    } catch (error) {
      console.error(`Error fetching stock data for ${symbol}:`, error);
      return null;
    }
  }

  // Fetch multiple stocks
  async getMultipleStocks(symbols: string[]): Promise<StockData[]> {
    const promises = symbols.map(symbol => this.getStockQuote(symbol));
    const results = await Promise.all(promises);
    return results.filter((stock): stock is StockData => stock !== null);
  }

  // Fetch major indices (S&P 500, Dow Jones, NASDAQ)
  async getMarketIndices(): Promise<IndexData[]> {
    try {
      const indices = [
        { symbol: '^GSPC', name: 'S&P 500' },
        { symbol: '^DJI', name: 'Dow Jones' },
        { symbol: '^IXIC', name: 'NASDAQ' },
      ];

      const results = await Promise.all(
        indices.map(async (index) => {
          const data = await this.getStockQuote(index.symbol);
          if (data) {
            return {
              symbol: index.symbol,
              name: index.name,
              price: data.price,
              change: data.change,
              changePercent: data.changePercent,
            };
          }
          return null;
        })
      );

      return results.filter((index): index is IndexData => index !== null);
    } catch (error) {
      console.error('Error fetching market indices:', error);
      return [];
    }
  }

  // Fetch cryptocurrency data from CoinGecko
  async getCryptoQuote(cryptoId: string): Promise<CryptoData | null> {
    try {
      const response = await fetch(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${cryptoId}&order=market_cap_desc&sparkline=false&price_change_percentage=24h`
      );
      
      if (!response.ok) {
        throw new Error(`Failed to fetch crypto data for ${cryptoId}`);
      }
      
      const data = await response.json();
      if (data.length === 0) return null;
      
      const coin = data[0];
      
      return {
        id: coin.id,
        symbol: coin.symbol.toUpperCase(),
        name: coin.name,
        price: coin.current_price,
        change24h: coin.price_change_percentage_24h || 0,
        marketCap: coin.market_cap,
        volume24h: coin.total_volume,
      };
    } catch (error) {
      console.error(`Error fetching crypto data for ${cryptoId}:`, error);
      return null;
    }
  }

  // Fetch multiple cryptocurrencies
  async getMultipleCryptos(cryptoIds: string[]): Promise<CryptoData[]> {
    try {
      const idsString = cryptoIds.join(',');
      const response = await fetch(
        `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${idsString}&order=market_cap_desc&sparkline=false&price_change_percentage=24h`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch crypto data');
      }
      
      const data = await response.json();
      
      return data.map((coin: any) => ({
        id: coin.id,
        symbol: coin.symbol.toUpperCase(),
        name: coin.name,
        price: coin.current_price,
        change24h: coin.price_change_percentage_24h || 0,
        marketCap: coin.market_cap,
        volume24h: coin.total_volume,
      }));
    } catch (error) {
      console.error('Error fetching multiple cryptos:', error);
      return [];
    }
  }

  // Search for stocks or crypto
  async searchSymbol(query: string): Promise<{ stocks: StockData[], cryptos: CryptoData[] }> {
    const result = { stocks: [] as StockData[], cryptos: [] as CryptoData[] };
    
    // Try as stock symbol
    const stockData = await this.getStockQuote(query.toUpperCase());
    if (stockData) {
      result.stocks.push(stockData);
    }
    
    // Try as crypto
    const cryptoData = await this.getCryptoQuote(query.toLowerCase());
    if (cryptoData) {
      result.cryptos.push(cryptoData);
    }
    
    return result;
  }

  // Format currency
  formatCurrency(value: number, decimals: number = 2): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  }

  // Format large numbers (for market cap, volume)
  formatLargeNumber(value: number): string {
    if (value >= 1e12) {
      return `$${(value / 1e12).toFixed(2)}T`;
    } else if (value >= 1e9) {
      return `$${(value / 1e9).toFixed(2)}B`;
    } else if (value >= 1e6) {
      return `$${(value / 1e6).toFixed(2)}M`;
    } else if (value >= 1e3) {
      return `$${(value / 1e3).toFixed(2)}K`;
    }
    return `$${value.toFixed(2)}`;
  }

  // Format percentage
  formatPercent(value: number): string {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  }
}

export const financialDataService = new FinancialDataService();
