
import React, { useState, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Product } from '../types';
import {
  Search, ChevronLeft, ShoppingCart, Plus, Minus, X,
  Maximize2, ArrowLeft, Info
} from 'lucide-react';

export const Catalog: React.FC = () => {
  const { data, activeStore, setActiveStore, cart, addToCart, updateCartQuantity } = useApp();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  if (!activeStore) return null;

  const categories = useMemo(() =>
    data.categories.filter(c => c.store_id === activeStore.id),
    [data.categories, activeStore]
  );

  const filteredProducts = useMemo(() => {
    return data.products.filter(p => {
      const matchStore = p.store_id === activeStore.id;
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchCat = selectedCategory ? p.category_id === selectedCategory : true;
      return matchStore && matchSearch && matchCat && p.is_available;
    });
  }, [data.products, activeStore, search, selectedCategory]);

  const currentStoreCart = useMemo(() =>
    cart.filter(item => item.product.store_id === activeStore.id),
    [cart, activeStore.id]
  );

  const cartTotal = currentStoreCart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  const handleWhatsAppCheckout = () => {
    if (currentStoreCart.length === 0) return;
    const cleanNumber = activeStore.whatsapp.replace(/\D/g, '');
    const message = `*NOVO PEDIDO: ${activeStore.name.toUpperCase()}*\n\n` +
      `${activeStore.default_message}\n\n` +
      currentStoreCart.map(item => `• ${item.quantity}x ${item.product.name} - R$ ${(item.product.price * item.quantity).toFixed(2)}`).join('\n') +
      `\n\n*Total: R$ ${cartTotal.toFixed(2)}*`;
    const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const primaryColorClass = activeStore.type === 'sweets' ? 'bg-[#E94E91]' : 'bg-[#F59E0B]';
  const textPrimaryClass = activeStore.type === 'sweets' ? 'text-[#E94E91]' : 'text-[#F59E0B]';

  const handleScroll = () => {
    if (scrollRef.current) {
      const width = scrollRef.current.offsetWidth;
      const index = Math.round(scrollRef.current.scrollLeft / width);
      setActiveImageIndex(index);
    }
  };

  const productImages = viewingProduct ? (viewingProduct.images && viewingProduct.images.length > 0 ? viewingProduct.images : [viewingProduct.image]) : [];

  return (
    <div className="min-h-screen bg-white pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => setActiveStore(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-[#64748B]">
            <ChevronLeft size={24} strokeWidth={2.5} />
          </button>
          <div className="flex items-center gap-3">
            <img src={activeStore.logo} alt="" className="w-9 h-9 rounded-full object-cover shadow-sm border border-gray-100" />
            <h1 className="font-serif font-bold text-lg text-[#0F172A]">{activeStore.name}</h1>
          </div>
          <button onClick={() => setIsCartOpen(true)} className="relative p-2 hover:bg-gray-100 rounded-full transition-colors text-[#64748B]">
            <ShoppingCart size={22} />
            {currentStoreCart.length > 0 && (
              <span className={`absolute top-0 right-0 w-5 h-5 ${primaryColorClass} text-white text-[10px] font-black flex items-center justify-center rounded-full border-2 border-white`}>
                {currentStoreCart.length}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-6">
        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]" size={18} />
          <input
            type="text"
            placeholder="O que você está procurando?"
            className="w-full bg-[#F8FAFC] border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-opacity-20 transition-shadow text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`whitespace-nowrap px-6 py-2 rounded-full text-xs font-bold transition-all ${!selectedCategory ? `${primaryColorClass} text-white shadow-lg` : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]'}`}
          >
            Todos
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`whitespace-nowrap px-6 py-2 rounded-full text-xs font-bold transition-all ${selectedCategory === cat.id ? `${primaryColorClass} text-white shadow-lg` : 'bg-[#F1F5F9] text-[#64748B] hover:bg-[#E2E8F0]'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
          {filteredProducts.map(product => (
            <div
              key={product.id}
              className="bg-white rounded-[32px] border border-gray-100 overflow-hidden shadow-sm flex flex-col group transition-all hover:shadow-md cursor-pointer"
              onClick={() => { setViewingProduct(product); setActiveImageIndex(0); }}
            >
              <div className="aspect-square relative overflow-hidden bg-gray-50">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <button
                  onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                  className={`absolute bottom-3 right-3 p-3.5 rounded-2xl shadow-xl transition-all active:scale-90 ${primaryColorClass} text-white hover:brightness-105`}
                >
                  <Plus size={20} strokeWidth={3} />
                </button>
              </div>
              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-bold text-[#0F172A] text-sm line-clamp-2 leading-snug mb-1">{product.name}</h3>
                <p className="text-[10px] text-[#94A3B8] mb-3 line-clamp-1 font-medium">{product.description}</p>
                <div className="mt-auto">
                  <p className={`font-black text-base ${textPrimaryClass}`}>R$ {product.price.toFixed(2)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Product Detail Modal */}
      {viewingProduct && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setViewingProduct(null)} />
          <div className="relative bg-white w-full max-w-[380px] rounded-[40px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[85vh]">

            {/* Gallery Section with Swipe */}
            <div className="relative h-[240px] bg-gray-50 flex-shrink-0 group">
              {/* Close Button */}
              <button onClick={() => setViewingProduct(null)} className="absolute top-4 left-4 z-20 p-2.5 bg-black/30 backdrop-blur-xl text-white rounded-full hover:bg-black/50 transition-all active:scale-90">
                <X size={18} strokeWidth={3} />
              </button>

              <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="w-full h-full flex overflow-x-auto snap-x snap-mandatory no-scrollbar cursor-pointer"
              >
                {productImages.map((img, i) => (
                  <div
                    key={i}
                    className="w-full h-full flex-shrink-0 snap-center relative"
                    onClick={() => setFullScreenImage(img)}
                  >
                    <img src={img} className="w-full h-full object-cover" alt="" />
                    <div className="absolute bottom-4 right-4 p-2 bg-white/20 backdrop-blur-md rounded-xl text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 size={14} />
                    </div>
                  </div>
                ))}
              </div>

              {productImages.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 px-3 py-1.5 bg-black/10 backdrop-blur-md rounded-full z-10">
                  {productImages.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1 transition-all rounded-full ${i === activeImageIndex ? 'w-5 bg-white' : 'w-1 bg-white/40'}`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Content Section */}
            <div className="flex-1 overflow-y-auto p-6 bg-white no-scrollbar">
              <div className="flex justify-between items-start mb-4 gap-4">
                <div className="flex-1">
                  <span className={`text-[9px] font-black uppercase tracking-[0.2em] ${textPrimaryClass} mb-1 block`}>
                    {categories.find(c => c.id === viewingProduct.category_id)?.name || 'Destaque'}
                  </span>
                  <h2 className="text-xl font-black text-[#0F172A] leading-tight tracking-tight">{viewingProduct.name}</h2>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`text-[13px] font-black leading-none ${textPrimaryClass} opacity-80`}>R$</p>
                  <p className={`text-2xl font-black ${textPrimaryClass}`}>{viewingProduct.price.toFixed(2)}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-[#F8FAFC] rounded-[24px] p-5 border border-gray-50/50">
                  <h4 className="text-[9px] font-black text-[#94A3B8] uppercase tracking-[0.2em] mb-2 flex items-center gap-1.5">
                    <Info size={11} /> Descrição do Item
                  </h4>
                  <p className="text-[#475569] leading-relaxed font-medium text-[13.5px]">
                    {viewingProduct.description || "Este item exclusivo foi selecionado com carinho para oferecer a melhor experiência."}
                  </p>
                </div>
              </div>
            </div>

            {/* Premium Button */}
            <div className="p-6 pt-2 bg-white flex-shrink-0">
              <button
                onClick={() => { addToCart(viewingProduct); setViewingProduct(null); }}
                className={`w-full py-5 rounded-[26px] font-black text-white ${primaryColorClass} shadow-xl flex items-center justify-center gap-3 transition-all active:scale-[0.97] hover:brightness-105 uppercase tracking-[0.18em] text-[12px]`}
              >
                <Plus size={18} strokeWidth={3} /> Adicionar ao Pedido
              </button>
            </div>
          </div>
        </div>
      )}

      {fullScreenImage && (
        <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center animate-in fade-in duration-200">
          <button
            onClick={() => setFullScreenImage(null)}
            className="absolute top-8 left-8 p-4 bg-white/10 hover:bg-white/20 backdrop-blur-xl rounded-full text-white transition-all z-[110]"
          >
            <ArrowLeft size={24} strokeWidth={2.5} />
          </button>
          <img src={fullScreenImage} className="max-w-full max-h-full object-contain" alt="" />
        </div>
      )}

      {/* Cart Modal */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-md" onClick={() => setIsCartOpen(false)} />
          <div className="relative bg-white w-full max-w-lg rounded-t-[32px] sm:rounded-[40px] overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="p-6 border-b border-gray-50 flex items-center justify-between">
              <h2 className="text-xl font-serif font-bold text-[#0F172A]">Seu Carrinho</h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-[#94A3B8]"><X size={20} /></button>
            </div>
            <div className="max-h-[50vh] overflow-y-auto p-6 space-y-5">
              {currentStoreCart.length === 0 ? (
                <div className="text-center py-12">
                  <div className="inline-flex p-5 rounded-full bg-[#F8FAFC] text-[#CBD5E1] mb-4"><ShoppingCart size={48} /></div>
                  <p className="text-[#94A3B8] font-medium">Seu carrinho está vazio.</p>
                </div>
              ) : (
                currentStoreCart.map(item => (
                  <div key={item.product.id} className="flex items-center gap-4">
                    <img src={item.product.image} className="w-16 h-16 rounded-2xl object-cover bg-gray-50" />
                    <div className="flex-1">
                      <h4 className="font-bold text-sm text-[#0F172A]">{item.product.name}</h4>
                      <p className={`text-xs font-black ${textPrimaryClass}`}>R$ {item.product.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2.5 bg-[#F8FAFC] rounded-xl p-1 border border-gray-50">
                      <button onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)} className="p-1.5 hover:bg-white rounded-lg transition-colors text-[#64748B]"><Minus size={14} strokeWidth={2.5} /></button>
                      <span className="text-sm font-black w-6 text-center text-[#0F172A]">{item.quantity}</span>
                      <button onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)} className="p-1.5 hover:bg-white rounded-lg transition-colors text-[#64748B]"><Plus size={14} strokeWidth={2.5} /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
            {currentStoreCart.length > 0 && (
              <div className="p-6 bg-white border-t border-gray-50">
                <div className="flex justify-between items-center mb-6 px-1">
                  <span className="text-[#64748B] font-bold text-sm uppercase tracking-wider">Total</span>
                  <span className="text-2xl font-black text-[#0F172A]">R$ {cartTotal.toFixed(2)}</span>
                </div>
                <button
                  onClick={handleWhatsAppCheckout}
                  className={`w-full py-4.5 sm:py-5 rounded-2xl font-black text-white shadow-xl transition-all active:scale-[0.98] ${primaryColorClass} flex items-center justify-center gap-2 hover:brightness-105 text-sm uppercase tracking-widest`}
                >
                  Finalizar via WhatsApp
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Bottom Cart indicator */}
      {currentStoreCart.length > 0 && !isCartOpen && (
        <div className="fixed bottom-6 inset-x-4 max-w-lg mx-auto z-40">
          <button
            onClick={() => setIsCartOpen(true)}
            className={`w-full ${primaryColorClass} text-white py-4 px-6 rounded-2xl shadow-2xl flex items-center justify-between font-bold transition-all hover:scale-[1.02] active:scale-95`}
          >
            <div className="flex items-center gap-3">
              <span className="bg-white/20 px-3 py-1 rounded-lg text-xs font-black">{currentStoreCart.length}</span>
              <span className="uppercase tracking-[0.2em] text-[10px] font-black">Ver Carrinho</span>
            </div>
            <span className="text-lg font-black tracking-tight">R$ {cartTotal.toFixed(2)}</span>
          </button>
        </div>
      )}
    </div>
  );
};
