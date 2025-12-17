
import React, { useState, useEffect } from 'react';
import { AppConfig, Language, ProductItem } from '../types';
import { getConfig, saveConfig, resetConfig } from '../services/configService';
import { Button } from './Button';
import { 
  X, Save, RotateCcw, Plus, Trash2, Edit3, Package, 
  MessageSquare, LayoutDashboard, Globe, Settings, LogOut, Image as ImageIcon
} from 'lucide-react';

interface AdminPanelProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  onClose: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ language, setLanguage, onClose }) => {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [activeSection, setActiveSection] = useState<'prompts' | 'products'>('prompts');
  const [activePromptKey, setActivePromptKey] = useState<string>('system');
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);

  useEffect(() => {
    setConfig(getConfig(language));
  }, [language]);

  const handleSave = () => {
    if (config) {
      saveConfig(language, config);
      const msg = language === 'ja' ? '設定を保存しました' : '配置已保存';
      // Simple toast could be better, using alert for now
      alert(msg);
    }
  };

  const handleReset = () => {
    const msg = language === 'ja' ? '設定を初期化しますか？' : '确定要重置配置吗？';
    if (window.confirm(msg)) {
      resetConfig(language);
      setConfig(getConfig(language));
    }
  };

  const handleProductSave = (product: ProductItem) => {
    if (!config) return;
    let newProducts = [...config.products];
    const index = newProducts.findIndex(p => p.id === product.id);
    if (index >= 0) {
      newProducts[index] = product;
    } else {
      newProducts.push(product);
    }
    setConfig({ ...config, products: newProducts });
    setEditingProduct(null);
  };

  const deleteProduct = (id: string) => {
     if (!config) return;
     if (!window.confirm("Delete this product?")) return;
     const newProducts = config.products.filter(p => p.id !== id);
     setConfig({ ...config, products: newProducts });
  };

  if (!config) return <div className="flex items-center justify-center h-screen bg-slate-950 text-white">Loading Admin...</div>;

  const promptKeys = [
    { key: 'system', label: language === 'ja' ? 'システム指令 (全体設定)' : '系统指令 (全局设定)' },
    { key: 'face', label: language === 'ja' ? '人相占いプロンプト' : '面相分析指令' },
    { key: 'palm', label: language === 'ja' ? '手相占いプロンプト' : '手相分析指令' },
    { key: 'feng_shui', label: language === 'ja' ? '風水鑑定プロンプト' : '风水堪舆指令' },
    { key: 'bazi', label: language === 'ja' ? '四柱推命プロンプト' : '八字排盘指令' },
  ];

  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-200 font-sans overflow-hidden">
      
      {/* SIDEBAR */}
      <div className="w-64 flex-shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
           <LayoutDashboard className="w-6 h-6 text-indigo-500 mr-2" />
           <span className="font-bold text-lg tracking-wide text-white">Mystic Admin</span>
        </div>

        <nav className="flex-1 p-4 space-y-2">
           <button 
             onClick={() => setActiveSection('prompts')}
             className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeSection === 'prompts' ? 'bg-indigo-600/20 text-indigo-300' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
           >
             <MessageSquare className="w-4 h-4 mr-3" />
             {language === 'ja' ? 'AI設定 (Prompts)' : 'AI 逻辑调教'}
           </button>
           <button 
             onClick={() => setActiveSection('products')}
             className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeSection === 'products' ? 'bg-indigo-600/20 text-indigo-300' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
           >
             <Package className="w-4 h-4 mr-3" />
             {language === 'ja' ? '商品管理' : '商品库存管理'}
           </button>
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
           <div className="flex items-center justify-between bg-slate-800 rounded-lg p-1">
              <button 
                onClick={() => setLanguage('ja')} 
                className={`flex-1 py-1.5 text-xs font-medium rounded-md text-center transition-all ${language === 'ja' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
              >
                日本語
              </button>
              <button 
                onClick={() => setLanguage('zh')} 
                className={`flex-1 py-1.5 text-xs font-medium rounded-md text-center transition-all ${language === 'zh' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
              >
                中文
              </button>
           </div>
           <button 
             onClick={onClose}
             className="w-full flex items-center justify-center px-4 py-2 text-sm text-slate-500 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
           >
             <LogOut className="w-4 h-4 mr-2" /> Exit Admin
           </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* TOP HEADER */}
        <div className="h-16 flex items-center justify-between px-8 border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm">
           <h2 className="text-xl font-bold text-white">
             {activeSection === 'prompts' 
               ? (language === 'ja' ? 'AIロジック設定' : 'AI 逻辑与人设配置') 
               : (language === 'ja' ? '商品在庫管理' : '商品库存管理')}
           </h2>
           <div className="flex gap-3">
             <Button variant="secondary" onClick={handleReset} className="text-sm py-2 px-4 h-10">
               <RotateCcw className="w-4 h-4 mr-2" /> Reset
             </Button>
             <Button variant="primary" onClick={handleSave} className="text-sm py-2 px-4 h-10">
               <Save className="w-4 h-4 mr-2" /> Save Changes
             </Button>
           </div>
        </div>

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-hidden flex">
          
          {/* VIEW: PROMPTS */}
          {activeSection === 'prompts' && (
            <div className="flex-1 flex h-full">
               {/* Prompt List */}
               <div className="w-64 border-r border-slate-800 bg-slate-900/30 overflow-y-auto">
                 {promptKeys.map(pk => (
                   <button
                     key={pk.key}
                     onClick={() => setActivePromptKey(pk.key)}
                     className={`w-full text-left px-6 py-4 border-b border-slate-800/50 hover:bg-slate-800/50 transition-colors ${activePromptKey === pk.key ? 'bg-indigo-600/10 border-l-4 border-l-indigo-500 text-white' : 'text-slate-400 border-l-4 border-l-transparent'}`}
                   >
                     <span className="block text-sm font-bold">{pk.key.toUpperCase()}</span>
                     <span className="text-xs opacity-60 truncate">{pk.label}</span>
                   </button>
                 ))}
               </div>
               
               {/* Prompt Editor */}
               <div className="flex-1 flex flex-col h-full bg-slate-950">
                  <div className="p-4 border-b border-slate-800 bg-slate-900/20">
                    <p className="text-sm text-slate-400">
                      {language === 'ja' 
                       ? 'ここでは、AIの振る舞いや口調、分析ロジックを直接編集できます。' 
                       : '在此处编辑系统指令 (Prompt) 以调整 AI 的语气、分析逻辑及输出格式。'}
                    </p>
                  </div>
                  <textarea 
                    className="flex-1 w-full bg-slate-950 p-6 text-sm font-mono text-slate-300 focus:outline-none resize-none leading-relaxed"
                    value={(config.prompts as any)[activePromptKey] || ''}
                    onChange={(e) => setConfig({...config, prompts: {...config.prompts, [activePromptKey]: e.target.value}})}
                    spellCheck={false}
                  />
               </div>
            </div>
          )}

          {/* VIEW: PRODUCTS */}
          {activeSection === 'products' && (
            <div className="flex-1 overflow-y-auto p-8">
               <div className="flex justify-end mb-6">
                 <Button onClick={() => setEditingProduct({ id: Date.now().toString(), name: '', type: '', price: '', description: '', imageUrl: '' })}>
                   <Plus className="w-4 h-4 mr-2" /> {language === 'ja' ? '新規商品追加' : '添加新商品'}
                 </Button>
               </div>
               
               <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-900/50">
                 <table className="w-full text-left text-sm">
                   <thead className="bg-slate-800 text-slate-400 uppercase font-bold text-xs">
                     <tr>
                       <th className="px-6 py-4 w-24">Image</th>
                       <th className="px-6 py-4">Name / Type</th>
                       <th className="px-6 py-4">Price</th>
                       <th className="px-6 py-4">Description</th>
                       <th className="px-6 py-4 text-right">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-800">
                     {config.products.map(product => (
                       <tr key={product.id} className="hover:bg-slate-800/50 transition-colors group">
                         <td className="px-6 py-4">
                           <div className="w-12 h-12 bg-slate-900 rounded border border-slate-700 overflow-hidden">
                             {product.imageUrl ? (
                               <img src={product.imageUrl} className="w-full h-full object-cover" alt="" />
                             ) : (
                               <div className="w-full h-full flex items-center justify-center text-slate-600"><ImageIcon size={20} /></div>
                             )}
                           </div>
                         </td>
                         <td className="px-6 py-4">
                           <div className="font-bold text-white">{product.name}</div>
                           <div className="text-xs text-indigo-400 mt-0.5">{product.type}</div>
                         </td>
                         <td className="px-6 py-4 font-mono text-amber-400">{product.price}</td>
                         <td className="px-6 py-4 text-slate-400 max-w-md truncate">{product.description}</td>
                         <td className="px-6 py-4 text-right">
                           <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button onClick={() => setEditingProduct(product)} className="p-2 bg-slate-800 rounded hover:text-white hover:bg-indigo-600 transition-colors"><Edit3 size={16} /></button>
                             <button onClick={() => deleteProduct(product.id)} className="p-2 bg-slate-800 rounded hover:text-white hover:bg-red-600 transition-colors"><Trash2 size={16} /></button>
                           </div>
                         </td>
                       </tr>
                     ))}
                     {config.products.length === 0 && (
                       <tr>
                         <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                           No products found. Add one to get started.
                         </td>
                       </tr>
                     )}
                   </tbody>
                 </table>
               </div>
            </div>
          )}

        </div>
      </div>

      {/* EDIT PRODUCT MODAL (Desktop Centered) */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-8">
           <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-full">
              <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
                <h3 className="font-bold text-lg text-white">Edit Product</h3>
                <button onClick={() => setEditingProduct(null)} className="text-slate-400 hover:text-white"><X size={20} /></button>
              </div>
              
              <div className="p-8 overflow-y-auto space-y-6">
                <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-2">
                     <label className="text-xs font-bold text-slate-400 uppercase">Product Name</label>
                     <input 
                       className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-indigo-500 outline-none"
                       value={editingProduct.name}
                       onChange={e => setEditingProduct({...editingProduct, name: e.target.value})}
                     />
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold text-slate-400 uppercase">Price</label>
                     <input 
                       className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-indigo-500 outline-none"
                       value={editingProduct.price}
                       onChange={e => setEditingProduct({...editingProduct, price: e.target.value})}
                     />
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold text-slate-400 uppercase">Type / Category</label>
                     <input 
                       className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-indigo-500 outline-none"
                       value={editingProduct.type}
                       onChange={e => setEditingProduct({...editingProduct, type: e.target.value})}
                     />
                   </div>
                   <div className="space-y-2">
                     <label className="text-xs font-bold text-slate-400 uppercase">Image URL</label>
                     <input 
                       className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-indigo-500 outline-none"
                       value={editingProduct.imageUrl || ''}
                       onChange={e => setEditingProduct({...editingProduct, imageUrl: e.target.value})}
                     />
                   </div>
                </div>
                
                <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-400 uppercase">Description & Benefits</label>
                   <textarea 
                     className="w-full h-32 bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-indigo-500 outline-none resize-none"
                     value={editingProduct.description}
                     onChange={e => setEditingProduct({...editingProduct, description: e.target.value})}
                   />
                </div>

                {editingProduct.imageUrl && (
                  <div className="mt-4 p-4 border border-slate-800 rounded-lg bg-slate-950/50 flex gap-4 items-center">
                    <img src={editingProduct.imageUrl} className="w-16 h-16 object-cover rounded" alt="Preview" />
                    <span className="text-xs text-slate-500">Image Preview</span>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 border-t border-slate-800 bg-slate-800/50 flex justify-end gap-3">
                 <Button variant="secondary" onClick={() => setEditingProduct(null)}>Cancel</Button>
                 <Button variant="primary" onClick={() => handleProductSave(editingProduct)}>Save Changes</Button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
