import { useStore, MenuItem } from '../store';
import { Search, Plus, Edit2, Trash2, Settings as SettingsIcon } from 'lucide-react';
import React, { useState } from 'react';
import { cn } from '../lib/utils';

export default function MenuManagement() {
  const menuItems = useStore(state => state.menuItems);
  const inventory = useStore(state => state.inventory);
  const settings = useStore(state => state.settings);
  const addMenuItem = useStore(state => state.addMenuItem);
  const updateMenuItem = useStore(state => state.updateMenuItem);
  const deleteMenuItem = useStore(state => state.deleteMenuItem);
  
  const categories = useStore(state => state.categories);
  const addCategory = useStore(state => state.addCategory);
  const deleteCategory = useStore(state => state.deleteCategory);
  
  const cart = useStore(state => state.cart);
  const currentStaff = useStore(state => state.currentStaff);
  const isAdmin = currentStaff?.role === 'Admin';

  const [selectedCategory, setSelectedCategory] = useState<string>(categories[0] || '');
  const [showCategoriesManagement, setShowCategoriesManagement] = useState(false);
  const [search, setSearch] = useState('');
  
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  
  const [formData, setFormData] = useState<Partial<MenuItem>>({
    name: '',
    category: categories[0] || '',
    price: 0,
    availability: 'Available',
    inventoryItemId: ''
  });

  const [newCategoryName, setNewCategoryName] = useState('');

  const [itemToDelete, setItemToDelete] = useState<MenuItem | null>(null);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Update formData category if it becomes empty or when category list changes
  React.useEffect(() => {
    if (!formData.category && categories.length > 0) {
      setFormData(prev => ({ ...prev, category: categories[0] }));
    }
    if (!selectedCategory && categories.length > 0) {
      setSelectedCategory(categories[0]);
    }
  }, [categories, formData.category, selectedCategory]);

  const handleOpenItemModal = (item?: MenuItem) => {
    if (item) {
      setEditingItem(item);
      setFormData(item);
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        category: selectedCategory || categories[0] || '',
        price: 0,
        availability: 'Available',
        inventoryItemId: ''
      });
    }
    setShowItemModal(true);
  };

  const handleInventorySelect = (id: string) => {
    const invItem = inventory.find(i => i.id === id);
    if (invItem) {
      setFormData(prev => ({
        ...prev,
        inventoryItemId: id,
        name: prev.name || invItem.name,
        price: (prev.price === 0 || !prev.price) ? (invItem.price || 0) : prev.price
      }));
    } else {
      setFormData(prev => ({ ...prev, inventoryItemId: '' }));
    }
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    let finalAvailability = formData.availability as MenuItem['availability'];
    
    // If linked to inventory, override availability based on stock
    if (formData.inventoryItemId) {
      const invItem = inventory.find(i => i.id === formData.inventoryItemId);
      if (invItem) {
        if (invItem.stock <= 0) finalAvailability = 'Sold Out';
        else if (invItem.stock <= invItem.lowStockLevel) finalAvailability = 'Low Stock';
        else finalAvailability = 'Available';
      }
    }

    const itemData = {
      ...formData,
      price: Number(formData.price),
      availability: finalAvailability
    };

    if (editingItem) {
      updateMenuItem(editingItem.id, itemData);
      showToast('Menu item updated successfully');
    } else {
      addMenuItem({
        id: Math.random().toString(36).substring(7),
        name: itemData.name!,
        category: itemData.category!,
        price: itemData.price,
        availability: itemData.availability,
        inventoryItemId: itemData.inventoryItemId
      });
      showToast('Menu item added successfully');
    }
    setShowItemModal(false);
  };

  const handleDeleteItem = () => {
    if (!itemToDelete) return;
    
    // Check if item is in cart
    const isInCart = cart.some(c => c.menuItem.id === itemToDelete.id);
    if (isInCart) {
      showToast('This item is currently in the order cart. Remove it from the cart before deleting.', 'error');
      setItemToDelete(null);
      return;
    }

    try {
      deleteMenuItem(itemToDelete.id);
      showToast('Menu item deleted successfully');
      setItemToDelete(null);
    } catch (error) {
      showToast('Unable to delete item. Please try again.', 'error');
    }
  };
  
  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-6 h-full flex flex-col bg-[var(--color-brand-background)]">
      <div className="flex justify-between items-center mb-6 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Menu Management</h1>
          <p className="text-sm text-gray-500">Manage your menu items and categories</p>
        </div>
        
        <div className="flex gap-4">
          {!showCategoriesManagement && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search items..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 ring-[var(--color-brand-primary)]/20 border-transparent transition-all w-64"
              />
            </div>
          )}
          <button 
            onClick={() => setShowCategoriesManagement(!showCategoriesManagement)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all border shadow-sm",
              showCategoriesManagement 
                ? "bg-gray-800 text-white border-gray-800" 
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            )}
            title={showCategoriesManagement ? "Back to Menu Items" : "Manage Categories"}
          >
             <SettingsIcon size={18} /> {showCategoriesManagement ? 'View Menu' : 'Manage Categories'}
          </button>
          {!showCategoriesManagement && (
            <button 
              onClick={() => handleOpenItemModal()}
              className="flex items-center gap-2 bg-[var(--color-brand-primary)] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors shadow-sm"
            >
               <Plus size={18} /> Add Item
            </button>
          )}
        </div>
      </div>

      {!showCategoriesManagement && (
        <div className="flex gap-2 mb-6 shrink-0 overflow-x-auto pb-2 no-scrollbar border-b border-gray-100">
          {categories.map(cat => (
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
          {categories.length === 0 && (
            <p className="text-sm text-gray-400 py-2">No categories found. Click "Manage Categories" to add one.</p>
          )}
        </div>
      )}

      {!showCategoriesManagement ? (
        <div className="flex-1 overflow-auto bg-white rounded-2xl shadow-sm border border-gray-100">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-100 sticky top-0 z-10">
              <tr>
                <th className="p-4 font-semibold text-sm text-gray-600">Item Name</th>
                <th className="p-4 font-semibold text-sm text-gray-600">Inventory Link</th>
                <th className="p-4 font-semibold text-sm text-gray-600">Category</th>
                <th className="p-4 font-semibold text-sm text-gray-600">Price</th>
                <th className="p-4 font-semibold text-sm text-gray-600">Availability</th>
                <th className="p-4 font-semibold text-sm text-gray-600 w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredItems.map(item => (
                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-4 font-medium text-gray-900">{item.name}</td>
                  <td className="p-4">
                    {item.inventoryItemId ? (
                      <div className="flex flex-col">
                        <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-md mb-1 inline-block w-fit">
                          {inventory.find(i => i.id === item.inventoryItemId)?.name || 'Unknown Item'}
                        </span>
                        {(() => {
                          const inv = inventory.find(i => i.id === item.inventoryItemId);
                          if (!inv) return null;
                          return (
                            <span className={cn(
                              "text-[10px] font-bold uppercase px-1.5 py-0.5 rounded",
                              inv.stock <= 0 ? "text-red-600 bg-red-50" : 
                              inv.stock <= inv.lowStockLevel ? "text-yellow-600 bg-yellow-50" : 
                              "text-green-600 bg-green-50"
                            )}>
                              Stock: {inv.stock} {inv.unit}
                            </span>
                          );
                        })()}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 italic">Not linked</span>
                    )}
                  </td>
                  <td className="p-4">
                     <span className="text-sm bg-gray-100 px-2 py-1 rounded-md text-gray-600">{item.category}</span>
                  </td>
                  <td className="p-4 font-semibold text-gray-900">
                    {settings.currency}{item.price.toFixed(2)}
                  </td>
                  <td className="p-4">
                    <span className={cn(
                      "text-xs font-semibold px-2 py-1 rounded-full border",
                      item.availability === 'Available' ? 'bg-green-50 border-green-200 text-green-700' :
                      item.availability === 'Low Stock' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' :
                      'bg-red-50 border-red-200 text-red-700'
                    )}>
                      {item.availability}
                    </span>
                  </td>
                  <td className="p-4">
                     <div className="flex gap-2">
                        <button 
                           onClick={() => handleOpenItemModal(item)}
                           className="p-2 text-gray-400 hover:text-blue-600 transition-colors rounded-lg hover:bg-blue-50"
                           title="Edit item"
                        >
                          <Edit2 size={16} />
                        </button>
                        {isAdmin && (
                          <button 
                            onClick={() => setItemToDelete(item)}
                            className="p-2 text-gray-400 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50"
                            title="Delete item"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                     </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="e.g. Desserts"
                      className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none transition-all"
                    />
                  </div>
                  <button 
                    onClick={() => {
                      if (newCategoryName.trim()) {
                        addCategory(newCategoryName.trim());
                        setNewCategoryName('');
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
                  {categories.map(cat => (
                    <div key={cat} className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm group hover:border-red-100 transition-all">
                       <div>
                          <span className="font-semibold text-gray-900">{cat}</span>
                          <p className="text-xs text-gray-400">
                             {menuItems.filter(i => i.category === cat).length} items
                          </p>
                       </div>
                       <button 
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete the category "${cat}"? This will not delete the menu items, they will remain in this category name.`)) {
                               deleteCategory(cat);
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

      {showItemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-4">{editingItem ? 'Edit Menu Item' : 'Add Menu Item'}</h2>
            <form onSubmit={handleSaveItem} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Link to Inventory Item (Optional)</label>
                <select 
                  className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none"
                  value={formData.inventoryItemId || ''}
                  onChange={e => handleInventorySelect(e.target.value)}
                >
                  <option value="">-- Not Linked --</option>
                  {inventory.map(item => (
                    <option key={item.id} value={item.id}>{item.name} ({item.stock} {item.unit})</option>
                  ))}
                </select>
                <p className="text-[10px] text-gray-400 mt-1">Linking an item allows automatic stock reduction on sales.</p>
              </div>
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
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                  >
                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price ({settings.currency})</label>
                  <input 
                    type="number" 
                    step="0.01"
                    required
                    min="0"
                    className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none"
                    value={formData.price || 0}
                    onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Availability</label>
                <select 
                  className="w-full px-4 py-2 bg-gray-50 border-none rounded-lg focus:ring-2 focus:ring-[var(--color-brand-primary)] outline-none"
                  value={formData.availability}
                  onChange={e => setFormData({ ...formData, availability: e.target.value as any })}
                >
                  <option value="Available">Available</option>
                  <option value="Low Stock">Low Stock</option>
                  <option value="Sold Out">Sold Out</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowItemModal(false)}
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
                Yes, Delete Item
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
