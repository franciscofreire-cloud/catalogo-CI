
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Candy, Monitor, ArrowRight, Lock, Settings, X } from 'lucide-react';

export const StoreSelector: React.FC = () => {
  const { data, setActiveStore } = useApp();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="h-screen w-full flex flex-col items-center justify-center p-6 bg-white overflow-hidden select-none relative">
      
      {/* Top Right Admin Access */}
      <div className="absolute top-6 right-6 z-50">
        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={`p-3 rounded-full transition-all duration-300 ${isMenuOpen ? 'bg-indigo-50 text-indigo-600 rotate-90' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`}
        >
          {isMenuOpen ? <X size={20} strokeWidth={2.5} /> : <Settings size={20} strokeWidth={2.5} />}
        </button>

        {/* Floating Menu */}
        {isMenuOpen && (
          <div className="absolute right-0 mt-3 w-48 bg-white rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right">
            <button 
              onClick={() => {
                window.location.hash = 'admin';
                setIsMenuOpen(false);
              }}
              className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-indigo-50 transition-colors group"
            >
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-white transition-colors">
                <Lock size={16} strokeWidth={2.5} />
              </div>
              <span className="text-xs font-black text-gray-600 uppercase tracking-widest">Área ADM</span>
            </button>
          </div>
        )}
      </div>

      {/* Header Section */}
      <header className="text-center mb-12 sm:mb-16">
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-[#0F172A] mb-2 tracking-tight">Bem Vindo(a)</h1>
        <p className="text-[#64748B] text-sm sm:text-base font-medium">Qual catálogo você deseja explorar?</p>
      </header>

      {/* Stores Grid */}
      <div className="grid grid-cols-2 gap-4 sm:gap-6 w-full max-w-lg mb-12">
        {data.stores.map((store) => (
          <button
            key={store.id}
            onClick={() => setActiveStore(store)}
            className="group relative bg-white rounded-[40px] sm:rounded-[48px] overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.06)] transition-all active:scale-95 focus:outline-none flex flex-col h-full border border-gray-50/50"
          >
            {/* Store Image Wrapper */}
            <div className="h-32 sm:h-36 relative overflow-hidden bg-gray-100">
              <img 
                src={store.logo} 
                alt={store.name} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
              />
              <div className="absolute inset-0 bg-black/5 group-hover:bg-black/10 transition-colors" />
            </div>

            {/* Floating Icon - Centered on the seam */}
            <div className="absolute top-32 sm:top-36 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
              <div className={`p-3.5 sm:p-4 rounded-[20px] sm:rounded-[22px] shadow-xl border-[5px] sm:border-[6px] border-white transition-all group-hover:scale-110 ${
                store.type === 'sweets' 
                  ? 'bg-[#E94E91] text-white' 
                  : 'bg-[#F59E0B] text-white'
              }`}>
                {store.type === 'sweets' ? (
                  <Candy size={20} className="sm:w-6 sm:h-6" strokeWidth={2.5} />
                ) : (
                  <Monitor size={20} className="sm:w-6 sm:h-6" strokeWidth={2.5} />
                )}
              </div>
            </div>

            {/* Store Info Section */}
            <div className="pt-10 sm:pt-12 pb-6 sm:pb-8 px-4 text-center bg-white flex-1 flex flex-col justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F172A] mb-1.5 leading-tight">{store.name}</h2>
                <p className="text-[#94A3B8] text-[9px] sm:text-[10px] font-extrabold uppercase tracking-[0.15em] flex items-center justify-center gap-1.5 transition-colors group-hover:text-gray-600">
                  Ver produtos <ArrowRight size={10} strokeWidth={3} className="group-hover:translate-x-0.5 transition-transform" />
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>

    </div>
  );
};
