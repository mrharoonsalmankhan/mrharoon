import React, { useState, useEffect } from 'react';
import './App.css';

export default function App() {
  // 1. Persistent state via localStorage
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('app_items');
    return saved ? JSON.parse(saved) : [];
  });

  const [nameInput, setNameInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Edit Mode States
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    localStorage.setItem('app_items', JSON.stringify(items));
  }, [items]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Toggle Dark/Light Theme
  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  // Handle Add Item
  const handleAddItem = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;

    const newItem = {
      id: Date.now(),
      name: nameInput.trim(),
      category: categoryInput.trim() || 'General',
    };

    setItems([newItem, ...items]);
    setNameInput('');
    setCategoryInput('');
    showToast(`Added "${newItem.name}" successfully!`);
  };

  // Handle Delete Item
  const handleDeleteItem = (id) => {
    const itemToDelete = items.find((i) => i.id === id);
    setItems(items.filter((item) => item.id !== id));
    if (itemToDelete) showToast(`Deleted "${itemToDelete.name}"`);
  };

  // Start Edit Mode
  const handleStartEdit = (item) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditCategory(item.category);
  };

  // Save Edit Mode Changes
  const handleSaveEdit = (id) => {
    setItems(
      items.map((item) =>
        item.id === id
          ? { ...item, name: editName.trim(), category: editCategory.trim() || 'General' }
          : item
      )
    );
    setEditingId(null);
    showToast('Item updated!');
  };

  // Dynamic Category List for Filter Pills
  const categories = ['All', ...new Set(items.map((i) => i.category))];

  // Filtering Logic
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Sorting Logic
  const sortedItems = [...filteredItems].sort((a, b) => {
    if (sortBy === 'newest') return b.id - a.id;
    if (sortBy === 'oldest') return a.id - b.id;
    if (sortBy === 'alphabetical') return a.name.localeCompare(b.name);
    if (sortBy === 'category') return a.category.localeCompare(b.category);
    return 0;
  });

  return (
    <div className="app-container" data-theme={isDarkMode ? 'dark' : 'light'}>
      <div className="finder-card">
        {/* Header */}
        <div className="card-header">
          <div className="header-top">
            <h1 className="title">Items Finder</h1>
            <div className="header-actions">
              <span className="badge">{sortedItems.length} Available</span>
              <button className="theme-toggle-btn" onClick={toggleTheme}>
                {isDarkMode ? '☀️ Light' : '🌙 Dark'}
              </button>
            </div>
          </div>
          <p className="subtitle">Manage, edit, filter, and organize your item inventory</p>
        </div>

        {/* Add Item Form */}
        <form className="add-form" onSubmit={handleAddItem}>
          <input
            type="text"
            className="form-input"
            placeholder="Item name..."
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
          />
          <input
            type="text"
            className="form-input"
            placeholder="Place (Example:Drawer)"
            value={categoryInput}
            onChange={(e) => setCategoryInput(e.target.value)}
          />
          <button type="submit" className="add-btn">
            + Add Item
          </button>
        </form>

        {/* Search & Sort Controls */}
        <div className="controls-wrapper">
          <input
            type="text"
            className="search-input"
            placeholder="Search by name or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="alphabetical">Sort: Name (A-Z)</option>
            <option value="category">Sort: Category</option>
          </select>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 1 && (
          <div className="category-pills">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`pill-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Items List */}
        <ul className="items-list">
          {sortedItems.length > 0 ? (
            sortedItems.map((item) => (
              <li key={item.id} className="item-card">
                {editingId === item.id ? (
                  <div className="edit-mode-container">
                    <input
                      type="text"
                      className="edit-input"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                    />
                    <input
                      type="text"
                      className="edit-input"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                    />
                    <button
                      className="save-btn"
                      onClick={() => handleSaveEdit(item.id)}
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="item-info">
                      <span className="item-name">{item.name}</span>
                      <span className="item-category">{item.category}</span>
                    </div>
                    <div className="action-buttons">
                      <button
                        className="edit-btn"
                        onClick={() => handleStartEdit(item)}
                      >
                        Edit
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() => handleDeleteItem(item.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))
          ) : (
            <li className="empty-state">
              {items.length === 0
                ? 'Your inventory is empty. Add your first item above!'
                : 'No matching items found.'}
            </li>
          )}
        </ul>
      </div>

      {/* Toast Notification */}
      {toastMessage && <div className="toast-banner">{toastMessage}</div>}
    </div>
  );
}