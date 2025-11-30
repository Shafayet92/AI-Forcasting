
import React from 'react';
import { AnalysisResult, InventoryItem } from '../types';
import { Icon } from './Icon';

interface AnalysisDisplayProps {
  result: AnalysisResult;
}

const getStatusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'critical low':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'low':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'optimal':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'overstock':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-200';
  }
};

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ result }) => {
  const criticalCount = result.items.filter(i => i.stockStatus?.toLowerCase().includes('low')).length;
  const optimalCount = result.items.filter(i => i.stockStatus?.toLowerCase() === 'optimal').length;
  const totalItems = result.items.length;

  return (
    <div className="space-y-8">
      {/* Executive Summary & Financials */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Summary Card */}
        <div className="lg:col-span-2 p-6 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
           <h3 className="text-xl font-bold mb-4 text-slate-900 flex items-center gap-3">
              <Icon name="summary" className="w-6 h-6 text-indigo-600" /> 
              Executive Summary
           </h3>
           <p className="text-slate-700 whitespace-pre-wrap leading-relaxed flex-grow">{result.summary}</p>
        </div>

        {/* Stats Column */}
        <div className="space-y-6">
             {/* Valuation Card */}
             <div className="p-6 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl shadow-lg text-white">
                <div className="flex items-center justify-between mb-2">
                    <h4 className="text-indigo-100 text-sm font-semibold uppercase tracking-wider">Total Valuation</h4>
                    <Icon name="dollar" className="w-5 h-5 text-indigo-200" />
                </div>
                <p className="text-3xl font-bold tracking-tight">{result.totalInventoryValue || 'N/A'}</p>
                <p className="text-indigo-200 text-xs mt-2">Real-time market estimation</p>
             </div>

             {/* Inventory Health */}
             <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm">
                <h4 className="text-slate-900 text-sm font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Icon name="chart" className="w-4 h-4 text-slate-500" /> Stock Health
                </h4>
                <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 bg-red-50 rounded-lg border border-red-100">
                        <p className="text-xl font-bold text-red-600">{criticalCount}</p>
                        <p className="text-[10px] uppercase font-bold text-red-400">Critical</p>
                    </div>
                    <div className="p-2 bg-emerald-50 rounded-lg border border-emerald-100">
                        <p className="text-xl font-bold text-emerald-600">{optimalCount}</p>
                        <p className="text-[10px] uppercase font-bold text-emerald-400">Optimal</p>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                        <p className="text-xl font-bold text-slate-600">{totalItems}</p>
                        <p className="text-[10px] uppercase font-bold text-slate-400">Total</p>
                    </div>
                </div>
             </div>
        </div>
      </div>

      {/* Detailed Inventory Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
             <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Icon name="inventory" className="w-5 h-5 text-indigo-600" /> 
                Inventory Intelligence
             </h3>
             <span className="text-xs font-medium text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-sm">
                Synced with Market Data
             </span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Item Details</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status & Quantity</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Financials</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Logistics</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider w-1/3">AI Market Insight</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {result.items.map((item, index) => (
                <tr key={index} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-900">{item.itemName}</p>
                    <p className="text-xs text-slate-500">{item.provider}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(item.stockStatus)} mb-1`}>
                        {item.stockStatus || 'Unknown'}
                    </span>
                    <p className="text-sm text-slate-600 font-medium">{item.quantity} units</p>
                  </td>
                   <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-900">{item.totalValue}</p>
                    <p className="text-xs text-slate-500">@ {item.marketPrice}/unit</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-700">{item.estimatedArrival}</p>
                    {item.potentialDelay && item.potentialDelay !== "None" && (
                        <div className="flex items-start gap-1 mt-1 text-red-600">
                            <Icon name="alert" className="w-3 h-3 flex-shrink-0 mt-0.5" />
                            <span className="text-xs font-medium leading-tight">{item.potentialDelay}</span>
                        </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-start gap-2 bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                        <Icon name="trendingUp" className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-indigo-900 leading-relaxed">{item.aiInsight || "No specific market data found."}</p>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

       {/* Sources Footer */}
       {result.sources && result.sources.length > 0 && (
         <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 flex flex-wrap gap-4 items-center">
            <span className="text-xs font-bold text-slate-500 uppercase">Verified Sources:</span>
            <div className="flex flex-wrap gap-2">
                {result.sources.map((source, index) => (
                    <a key={index} href={source.uri} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 rounded-md hover:border-indigo-400 hover:text-indigo-600 transition-all text-xs text-slate-600">
                        <Icon name={source.type === 'web' ? 'google' : 'googleMaps'} className="w-3 h-3" />
                        <span className="truncate max-w-[150px]">{source.title || source.uri}</span>
                    </a>
                ))}
            </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisDisplay;
