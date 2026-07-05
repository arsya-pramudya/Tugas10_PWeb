import { useState, useEffect, useCallback } from 'react';
import api from '../api/axiosInstance';

function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('low');
  const [dueDate, setDueDate] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);

  const fetchTodos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // ⬇️ HAPUS BARIS INI SETELAH SCREENSHOT SPINNER
      await new Promise((resolve) => setTimeout(resolve, 3000));

      const response = await api.get('/api/v1/todos');
      setTodos(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Gagal mengambil data. Pastikan backend berjalan.'
      );
      setTodos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      setFormLoading(true);
      setFormError(null);

      const response = await api.post('/api/v1/todos', {
        title: title.trim(),
        priority,
        dueDate: dueDate || undefined,
      });

      setTodos((prev) => [...prev, response.data]);
      setTitle('');
      setPriority('low');
      setDueDate('');
    } catch (err) {
      const msg = err.response?.data?.message;
      setFormError(
        Array.isArray(msg) ? msg.join(', ') : msg || 'Gagal menambah todo'
      );
    } finally {
      setFormLoading(false);
    }
  };

  const handleToggle = async (todo) => {
    try {
      const response = await api.put(`/api/v1/todos/${todo.id}`, {
        completed: !todo.completed,
      });
      setTodos((prev) =>
        prev.map((t) => (t.id === todo.id ? response.data : t))
      );
    } catch (err) {
      alert('Gagal mengupdate todo.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/v1/todos/${id}`);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      alert('Gagal menghapus todo.');
    }
  };

  const filteredTodos = todos.filter((todo) => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const priorityColor = {
    low: '#28a745',
    medium: '#ffc107',
    high: '#dc3545',
  };

  if (loading) {
    return (
      <div style={styles.center}>
        <div style={styles.spinner}></div>
        <p>Memuat data todo...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.center}>
        <h2>⚠️ Terjadi Error</h2>
        <p style={{ color: '#dc3545' }}>{error}</p>
        <button onClick={fetchTodos} style={styles.btnPrimary}>
          🔄 Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>📝 Todo App</h1>

      <div style={styles.card}>
        <h2 style={{ marginTop: 0 }}>Tambah Todo Baru</h2>
        <form onSubmit={handleAdd}>
          <input
            type="text"
            placeholder="Judul todo..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={styles.input}
            required
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            style={styles.input}
          >
            <option value="low">🟢 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🔴 High</option>
          </select>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            style={styles.input}
          />
          {formError && (
            <p style={styles.errorText}>⚠️ {formError}</p>
          )}
          <button
            type="submit"
            style={styles.btnPrimary}
            disabled={formLoading}
          >
            {formLoading ? '⏳ Menambahkan...' : '➕ Tambah Todo'}
          </button>
        </form>
      </div>

      <div style={styles.filterRow}>
        {['all', 'active', 'completed'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={filter === f ? styles.btnActive : styles.btnFilter}
          >
            {f === 'all' && `Semua (${todos.length})`}
            {f === 'active' && `Aktif (${todos.filter((t) => !t.completed).length})`}
            {f === 'completed' && `Selesai (${todos.filter((t) => t.completed).length})`}
          </button>
        ))}
        <button onClick={fetchTodos} style={styles.btnRefresh}>
          🔄 Refresh
        </button>
      </div>

      {filteredTodos.length === 0 ? (
        <p style={styles.empty}>Tidak ada todo untuk kategori ini.</p>
      ) : (
        filteredTodos.map((todo) => (
          <div
            key={todo.id}
            style={{ ...styles.todoItem, opacity: todo.completed ? 0.6 : 1 }}
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => handleToggle(todo)}
              style={styles.checkbox}
            />
            <div style={styles.todoInfo}>
              <span
                style={{
                  ...styles.todoTitle,
                  textDecoration: todo.completed ? 'line-through' : 'none',
                }}
              >
                {todo.title}
              </span>
              <div style={styles.badgeRow}>
                <span
                  style={{
                    ...styles.badge,
                    backgroundColor: priorityColor[todo.priority],
                  }}
                >
                  {todo.priority}
                </span>
                {todo.dueDate && (
                  <span style={styles.dueDate}>📅 {todo.dueDate}</span>
                )}
              </div>
            </div>
            <button
              onClick={() => handleDelete(todo.id)}
              style={styles.btnDelete}
            >
              🗑️
            </button>
          </div>
        ))
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '680px',
    margin: '0 auto',
    padding: '24px 16px',
    fontFamily: 'Arial, sans-serif',
  },
  heading: {
    textAlign: 'center',
    marginBottom: '24px',
  },
  card: {
    backgroundColor: '#f8f9fa',
    padding: '20px',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    marginBottom: '20px',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    marginBottom: '10px',
    border: '1px solid #ccc',
    borderRadius: '6px',
    fontSize: '15px',
    boxSizing: 'border-box',
  },
  btnPrimary: {
    width: '100%',
    padding: '11px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '15px',
  },
  filterRow: {
    display: 'flex',
    gap: '8px',
    marginBottom: '16px',
    flexWrap: 'wrap',
  },
  btnFilter: {
    padding: '8px 14px',
    backgroundColor: '#e9ecef',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  btnActive: {
    padding: '8px 14px',
    backgroundColor: '#007bff',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  btnRefresh: {
    padding: '8px 14px',
    backgroundColor: '#28a745',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
    marginLeft: 'auto',
  },
  todoItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '14px',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
    marginBottom: '10px',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
    flexShrink: 0,
  },
  todoInfo: {
    flex: 1,
    minWidth: 0,
  },
  todoTitle: {
    fontSize: '16px',
    fontWeight: '500',
    color: '#333',
    display: 'block',
    marginBottom: '4px',
  },
  badgeRow: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  badge: {
    color: 'white',
    fontSize: '11px',
    padding: '2px 8px',
    borderRadius: '10px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  dueDate: {
    fontSize: '12px',
    color: '#888',
  },
  btnDelete: {
    padding: '6px 10px',
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '15px',
    flexShrink: 0,
  },
  center: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    textAlign: 'center',
    padding: '20px',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #007bff',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '12px',
  },
  errorText: {
    color: '#dc3545',
    fontSize: '14px',
    marginBottom: '8px',
  },
  empty: {
    textAlign: 'center',
    color: '#888',
    padding: '40px 0',
  },
};

const styleEl = document.createElement('style');
styleEl.textContent = `@keyframes spin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }`;
document.head.appendChild(styleEl);

export default TodoApp;