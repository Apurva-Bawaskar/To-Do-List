import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import './index.css';

function App() {
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
      return JSON.parse(savedTasks);
    }
    return [];
  });

  const [filter, setFilter] = useState('All');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('Medium');
  const [isAdding, setIsAdding] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Editing state
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (newTaskTitle.trim() === '') return;
    
    const newTask = {
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      completed: false,
      priority: newTaskPriority
    };
    
    setTasks([...tasks, newTask]);
    setNewTaskTitle('');
    setNewTaskPriority('Medium');
    setIsAdding(false);
  };

  const handleToggleTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const handleDeleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const handleClearCompleted = () => {
    setTasks(tasks.filter(task => !task.completed));
  };

  const startEditing = (task) => {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
  };

  const saveEditing = () => {
    if (editingTaskId && editingTitle.trim() !== '') {
      setTasks(tasks.map(task => 
        task.id === editingTaskId ? { ...task, title: editingTitle.trim() } : task
      ));
    }
    setEditingTaskId(null);
    setEditingTitle('');
  };

  const handleEditKeyDown = (e) => {
    if (e.key === 'Enter') {
      saveEditing();
    } else if (e.key === 'Escape') {
      setEditingTaskId(null);
      setEditingTitle('');
    }
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    
    // Only allow drag drop if viewing "All" to avoid filtering bugs
    if (filter !== 'All') return;

    const sourceIndex = result.source.index;
    const destIndex = result.destination.index;

    const newTasks = Array.from(tasks);
    const [reorderedItem] = newTasks.splice(sourceIndex, 1);
    newTasks.splice(destIndex, 0, reorderedItem);

    setTasks(newTasks);
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'Active') return !task.completed;
    if (filter === 'Completed') return task.completed;
    return true;
  });

  const activeCount = tasks.filter(task => !task.completed).length;

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="logo-section">
          {/* Logo Icon */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 11 12 14 22 4"></polyline>
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
          </svg>
          TodoApp
        </div>
        <div className="nav-actions">
          <button className="btn-home">Home</button>
          <button 
            className="btn-icon" 
            aria-label="Settings"
            onClick={() => setIsSettingsOpen(true)}
          >
            {/* Settings Icon */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <h1 className="page-title">My Tasks</h1>
        <p className="page-subtitle">Stay organized and get things done</p>

        {/* Add Task Area */}
        {isAdding ? (
          <form className="add-task-form" onSubmit={handleAddTask}>
            <div className="input-group">
              <input 
                type="text" 
                className="task-input"
                placeholder="What needs to be done?"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                autoFocus
              />
              <select 
                className="priority-select"
                value={newTaskPriority}
                onChange={(e) => setNewTaskPriority(e.target.value)}
              >
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
              </select>
            </div>
            <div className="form-actions">
              <button 
                type="button" 
                className="btn-cancel"
                onClick={() => {
                  setIsAdding(false);
                  setNewTaskTitle('');
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn-submit">Add Task</button>
            </div>
          </form>
        ) : (
          <button className="btn-add-task" onClick={() => setIsAdding(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Add New Task
          </button>
        )}

        {/* Filters */}
        {tasks.length > 0 && (
          <div className="filters-container">
            {['All', 'Active', 'Completed'].map(f => (
              <button 
                key={f}
                className={`filter-btn ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        )}

        {/* Task List / Empty State */}
        {tasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks yet. Create one to get started!</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="empty-state">
            <p>No {filter.toLowerCase()} tasks found.</p>
          </div>
        ) : (
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="tasks-list" isDropDisabled={filter !== 'All'}>
              {(provided) => (
                <div 
                  className="task-list"
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                >
                  {filteredTasks.map((task, index) => (
                    <Draggable 
                      key={task.id} 
                      draggableId={task.id} 
                      index={index}
                      isDragDisabled={filter !== 'All'}
                    >
                      {(provided, snapshot) => (
                        <div 
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`task-item ${task.completed ? 'completed' : ''} ${snapshot.isDragging ? 'dragging' : ''}`}
                          onDoubleClick={() => {
                            if (!task.completed) startEditing(task);
                          }}
                        >
                          <button 
                            className="task-checkbox" 
                            onClick={() => handleToggleTask(task.id)}
                            aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
                          >
                            {task.completed && (
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12"></polyline>
                              </svg>
                            )}
                          </button>
                          
                          {editingTaskId === task.id ? (
                            <input 
                              type="text"
                              className="edit-input"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onBlur={saveEditing}
                              onKeyDown={handleEditKeyDown}
                              autoFocus
                            />
                          ) : (
                            <span className="task-title" title="Double click to edit">{task.title}</span>
                          )}

                          <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                            {task.priority}
                          </span>

                          <button 
                            className="btn-delete" 
                            onClick={() => handleDeleteTask(task.id)}
                            aria-label="Delete task"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6"></polyline>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                          </button>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        )}

        {/* Footer Actions */}
        {tasks.length > 0 && (
          <div className="footer-actions">
            <span className="task-counter">
              {activeCount} {activeCount === 1 ? 'item' : 'items'} left
            </span>
            {tasks.some(task => task.completed) && (
              <button 
                className="btn-clear-completed"
                onClick={handleClearCompleted}
              >
                Clear Completed
              </button>
            )}
          </div>
        )}

      </main>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="modal-overlay" onClick={() => setIsSettingsOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Settings</h2>
              <button className="btn-close-modal" onClick={() => setIsSettingsOpen(false)}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className="modal-body">
              <div className="setting-item danger-zone">
                <div>
                  <h3>Danger Zone</h3>
                  <p>Permanently delete all tasks and reset application state.</p>
                </div>
                <button 
                  className="btn-danger-action"
                  onClick={() => {
                    if (window.confirm("Are you sure? This action cannot be undone.")) {
                      setTasks([]);
                      setIsSettingsOpen(false);
                    }
                  }}
                >
                  Clear All Data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
