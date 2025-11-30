import React from 'react';
import { TrendDataPoint } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface TrendChartProps {
  historicalData: TrendDataPoint[];
  forecastData: TrendDataPoint[];
}

const TrendChart: React.FC<TrendChartProps> = ({ historicalData, forecastData }) => {
    // Create a map to combine data points by year for Recharts
    const dataMap = new Map<number, { year: number; historical?: number; forecast?: number }>();

    // Robustly handle potentially null or undefined arrays
    (historicalData || []).forEach(d => {
        dataMap.set(d.year, { ...dataMap.get(d.year), year: d.year, historical: d.demandIndex });
    });

    (forecastData || []).forEach(d => {
        dataMap.set(d.year, { ...dataMap.get(d.year), year: d.year, forecast: d.demandIndex });
    });

    // Sort by year to ensure the line chart draws correctly
    const chartData = Array.from(dataMap.values()).sort((a, b) => a.year - b.year);

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            top: 10,
            right: 30,
            left: 10,
            bottom: 10,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis 
            dataKey="year" 
            type="number"
            stroke="#94a3b8" 
            domain={['dataMin', 'dataMax']}
            tickCount={chartData.length > 0 ? Math.min(chartData.length, 10) : 5}
            tickFormatter={(tick) => String(tick).replace(/,/g, '')}
            allowDecimals={false}
            tick={{ fontSize: 12 }}
            tickMargin={10}
            padding={{ left: 20, right: 20 }}
          />
          <YAxis 
            stroke="#94a3b8" 
            label={{ value: 'Demand Index (0-100)', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }} 
            tick={{ fontSize: 12 }}
          />
          <Tooltip 
            contentStyle={{ 
                backgroundColor: '#ffffff', 
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                color: '#1e293b',
                fontSize: '13px'
            }}
            cursor={{ stroke: '#cbd5e1', strokeWidth: 1 }}
            labelStyle={{ color: '#64748b', fontWeight: '600', marginBottom: '0.25rem' }}
            formatter={(value: number, name: string) => [value, name === 'historical' ? 'Historical Demand' : 'Forecasted Demand']}
            labelFormatter={(label) => `Year: ${String(label).replace(/,/g, '')}`}
          />
          <Legend 
            wrapperStyle={{ paddingTop: '15px' }} 
            formatter={(value) => <span className="text-slate-600 font-medium text-sm ml-1 capitalize">{value === 'historical' ? 'Historical Data' : 'AI Forecast'}</span>}
          />
          <Line 
            type="monotone" 
            dataKey="historical" 
            name="historical" 
            stroke="#6366f1" 
            strokeWidth={3} 
            dot={{ r: 4, strokeWidth: 2, fill: '#fff', stroke: '#6366f1' }}
            activeDot={{ r: 6, strokeWidth: 0, fill: '#6366f1' }} 
            connectNulls
          />
          <Line 
            type="monotone" 
            dataKey="forecast" 
            name="forecast" 
            stroke="#10b981" 
            strokeWidth={3} 
            strokeDasharray="4 4"
            dot={{ r: 4, strokeWidth: 2, fill: '#fff', stroke: '#10b981' }}
            activeDot={{ r: 6, strokeWidth: 0, fill: '#10b981' }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TrendChart;