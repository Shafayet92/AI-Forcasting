import React, { useState } from 'react';
import { TrendAnalysisResult } from '../types';
import { generateTrendForecast } from '../services/geminiService';
import Spinner from './Spinner';
import { Icon } from './Icon';
import TrendChart from './TrendChart';

const TrendForecaster: React.FC = () => {
    const currentYear = new Date().getFullYear();
    const [productName, setProductName] = useState<string>('Electric Scooters');
    const [location, setLocation] = useState<string>('');
    const [context, setContext] = useState<string>('');
    const [startYear, setStartYear] = useState<string>(String(currentYear - 5));
    const [endYear, setEndYear] = useState<string>(String(currentYear + 5));

    const [analysisResult, setAnalysisResult] = useState<TrendAnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleForecast = async () => {
        const start = parseInt(startYear, 10);
        const end = parseInt(endYear, 10);

        if (!productName || !startYear || !endYear) {
            setError('Please fill in the Product Name and Year range.');
            return;
        }
        if (isNaN(start) || isNaN(end) || start >= end) {
            setError('Invalid year range. Start year must be strictly before end year.');
            return;
        }

        setIsLoading(true);
        setError(null);
        setAnalysisResult(null);

        try {
            const result = await generateTrendForecast(productName, start, end, location, context);
            setAnalysisResult(result);
        } catch (e) {
            console.error(e);
            setError(e instanceof Error ? e.message : 'An unknown error occurred during trend analysis.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            {/* Input Section */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white flex items-center gap-3">
                    <div className="p-2 bg-indigo-100 rounded-lg">
                        <Icon name="trends" className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">Market Trend Forecaster</h2>
                        <p className="text-sm text-slate-500">AI-powered strategic analysis using real-time search data</p>
                    </div>
                </div>

                <div className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Main Product Input */}
                        <div className="lg:col-span-4 space-y-2">
                            <label htmlFor="product-name" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Product / Industry</label>
                            <input
                                id="product-name"
                                type="text"
                                value={productName}
                                onChange={(e) => setProductName(e.target.value)}
                                placeholder="e.g., Wireless Earbuds"
                                className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition shadow-sm"
                            />
                        </div>
                        
                        {/* Location Input */}
                         <div className="lg:col-span-3 space-y-2">
                            <label htmlFor="location" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Region (Optional)</label>
                            <input
                                id="location"
                                type="text"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="e.g., North America"
                                className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition shadow-sm"
                            />
                        </div>

                        {/* Date Range */}
                         <div className="lg:col-span-5 space-y-2">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Analysis Period</label>
                            <div className="flex items-center gap-3">
                                <input
                                    type="number"
                                    value={startYear}
                                    onChange={(e) => setStartYear(e.target.value)}
                                    placeholder="Start"
                                    className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition shadow-sm"
                                />
                                <span className="text-slate-400 font-medium">to</span>
                                <input
                                    type="number"
                                    value={endYear}
                                    onChange={(e) => setEndYear(e.target.value)}
                                    placeholder="End"
                                    className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition shadow-sm"
                                />
                            </div>
                        </div>
                        
                        {/* Scenario/Context Input - Full Width */}
                        <div className="lg:col-span-9 space-y-2">
                            <label htmlFor="context" className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Strategic Context / Scenario (Optional)</label>
                            <input
                                id="context"
                                type="text"
                                value={context}
                                onChange={(e) => setContext(e.target.value)}
                                placeholder="e.g., Impact of new environmental regulations, Economic recession scenario"
                                className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition shadow-sm"
                            />
                        </div>

                        {/* Action Button */}
                        <div className="lg:col-span-3 flex items-end">
                            <button
                                onClick={handleForecast}
                                disabled={isLoading}
                                className="w-full font-bold text-sm px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 hover:shadow-md disabled:bg-indigo-300 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-2 h-[46px]"
                            >
                                {isLoading ? <><Spinner size="sm" /> Analyzing...</> : <><Icon name="analyze" className="w-5 h-5"/> Run Forecast</>}
                            </button>
                        </div>
                    </div>
                    
                    {error && (
                        <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-lg flex items-start gap-3 animate-fade-in">
                            <Icon name="alert" className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700 font-medium">{error}</p>
                        </div>
                    )}
                </div>
            </div>

            {isLoading &&
                <div className="flex flex-col items-center justify-center py-20 bg-white/50 backdrop-blur-sm rounded-xl border border-slate-200 border-dashed animate-pulse">
                    <div className="relative mb-6">
                         <div className="absolute inset-0 bg-indigo-100 rounded-full animate-ping opacity-75"></div>
                         <div className="relative bg-white p-4 rounded-full shadow-sm border border-indigo-100 text-indigo-600">
                             <Spinner size="lg" />
                         </div>
                    </div>
                    <h3 className="text-slate-900 font-semibold text-lg">Synthesizing Market Intelligence</h3>
                    <p className="text-slate-500 text-sm mt-2 max-w-md text-center">
                        AI is scanning historical data, reading recent market reports, and simulating future trends for <span className="font-medium text-slate-800">{productName}</span>...
                    </p>
                </div>
            }

            {analysisResult && (
                 <div className="space-y-6 animate-fade-in">
                    {/* Top Section: Summary & Chart */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-1 p-6 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
                            <div className="mb-4 flex items-center gap-2 pb-4 border-b border-slate-100">
                                <div className="p-1.5 bg-amber-100 rounded-md">
                                     <Icon name="summary" className="w-4 h-4 text-amber-700" /> 
                                </div>
                                <h3 className="text-base font-bold text-slate-900">Executive Summary</h3>
                            </div>
                            <div className="flex-grow">
                                <p className="text-slate-700 text-sm leading-relaxed">{analysisResult.summary}</p>
                            </div>
                        </div>
                        
                        <div className="lg:col-span-2 p-6 bg-white rounded-xl border border-slate-200 shadow-sm">
                            <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
                                <div className="flex items-center gap-2">
                                    <div className="p-1.5 bg-indigo-100 rounded-md">
                                         <Icon name="chart" className="w-4 h-4 text-indigo-700" /> 
                                    </div>
                                    <h3 className="text-base font-bold text-slate-900">Demand Trajectory ({startYear}-{endYear})</h3>
                                </div>
                                <div className="flex items-center gap-4 text-xs font-medium">
                                    <span className="flex items-center gap-1.5 text-slate-600">
                                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span> Historical
                                    </span>
                                    <span className="flex items-center gap-1.5 text-slate-600">
                                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Forecast
                                    </span>
                                </div>
                            </div>
                            <TrendChart historicalData={analysisResult.historicalData} forecastData={analysisResult.forecastData} />
                        </div>
                    </div>
                    
                    {/* Strategic Deep Dive */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                <Icon name="swot" className="w-5 h-5 text-indigo-600" /> 
                                Strategic Deep Dive
                            </h3>
                        </div>
                        
                        <div className="p-6 lg:p-8 space-y-10">
                            {/* Key Drivers Section - Enhanced Visuals */}
                            <div>
                                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Icon name="drivers" className="w-4 h-4" /> Key Market Drivers
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {analysisResult.detailedAnalysis.keyDrivers.map((driver, idx) => (
                                        <div key={idx} className="bg-gradient-to-br from-slate-50 to-white p-4 rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 relative overflow-hidden group">
                                            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                                                <Icon name="drivers" className="w-12 h-12 text-indigo-600" />
                                            </div>
                                            <div className="flex items-center gap-3 mb-2">
                                                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 text-xs font-bold shadow-sm">
                                                    {idx + 1}
                                                </span>
                                                <h5 className="text-sm font-bold text-slate-800">Driver {idx + 1}</h5>
                                            </div>
                                            <p className="text-sm text-slate-600 leading-relaxed relative z-10">{driver}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* SWOT Matrix */}
                                <div className="lg:col-span-2">
                                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">SWOT Analysis</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {/* Strengths */}
                                        <div className="bg-emerald-50/50 border border-emerald-100 rounded-lg p-5 hover:shadow-sm transition-shadow">
                                            <div className="flex items-center gap-2 mb-3 border-b border-emerald-100 pb-2">
                                                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 text-xs font-bold">S</span>
                                                <h5 className="font-bold text-emerald-800 text-sm">Strengths</h5>
                                            </div>
                                            <ul className="space-y-2">
                                                {analysisResult.detailedAnalysis.swot.strengths.map((item, idx) => (
                                                    <li key={idx} className="text-sm text-slate-700 flex items-start gap-2.5">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0"></span>
                                                        <span className="leading-snug">{item}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {/* Weaknesses */}
                                        <div className="bg-red-50/50 border border-red-100 rounded-lg p-5 hover:shadow-sm transition-shadow">
                                            <div className="flex items-center gap-2 mb-3 border-b border-red-100 pb-2">
                                                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-600 text-xs font-bold">W</span>
                                                <h5 className="font-bold text-red-800 text-sm">Weaknesses</h5>
                                            </div>
                                            <ul className="space-y-2">
                                                {analysisResult.detailedAnalysis.swot.weaknesses.map((item, idx) => (
                                                    <li key={idx} className="text-sm text-slate-700 flex items-start gap-2.5">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 flex-shrink-0"></span>
                                                        <span className="leading-snug">{item}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {/* Opportunities */}
                                        <div className="bg-sky-50/50 border border-sky-100 rounded-lg p-5 hover:shadow-sm transition-shadow">
                                            <div className="flex items-center gap-2 mb-3 border-b border-sky-100 pb-2">
                                                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-sky-100 text-sky-600 text-xs font-bold">O</span>
                                                <h5 className="font-bold text-sky-800 text-sm">Opportunities</h5>
                                            </div>
                                            <ul className="space-y-2">
                                                {analysisResult.detailedAnalysis.swot.opportunities.map((item, idx) => (
                                                    <li key={idx} className="text-sm text-slate-700 flex items-start gap-2.5">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1.5 flex-shrink-0"></span>
                                                        <span className="leading-snug">{item}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        {/* Threats */}
                                        <div className="bg-amber-50/50 border border-amber-100 rounded-lg p-5 hover:shadow-sm transition-shadow">
                                            <div className="flex items-center gap-2 mb-3 border-b border-amber-100 pb-2">
                                                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-600 text-xs font-bold">T</span>
                                                <h5 className="font-bold text-amber-800 text-sm">Threats</h5>
                                            </div>
                                            <ul className="space-y-2">
                                                {analysisResult.detailedAnalysis.swot.threats.map((item, idx) => (
                                                    <li key={idx} className="text-sm text-slate-700 flex items-start gap-2.5">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0"></span>
                                                        <span className="leading-snug">{item}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                {/* Competitive Landscape */}
                                <div className="lg:col-span-1 flex flex-col">
                                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                        <Icon name="competition" className="w-4 h-4" /> Competitive Landscape
                                    </h4>
                                    <div className="bg-slate-50 rounded-lg p-6 border border-slate-200 flex-grow">
                                        <p className="text-sm text-slate-700 leading-loose whitespace-pre-wrap">
                                            {analysisResult.detailedAnalysis.competitiveLandscape}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* Sources Footer */}
                        {analysisResult.sources && analysisResult.sources.length > 0 && (
                            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200">
                                <div className="flex items-start sm:items-center gap-3 flex-col sm:flex-row">
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                                        Verified Sources:
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                        {analysisResult.sources.map((source, index) => (
                                            <a 
                                                key={index} 
                                                href={source.uri} 
                                                target="_blank" 
                                                rel="noopener noreferrer" 
                                                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-medium text-slate-600 hover:text-indigo-600 hover:border-indigo-300 transition-colors"
                                            >
                                                <Icon name="google" className="w-3 h-3" />
                                                <span className="truncate max-w-[150px]">{source.title || new URL(source.uri).hostname}</span>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                 </div>
            )}
        </div>
    );
};

export default TrendForecaster;