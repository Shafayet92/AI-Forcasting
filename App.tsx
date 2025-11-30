import React, { useState } from 'react';
import InventoryDashboard from './components/InventoryDashboard';
import TrendForecaster from './components/TrendForecaster';
import { Icon } from './components/Icon';

type Tab = 'inventory' | 'trends';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('inventory');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'inventory':
        return <InventoryDashboard />;
      case 'trends':
        return <TrendForecaster />;
      default:
        return null;
    }
  };

  const TabButton: React.FC<{tabName: Tab, label: string, icon: string}> = ({ tabName, label, icon }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-50 focus:ring-indigo-500 ${
        activeTab === tabName
          ? 'bg-white border-b-2 border-indigo-500 text-indigo-600'
          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
      }`}
    >
      <Icon name={icon} className="w-5 h-5" />
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <header className="bg-white/80 backdrop-blur-sm sticky top-0 z-10 border-b border-slate-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Icon name="logo" className="w-8 h-8 text-indigo-600" />
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">AI Inventory Forecaster</h1>
            </div>
          </div>
          <nav className="-mb-px flex space-x-1">
             <TabButton tabName="inventory" label="Inventory Analysis" icon="inventory" />
             <TabButton tabName="trends" label="Trend Forecaster" icon="trends" />
          </nav>
        </div>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {renderTabContent()}
      </main>
    </div>
  );
};

export default App;