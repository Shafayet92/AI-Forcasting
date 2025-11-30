
export interface GroundingSource {
  uri: string;
  title: string;
  type: 'web' | 'maps';
}

export interface InventoryItem {
  itemName: string;
  quantity: number;
  provider: string;
  estimatedArrival: string;
  potentialDelay: string;
  marketPrice: string;
  totalValue: string;
  stockStatus: 'Critical Low' | 'Low' | 'Optimal' | 'High' | 'Overstock';
  aiInsight: string;
}

export interface AnalysisResult {
  summary: string;
  totalInventoryValue: string;
  items: InventoryItem[];
  sources: GroundingSource[];
}

export interface ForecastDataPoint {
  month: string;
  forecastedDemand: number;
  trend: string;
}

export interface TrendDataPoint {
  year: number;
  demandIndex: number;
}

export interface SWOTAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface DetailedTrendAnalysis {
  swot: SWOTAnalysis;
  keyDrivers: string[];
  competitiveLandscape: string;
}

export interface TrendAnalysisResult {
  summary: string;
  historicalData: TrendDataPoint[];
  forecastData: TrendDataPoint[];
  detailedAnalysis: DetailedTrendAnalysis;
  sources: GroundingSource[];
}
