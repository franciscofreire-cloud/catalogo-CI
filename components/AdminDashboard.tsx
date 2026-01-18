
import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { Store, Product, Category } from '../types';
import { supabase } from '../supabase';
import {
  LayoutDashboard, Package, Tag, Settings, LogOut,
  Plus, Trash2, Edit2, CheckCircle2, Camera,
  ShieldCheck, AlertTriangle, EyeOff, Loader2
} from 'lucide-react';

export function AdminDashboard() {
  const { data, refreshData } = useApp();
  const { user, signOut } = useAuth();

  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'store' | 'security'>('products');
  const [selectedAdminStoreId, setSelectedAdminStoreId] = useState<string>('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [newCatName, setNewCatName] = useState('');

  const [newEmail, setNewEmail] = useState(user?.email || '');
  const [newPass, setNewPass] = useState('');

  const [tempProductImages, setTempProductImages] = useState<string[]>([]);
  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState(false);

  const storeLogoInputRef = useRef<HTMLInputElement>(null);
  const productImgInputRef = useRef<HTMLInputElement>(null);

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('Salvo!');

  useEffect(() => {
    if (data.stores.length > 0 && !selectedAdminStoreId) {
      setSelectedAdminStoreId(data.stores[0].id);
    }
  }, [data.stores, selectedAdminStoreId]);

  useEffect(() => {
    if (editingProduct) {
      setTempProductImages(editingProduct.images || (editingProduct.image ? [editingProduct.image] : []));
      setIsAvailable(editingProduct.is_available);
    } else {
      setTempProductImages([]);
      setIsAvailable(true);
    }
  }, [editingProduct, isAddingProduct]);

  const triggerToast = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 1300);
  };

  const currentStore = data.stores.find(s => s.id === selectedAdminStoreId);
  const storeProducts = data.products.filter(p => p.store_id === selectedAdminStoreId);
  const storeCategories = data.categories.filter(c => c.store_id === selectedAdminStoreId);

  const handleImageToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleStoreLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && currentStore) {
      try {
        const base64 = await handleImageToBase64(file);
        const { error } = await supabase.from('stores').update({ logo: base64 }).eq('id', currentStore.id);
        if (error) throw error;
        await refreshData();
        triggerToast("Logo atualizada!");
      } catch (err) {
        alert("Erro ao carregar imagem.");
      }
    }
  };

  const handleUpdateStoreDetails = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentStore) return;
    setIsSaving(true);
    const formData = new FormData(e.currentTarget);
    try {
      const { error } = await supabase.from('stores').update({
        name: formData.get('name') as string,
        whatsapp: formData.get('whatsapp') as string,
        instagram: formData.get('instagram') as string,
        default_message: formData.get('default_message') as string,
      }).eq('id', currentStore.id);

      if (error) throw error;
      await refreshData();
      triggerToast("Dados salvos!");
    } catch (err) {
      alert("Erro ao salvar dados.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newImages = [...tempProductImages];
      for (let i = 0; i < files.length; i++) {
        if (newImages.length >= 5) break;
        try {
          const base64 = await handleImageToBase64(files[i]);
          newImages.push(base64);
        } catch (err) {
          console.error("Erro ao carregar imagem");
        }
      }
      setTempProductImages(newImages);
      e.target.value = '';
    }
  };

  const removeProductImage = (index: number) => {
    setTempProductImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSaveProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    const formData = new FormData(e.currentTarget);
    const productData = {
      store_id: selectedAdminStoreId,
      name: formData.get('name') as string,
      price: parseFloat(formData.get('price') as string),
      category_id: formData.get('category_id') as string,
      description: (formData.get('description') as string) || '',
      image: tempProductImages[0] || '',
      images: tempProductImages,
      is_available: isAvailable
    };

    try {
      if (editingProduct) {
        const { error } = await supabase.from('products').update(productData).eq('id', editingProduct.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('products').insert(productData);
        if (error) throw error;
      }
      await refreshData();
      setEditingProduct(null);
      setIsAddingProduct(false);
      setTempProductImages([]);
      triggerToast("Produto salvo!");
    } catch (err) {
      alert("Erro ao salvar produto.");
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDeleteProduct = async () => {
    if (productToDelete) {
      try {
        const { error } = await supabase.from('products').delete().eq('id', productToDelete.id);
        if (error) throw error;
        await refreshData();
        setProductToDelete(null);
        triggerToast("Excluído!");
      } catch (err) {
        alert("Erro ao excluir.");
      }
    }
  };

  const handleAddCategory = async () => {
    if (!newCatName.trim()) return;
    try {
      const { error } = await supabase.from('categories').insert({
        name: newCatName,
        store_id: selectedAdminStoreId
      });
      if (error) throw error;
      await refreshData();
      setNewCatName('');
      triggerToast("Adicionada!");
    } catch (err) {
      alert("Erro ao adicionar categoria.");
    }
  };

  const handleRemoveCategory = async (id: string) => {
    if (!confirm("Remover categoria? Todos os produtos vinculados também serão afetados.")) return;
    try {
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) throw error;
      await refreshData();
      triggerToast("Removida!");
    } catch (err) {
      alert("Erro ao remover.");
    }
  };

  const handleUpdateSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (newEmail !== user?.email) {
        const { error } = await supabase.auth.updateUser({ email: newEmail });
        if (error) throw error;
      }
      if (newPass) {
        const { error } = await supabase.auth.updateUser({ password: newPass });
        if (error) throw error;
      }
      triggerToast("Credenciais atualizadas!");
      setNewPass('');
    } catch (err: any) {
      alert("Erro ao atualizar: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    window.location.hash = '';
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row font-sans">
      {showToast && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="bg-[#4F46E5] text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 font-bold text-sm tracking-wide">
            <CheckCircle2 size={20} />
            {toastMessage}
          </div>
        </div>
      )}

      {/* Confirmation Modal for Deletion */}
      {productToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-md" onClick={() => setProductToDelete(null)} />
          <div className="relative bg-white w-full max-w-[340px] rounded-[40px] overflow-hidden shadow-2xl p-10 animate-in zoom-in-95 duration-200 text-center">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={40} />
            </div>
            <h3 className="text-xl font-black text-[#0F172A] mb-3 tracking-tight">Excluir item?</h3>
            <p className="text-[#64748B] text-sm font-medium leading-relaxed mb-8 px-2">
              Tem certeza que deseja remover <b>{productToDelete.name}</b>?
            </p>
            <div className="flex flex-col gap-3">
              <button onClick={confirmDeleteProduct} className="w-full py-4.5 bg-red-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-600 active:scale-95 transition-all shadow-xl shadow-red-100">Confirmar</button>
              <button onClick={() => setProductToDelete(null)} className="w-full py-4 text-[#64748B] font-bold text-xs uppercase tracking-widest hover:text-[#0F172A] transition-colors">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      <aside className="w-full md:w-72 bg-white border-b md:border-r border-gray-100 p-8 flex flex-col">
        <div className="flex items-center gap-4 mb-12">
          <div className="w-12 h-12 bg-[#4F46E5] rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-indigo-100">AD</div>
          <h1 className="font-black text-xl text-[#0F172A] uppercase tracking-tighter text-nowrap">Admin</h1>
        </div>

        <div className="mb-10">
          <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] mb-4 block">Loja Ativa</label>
          <select
            value={selectedAdminStoreId}
            onChange={(e) => setSelectedAdminStoreId(e.target.value)}
            className="w-full bg-[#F1F5F9] border-none rounded-2xl p-4 text-sm font-bold text-[#0F172A] focus:ring-2 focus:ring-indigo-100 transition-all cursor-pointer"
          >
            {data.stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>

        <nav className="space-y-2 flex-1">
          <button onClick={() => setActiveTab('products')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-bold transition-all ${activeTab === 'products' ? 'bg-[#4F46E5] text-white shadow-xl shadow-indigo-100' : 'text-[#64748B] hover:bg-[#F8FAFC]'}`}>
            <Package size={20} /> Produtos
          </button>
          <button onClick={() => setActiveTab('categories')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-bold transition-all ${activeTab === 'categories' ? 'bg-[#4F46E5] text-white shadow-xl shadow-indigo-100' : 'text-[#64748B] hover:bg-[#F8FAFC]'}`}>
            <Tag size={20} /> Categorias
          </button>
          <button onClick={() => setActiveTab('store')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-bold transition-all ${activeTab === 'store' ? 'bg-[#4F46E5] text-white shadow-xl shadow-indigo-100' : 'text-[#64748B] hover:bg-[#F8FAFC]'}`}>
            <Settings size={20} /> Dados da Loja
          </button>
          <button onClick={() => setActiveTab('security')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-bold transition-all ${activeTab === 'security' ? 'bg-[#4F46E5] text-white shadow-xl shadow-indigo-100' : 'text-[#64748B] hover:bg-[#F8FAFC]'}`}>
            <ShieldCheck size={20} /> Segurança
          </button>
        </nav>

        <button onClick={handleSignOut} className="mt-8 flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-bold text-red-500 hover:bg-red-50 transition-colors">
          <LogOut size={20} /> Sair
        </button>
      </aside>

      <main className="flex-1 p-6 md:p-12 overflow-y-auto max-h-screen no-scrollbar">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
          <div>
            <h2 className="text-3xl font-black text-[#0F172A] tracking-tight">
              {activeTab === 'products' ? 'Meus Produtos' :
                activeTab === 'categories' ? 'Categorias' :
                  activeTab === 'security' ? 'Segurança' :
                    'Dados da Loja'}
            </h2>
            <p className="text-[#94A3B8] font-medium text-sm mt-1">Loja: <span className="text-[#4F46E5] font-bold">{currentStore?.name}</span></p>
          </div>
          {activeTab === 'products' && (
            <button onClick={() => { setIsAddingProduct(true); setEditingProduct(null); setTempProductImages([]); }} className="bg-[#4F46E5] text-white px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-[#4338CA] shadow-xl shadow-indigo-100 transition-all uppercase tracking-wider">
              <Plus size={20} strokeWidth={3} /> Novo Produto
            </button>
          )}
        </header>

        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {storeProducts.map(product => (
              <div key={product.id} className={`bg-white p-5 rounded-[32px] border border-gray-50 flex gap-5 items-center shadow-sm hover:shadow-md transition-shadow group ${!product.is_available ? 'opacity-60 grayscale-[0.5]' : ''}`}>
                <div className="relative">
                  <img src={product.image} className="w-24 h-24 rounded-3xl object-cover bg-gray-50 shadow-inner" />
                  {!product.is_available && (
                    <div className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full shadow-lg">
                      <EyeOff size={10} strokeWidth={3} />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-[#0F172A] text-lg">{product.name}</h4>
                  <p className="text-[9px] font-black text-[#94A3B8] uppercase tracking-[0.2em] mt-0.5">{storeCategories.find(c => c.id === product.category_id)?.name || 'Sem categoria'}</p>
                  <p className="text-[#4F46E5] font-black mt-2 text-xl">R$ {product.price.toFixed(2)}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-1">
                  <button onClick={() => setEditingProduct(product)} className="p-3.5 text-[#94A3B8] hover:text-[#4F46E5] hover:bg-indigo-50 rounded-2xl transition-all"><Edit2 size={20} strokeWidth={2.5} /></button>
                  <button onClick={() => setProductToDelete(product)} className="p-3.5 text-[#94A3B8] hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"><Trash2 size={20} strokeWidth={2.5} /></button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="max-w-2xl bg-white rounded-[40px] p-10 border border-gray-50 shadow-sm">
            <div className="flex flex-col sm:flex-row gap-4 mb-10">
              <input
                type="text"
                placeholder="Nome da categoria..."
                className="flex-1 bg-[#F8FAFC] border-none rounded-2xl p-5 text-sm font-bold focus:ring-2 focus:ring-indigo-100"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
              />
              <button
                onClick={handleAddCategory}
                className="bg-[#4F46E5] text-white px-10 py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-[#4338CA] transition-all"
              >
                Adicionar
              </button>
            </div>
            <div className="space-y-3">
              {storeCategories.map(cat => (
                <div key={cat.id} className="flex items-center justify-between p-5 bg-[#F8FAFC] rounded-2xl border border-gray-50 group hover:bg-white transition-all">
                  <span className="font-bold text-[#475569]">{cat.name}</span>
                  <button onClick={() => handleRemoveCategory(cat.id)} className="text-[#94A3B8] hover:text-red-500 transition-colors p-2"><Trash2 size={18} strokeWidth={2.5} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'store' && currentStore && (
          <div className="max-w-2xl mx-auto bg-white rounded-[40px] p-10 sm:p-14 border border-gray-50 shadow-sm">
            <form onSubmit={handleUpdateStoreDetails} className="space-y-8">
              <div className="flex justify-center">
                <div className="relative group cursor-pointer" onClick={() => storeLogoInputRef.current?.click()}>
                  <img src={currentStore.logo} className="w-40 h-40 rounded-full object-cover border-[8px] border-white shadow-2xl" />
                  <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="text-white" size={32} />
                  </div>
                  <input type="file" ref={storeLogoInputRef} className="hidden" accept="image/*" onChange={handleStoreLogoUpload} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] px-1">Nome</label>
                  <input name="name" defaultValue={currentStore.name} className="w-full bg-[#F8FAFC] border-none rounded-2xl p-5 text-sm font-bold" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] px-1">WhatsApp</label>
                  <input name="whatsapp" defaultValue={currentStore.whatsapp} className="w-full bg-[#F8FAFC] border-none rounded-2xl p-5 text-sm font-bold" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] px-1">Instagram</label>
                  <input name="instagram" defaultValue={currentStore.instagram} className="w-full bg-[#F8FAFC] border-none rounded-2xl p-5 text-sm font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] px-1">Mensagem Padrão</label>
                  <textarea name="default_message" defaultValue={currentStore.default_message} rows={3} className="w-full bg-[#F8FAFC] border-none rounded-2xl p-5 text-sm font-bold resize-none" />
                </div>
              </div>

              <button type="submit" disabled={isSaving} className="w-full bg-[#4F46E5] text-white py-5 rounded-[24px] font-black text-base shadow-2xl hover:bg-[#4338CA] transition-all flex items-center justify-center gap-2">
                {isSaving && <Loader2 className="animate-spin" size={20} />}
                Salvar Alterações
              </button>
            </form>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="max-w-lg bg-white rounded-[40px] p-12 border border-gray-50 shadow-sm mx-auto">
            <form onSubmit={handleUpdateSecurity} className="space-y-8">
              <div>
                <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] mb-3 block px-1">E-mail de Login</label>
                <input
                  type="text"
                  className="w-full bg-[#F8FAFC] border-none rounded-2xl p-5 text-base font-bold text-[#0F172A]"
                  value={newEmail}
                  onChange={e => setNewEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] mb-3 block px-1">Nova Senha</label>
                <input
                  type="password"
                  value={newPass}
                  onChange={e => setNewPass(e.target.value)}
                  className="w-full bg-[#F8FAFC] border-none rounded-2xl p-5 text-xl font-bold tracking-widest text-[#0F172A]"
                  placeholder="••••••••"
                />
              </div>
              <button type="submit" disabled={isSaving} className="w-full bg-[#4F46E5] text-white py-5 rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl hover:bg-[#4338CA] flex items-center justify-center gap-2">
                {isSaving && <Loader2 className="animate-spin" size={20} />}
                Atualizar Credenciais
              </button>
            </form>
          </div>
        )}
      </main>

      {(isAddingProduct || editingProduct) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0F172A]/40 backdrop-blur-sm" onClick={() => { setIsAddingProduct(false); setEditingProduct(null); }} />
          <div className="relative bg-white w-full max-w-2xl rounded-[40px] overflow-hidden shadow-2xl p-10 animate-in zoom-in duration-200">
            <form onSubmit={handleSaveProduct}>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-black text-[#0F172A] tracking-tighter">{editingProduct ? 'Editar' : 'Novo'}</h2>
                <div className="flex items-center gap-3 bg-[#F8FAFC] p-2 pr-4 rounded-2xl border border-gray-100">
                  <button type="button" onClick={() => setIsAvailable(!isAvailable)} className={`w-12 h-6 rounded-full relative transition-all duration-300 ${isAvailable ? 'bg-[#4F46E5]' : 'bg-[#CBD5E1]'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${isAvailable ? 'left-7' : 'left-1'}`} />
                  </button>
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#64748B]">{isAvailable ? 'Disponível' : 'Indisponível'}</span>
                </div>
              </div>

              <div className="mb-8">
                <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                  {[0, 1, 2, 3, 4].map((index) => (
                    <div key={index} className="relative flex-shrink-0">
                      <div className={`w-28 h-28 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center transition-all group overflow-hidden ${tempProductImages[index] ? 'border-indigo-100 bg-white' : 'border-gray-200 bg-gray-50 hover:border-indigo-200'}`} onClick={() => !tempProductImages[index] && productImgInputRef.current?.click()}>
                        {tempProductImages[index] ? (
                          <><img src={tempProductImages[index]} className="w-full h-full object-cover" /><div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"><button type="button" onClick={(e) => { e.stopPropagation(); removeProductImage(index); }} className="p-2 bg-red-500 text-white rounded-xl"><Trash2 size={16} /></button></div></>
                        ) : (
                          <><Plus size={24} className="text-[#94A3B8]" /><span className="text-[8px] font-black text-[#94A3B8] mt-1 uppercase">Adicionar</span></>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <input type="file" ref={productImgInputRef} className="hidden" accept="image/*" multiple onChange={handleProductImageUpload} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="md:col-span-2"><label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] px-1">Nome</label><input name="name" defaultValue={editingProduct?.name} className="w-full bg-[#F8FAFC] border-none rounded-2xl p-5 mt-2 font-bold" required /></div>
                <div><label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] px-1">Preço (R$)</label><input name="price" type="number" step="0.01" defaultValue={editingProduct?.price} className="w-full bg-[#F8FAFC] border-none rounded-2xl p-5 mt-2 font-black" required /></div>
                <div><label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] px-1">Categoria</label><select name="category_id" defaultValue={editingProduct?.category_id} className="w-full bg-[#F8FAFC] border-none rounded-2xl p-5 mt-2 font-bold" required>{storeCategories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}</select></div>
                <div className="md:col-span-2"><label className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] px-1">Descrição</label><textarea name="description" defaultValue={editingProduct?.description} rows={3} className="w-full bg-[#F8FAFC] border-none rounded-2xl p-5 mt-2 font-medium" /></div>
              </div>

              <div className="mt-10 flex gap-4">
                <button type="button" onClick={() => { setIsAddingProduct(false); setEditingProduct(null); }} className="flex-1 py-5 border border-gray-100 rounded-2xl font-black text-[#64748B] text-sm uppercase tracking-widest">Cancelar</button>
                <button type="submit" disabled={isSaving} className="flex-1 py-5 bg-[#4F46E5] text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-xl flex items-center justify-center gap-2">
                  {isSaving && <Loader2 className="animate-spin" size={20} />}
                  Salvar Produto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
