import React, { useState, useEffect } from 'react';
import './App.css';

export default function App() {
  // Main items list
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('app_items');
    return saved ? JSON.parse(saved) : [];
  });

  // Recycle Bin list
  const [trash, setTrash] = useState(() => {
    const savedTrash = localStorage.getItem('app_trash');
    return savedTrash ? JSON.parse(savedTrash) : [];
  });

  // Navigation: 'notes' or 'trash'
  const [activeTab, setActiveTab] = useState('notes');

  // Modal / Inputs
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('');

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Edit Mode
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');

  // Toast Banner
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    localStorage.setItem('app_items', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('app_trash', JSON.stringify(trash));
  }, [trash]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const formatTimestamp = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Add Item
  const handleAddItem = (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;

    const now = new Date().toISOString();
    const newItem = {
      id: Date.now(),
      name: nameInput.trim(),
      category: categoryInput.trim() || 'General',
      createdAt: now,
      updatedAt: now,
    };

    setItems([newItem, ...items]);
    setNameInput('');
    setCategoryInput('');
    setIsModalOpen(false);
    showToast(`Note added!`);
  };

  // Move to Recycle Bin
  const handleMoveToTrash = (item) => {
    setItems(items.filter((i) => i.id !== item.id));
    setTrash([{ ...item, deletedAt: new Date().toISOString() }, ...trash]);
    showToast(`Moved to Recycle Bin`);
  };

  // Restore from Trash
  const handleRestore = (item) => {
    setTrash(trash.filter((i) => i.id !== item.id));
    setItems([{ ...item, updatedAt: new Date().toISOString() }, ...items]);
    showToast(`Restored successfully`);
  };

  // Permanently Delete
  const handlePermanentDelete = (id) => {
    setTrash(trash.filter((i) => i.id !== id));
    showToast(`Permanently deleted`);
  };

  // Empty Trash
  const handleEmptyTrash = () => {
    setTrash([]);
    showToast(`Recycle Bin cleared`);
  };

  // Edit Handlers
  const handleStartEdit = (item) => {
    setEditingId(item.id);
    setEditName(item.name);
    setEditCategory(item.category);
  };

  const handleSaveEdit = (id) => {
    const now = new Date().toISOString();
    setItems(
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              name: editName.trim(),
              category: editCategory.trim() || 'General',
              updatedAt: now,
            }
          : item
      )
    );
    setEditingId(null);
    showToast('Updated successfully!');
  };

  // Categories Filter List
  const categories = ['All', ...new Set(items.map((i) => i.category))];

  // Filtering
  const activeList = activeTab === 'notes' ? items : trash;
  const filteredItems = activeList.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="app-viewport" data-theme={isDarkMode ? 'dark' : 'light'}>
      {/* Mobile Top Navigation Bar */}
      <header className="mobile-header">
        <div className="header-title-row">
          <h1 className="app-title">
            {activeTab === 'notes' ? 'My Notes' : 'Recycle Bin'}
          </h1>
          <div className="header-actions">
            <button
              className="icon-btn"
              onClick={() => setIsDarkMode(!isDarkMode)}
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="tab-bar">
          <button
            className={`tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
            onClick={() => setActiveTab('notes')}
          >
            Notes ({items.length})
          </button>
          <button
            className={`tab-btn ${activeTab === 'trash' ? 'active' : ''}`}
            onClick={() => setActiveTab('trash')}
          >
            🗑️ Bin ({trash.length})
          </button>
        </div>

        {/* Search Bar */}
        <div className="search-bar-container">
          <input
            type="text"
            className="mobile-search-input"
            placeholder={
              activeTab === 'notes'
                ? 'Search notes or tags...'
                : 'Search deleted notes...'
            }
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Category Pills */}
        {activeTab === 'notes' && categories.length > 1 && (
          <div className="category-scroll">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`category-pill ${
                  selectedCategory === cat ? 'active' : ''
                }`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'trash' && trash.length > 0 && (
          <div className="trash-actions-row">
            <button className="empty-trash-btn" onClick={handleEmptyTrash}>
              Empty Recycle Bin
            </button>
          </div>
        )}
      </header>

      {/* Main Scrollable Notes Container */}
      <main className="notes-container">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => (
            <div key={item.id} className="note-card">
              {editingId === item.id ? (
                <div className="inline-edit-box">
                  <input
                    type="text"
                    className="edit-field"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                  <input
                    type="text"
                    className="edit-field"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                  />
                  <div className="edit-btn-group">
                    <button
                      className="save-action-btn"
                      onClick={() => handleSaveEdit(item.id)}
                    >
                      Save
                    </button>
                    <button
                      className="cancel-action-btn"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="note-main-content">
                    <div className="note-header-line">
                      <span className="note-title">{item.name}</span>
                      <span className="note-tag">{item.category}</span>
                    </div>

                    {/* Timestamp Details */}
                    <div className="timestamp-badge">
                      {activeTab === 'notes' ? (
                        <span>
                          {item.createdAt === item.updatedAt
                            ? `Created: ${formatTimestamp(item.createdAt)}`
                            : `Edited: ${formatTimestamp(item.updatedAt)}`}
                        </span>
                      ) : (
                        <span>Deleted: {formatTimestamp(item.deletedAt)}</span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="note-actions">
                    {activeTab === 'notes' ? (
                      <>
                        <button
                          className="action-icon-btn edit-tint"
                          onClick={() => handleStartEdit(item)}
                        >
                          ✏️
                        </button>
                        <button
                          className="action-icon-btn delete-tint"
                          onClick={() => handleMoveToTrash(item)}
                        >
                          🗑️
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="restore-btn"
                          onClick={() => handleRestore(item)}
                        >
                          Restore
                        </button>
                        <button
                          className="action-icon-btn delete-tint"
                          onClick={() => handlePermanentDelete(item.id)}
                        >
                          ✖
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          ))
        ) : (
          <div className="empty-state">
            {activeTab === 'notes'
              ? 'No notes yet. Tap + to add one!'
              : 'Recycle Bin is empty.'}
          </div>
        )}
      </main>

      {/* Floating Action Button (+ Button) */}
      {activeTab === 'notes' && (
        <button className="fab-btn" onClick={() => setIsModalOpen(true)}>
          +
        </button>
      )}

      {/* Mobile Add Note Modal Drawer */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle"></div>
            <h2 className="modal-title">New Note</h2>
            <form onSubmit={handleAddItem}>
              <div className="form-group">
                <label>Title / Note</label>
                <input
                  type="text"
                  className="modal-input"
                  placeholder="Enter title..."
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label>Category / Tag</label>
                <input
                  type="text"
                  className="modal-input"
                  placeholder="e.g. Work, Personal, Places..."
                  value={categoryInput}
                  onChange={(e) => setCategoryInput(e.target.value)}
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && <div className="mobile-toast">{toastMessage}</div>}
    </div>
  );
}