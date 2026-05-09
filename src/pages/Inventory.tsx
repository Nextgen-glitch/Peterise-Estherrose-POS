import { useStore, InventoryItem } from '../store';
import { Search, Plus, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import React, { useState } from 'react';
import { cn } from '../lib/utils';

export default function Inventory() {
  const inventory = useStore(state => state.inventory);
  const updateInventoryStock = useStore(state => state.updateInventoryStock);
  const addInventoryItem = useStore(state => state.addInventoryItem);
  const updateInventoryItem = useStore(state => state.updateInventoryItem);
  const deleteInventoryItem = useStore(state => state.deleteInventoryItem);
  
  const inventoryCategories = useStore(state => state.inventoryCategories);
  const settings = useStore(state => state.settings);
  const currentStaff = useStore(state => state.currentStaff);
  const isAdmin = currentStaff?.role === 'Admin';
  
  const [selectedCategory, setSelectedCategory] = useState<string>(inventoryCategories[0] || '');
  const [showCategoriesManagement, setShowCategoriesManagement] = useState(false);
  
  const [itemToDelete, setItemToDelete] = useState<InventoryItem | null>(null);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  React.useEffect(() => {
    if (!selectedCategory && inventoryCategories.length > 0) {
      setSelectedCategory(inventoryCategories[0]);
    }
  }, [inventoryCategories, selectedCategory]);

  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const [formData, setFormData] = useState<Partial<InventoryItem>>({
    name: '',
    category: 'Ingredient',
    stock: 0,
    lowStockLevel: 10,
    unit: 'pcs'
  });

  const handleOpenModal = (item?: InventoryItem) => {
    if (item) {
      setEditingItem(item);
      setFormData(item);
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        category: 'Ingredient',
        stock: 0,
        lowStockLevel: 10,
        unit: 'pcs'
      });
    }
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    if (editingItem) {
      updateInventoryItem(editingItem.id, formData);
      showToast('Inventory item updated successfully');
    } else {
      addInventoryItem({
        id: Math.random().toString(36).substring(7),
        name: formData.name,
        category: formData.category as string,
        price: Number(formData.price || 0),
        stock: Number(formData.stock),
        lowStockLevel: Number(formData.lowStockLevel),
        unit: formData.unit as string
      });
      showToast('Inventory item added successfully');
    }
    setShowModal(false);
  };

  const handleDeleteItem = () => {
    if (!itemToDelete) return;
    try {
      deleteInventoryItem(itemToDelete.id);
      showToast('Inventory item deleted successfully');
      setItemToDelete(null);
    } catch (error) {
      showToast('Unable to delete item. Please try again.', 'error');
    }
  };
  
  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = item.category === selectedCategory || !selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const [newInventoryCategoryName, setNewInventoryCategoryName] = useState('');
  const addInventoryCategory = useStore(state => state.addInventoryCategory);
  const deleteInventoryCategory = useStore(state => state.deleteInventoryCategory);

  return (
    <div className="p-6 h-full flex flex-col bg-[var(--color-brand-background)]">
      <div className="flex justify-between items-center mb-6 shrink-0">
        <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
        
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search inventory..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 ring-[var(--color-brand-primary)]/20 border-transparent transition-all w-64"
            />
          </div>
          {isAdmin && (
            <div className="flex gap-3">
               <button 
                onClick={() => setShowCategoriesManagement(!showCategoriesManagement)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all border shadow-sm",
                  showCategoriesManagement 
                    ? "bg-gray-800 text-white border-gray-800" 
                    : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                )}
              >
                 {showCategoriesManagement ? 'View Inventory' : 'Manage Categories'}
              </button>
              {!showCategoriesManagement && (
                <button 
                  onClick={() => handleOpenModal()}
                  className="flex items-center gap-2 bg-[var(--color-brand-primary)] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors shadow-sm"
                >
                   <Plus size={18} /> Add Item
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {!showCategoriesManagement ? (
        <>
          <div className="flex gap-2 mb-6 shrink-0 overflow-x-auto pb-2 no-scrollbar border-b border-gray-100">
            {inventoryCategories.map(cat => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "px-6 py-2.5 text-sm font-bold transition-all border-b-2 -mb-[2px]",
                  selectedCategory === cat 
                    ? "border-[var(--color-brand-primary)] text-[var(--color-brand-primary)]" 
                    : "border-transparent text-gray-400 hover:text-gray-600"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 shrink-0">
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
              <div className="text-sm font-medium text-gray-500 mb-1">Total Items</div>
              <div className="text-2xl font-bold text-gray-900">{inventory.length}</div>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-red-100 shadow-sm">
              <div className="text-sm font-medium text-red-500 mb-1 flex items-center gap-1">
                 <AlertTriangle size={16} /> Low Stock Items
              </div>
              <div className="text-2xl font-bold text-red-600">
                 {inventory.filter(i => i.stock <= i.lowStockLevel).length}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-auto bg-white rounded-2xl shadow-sm border border-gray-100">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 border-b border-gray-100 sticky top-0 z-10">
                <tr>
                  <th className="p-4 font-semibold text-sm text-gray-600">Item Name</th>
                  <th className="p-4 font-semibold text-sm text-gray-600">Category</th>
                  <th className="p-4 font-semibold text-sm text-gray-600">Cost/Price</th>
                  <th className="p-4 font-semibold text-sm text-gray-600">Stock Level</th>
                  <th className="p-4 font-semibold text-sm text-gray-600">Status</th>
                  {isAdmin && (
                    <>
                      <th className="p-4 font-semibold text-sm text-gray-600 w-48">Adjust Stock</th>
                      <th className="p-4 font-semibold text-sm text-gray-600 w-24">Actions</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredInventory.map(item => {
                   const status = item.stock <= 0 ? 'Out of Stock' : (item.stock <= item.lowStockLevel ? 'Low Stock' : 'Good');
                   return (
                     <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                       <td className="p-4 font-medium text-gray-900">{item.name}</td>
                       <td className="p-4 text-sm text-gray-500">{item.category}</td>
                       <td className="p-4 text-sm font-semibold text-gray-700">{item.price != null ? `${settings.currency}${item.price.toFixed(2)}` : '-'}</td>
                       <td className="p-4 font-semibold text-gray-700">
                          {item.stock} <span className="text-xs font-normal text-gray-500 ml-1">{item.unit}</span>
                       </td>
                       <td className="p-4">
                         <span className={cn(
                           "px-3 py-1 rounded-full text-xs font-medium border",
                           status === 'Out of Stock' ? "bg-red-50 text-red-700 border-red-200" :
                           status === 'Low Stock' ? "bg-yellow-50 text-yellow-700 border-yellow-200" :
                           "bg-green-50 text-green-700 border-green-200"
                         )}>
                           {status}
                         </span>
                       </td>
                       {isAdmin && (
                         <>
                           <td className="p-4">
                              <div className="flex items-center gap-2">
                                 <button 
                                   onClick={() => updateInventoryStock(item.id, -1)}
                                   className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-red-100 hover:text-red-600 rounded-lg transition-colors"
                                 >-</button>
                                 <button 
                                   onClick={() => updateInventoryStock(item.id, 1)}
                                   className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-green-100 hover:text-green-600 rounded-lg transition-colors"
                                 >+</button>
                                 <button 
                                   onClick={() => {
                                      const amount = parseInt(prompt(`Add bulk stock to ${item.name}:`, '10') || '0');
                                      if(!isNaN(amount) && amount !== 0) {
                                         updateInventoryStock(item.id, amount);
                                      }
                                   }}
                                   className="text-xs text-[var(--color-brand-primary)] font-medium underline"
                                 >Bulk +/-</button>
                              </div>
                           </td>
                           <td className="p-4">
                              <div className="flex gap-2">
                                 <button 
                                   onClick={() => handleOpenModal(item)}
                                   className="p-2 text-gray-400 hover:text-blue-600 transition-colors rounded-lg hover:bg-blue-50"
                                   title="Edit item"
                                 >
                                   <Edit2 size={16} />
                                 </button>
                                 <button 
                                   onClick={() => setItemToDelete(item)}
                                   className="p-2 text-gray-400 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50"
                                   title="Delete item"
                                 >
                                   <Trash2 size={16} />
                                 </button>
                              </div>
                           </td>
                         </>
                       )}
                     </tr>
                   );
                })}
                {filteredInventory.length === 0 && (
                  <tr>
                    <td colSpan={isAdmin ? 7 : 5} className="p-8 text-center text-gray-400">
                       No inventory items found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="flex-1 overflow-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex flex-col gap-4">
               <h3 className="text-lg font-bold text-gray-900">Create New Category</h3>
               <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category Name</label>
                    <input 
                      type="text" 
                      value={newInventoryCategoryName}
                      onChange={(e) => setNewInventoryCategoryName(e.target.value)}
                      placeholder="e.g. Spices"
                      className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none transition-all"
                    />
                  </div>
                  <button 
                    onClick={() => {
                      if (newInventoryCategoryName.trim()) {
                        addInventoryCategory(newInventoryCategoryName.trim());
                        setNewInventoryCategoryName('');
                      }
                    }}
                    className="w-full py-2 bg-[var(--color-brand-primary)] text-white rounded-lg font-bold hover:bg-green-700 transition-colors shadow-sm"
                  >
                    Add Category
                  </button>
               </div>
            </div>

            <div className="md:col-span-1 lg:col-span-2">
               <h3 className="text-lg font-bold text-gray-900 mb-4">Existing Categories</h3>
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {inventoryCategories.map(cat => (
                    <div key={cat} className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm group hover:border-red-100 transition-all">
                       <div>
                          <span className="font-semibold text-gray-900">{cat}</span>
                          <p className="text-xs text-gray-400">
                             {inventory.filter(i => i.category === cat).length} items
                          </p>
                       </div>
                       <button 
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete the category "${cat}"?`)) {
                               deleteInventoryCategory(cat);
                            }
                          }}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                       >
                          <Trash2 size={16} />
                       </button>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-4">{editingItem ? 'Edit Item' : 'Add Item'}</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none"
                  value={formData.name || ''}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select 
                    className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none"
                    value={formData.category || inventoryCategories[0]}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                  >
                    {inventoryCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price/Cost ({settings.currency})</label>
                  <input 
                    type="number" 
                    step="0.01"
                    min="0"
                    className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none"
                    value={formData.price || ''}
                    onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock Level</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none"
                    value={formData.stock || 0}
                    onChange={e => setFormData({ ...formData, stock: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Low Stock Level</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none"
                    value={formData.lowStockLevel || 0}
                    onChange={e => setFormData({ ...formData, lowStockLevel: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Unit (e.g. pcs, kg, boxes)</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none"
                  value={formData.unit || ''}
                  onChange={e => setFormData({ ...formData, unit: e.target.value })}
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-[var(--color-brand-primary)] text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
                >
                  {editingItem ? 'Save Changes' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h2 className="text-xl font-bold mb-2 text-gray-900">Confirm Deletion</h2>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete <span className="font-bold text-gray-900">"{itemToDelete.name}"</span>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setItemToDelete(null)}
                className="flex-1 py-2.5 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-bold transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteItem}
                className="flex-1 py-2.5 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all shadow-md shadow-red-200"
              >
                Yes, Delete Inventory Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={cn(
          "fixed bottom-6 right-6 z-[100] px-6 py-4 rounded-2xl shadow-2xl border animate-in slide-in-from-right-full duration-300",
          toast.type === 'success' ? "bg-white border-green-100 text-green-800" : "bg-white border-red-100 text-red-800"
        )}>
          <div className="flex items-center gap-3">
            <div className={cn(
              "w-2.5 h-2.5 rounded-full shrink-0",
              toast.type === 'success' ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" : "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"
            )} />
            <span className="text-sm font-bold tracking-tight">{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
