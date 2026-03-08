import { useState, useEffect, useRef } from 'react'
import { Plus, Trash2, Check, Circle, ListTodo, Star, Calendar, Filter } from 'lucide-react'
import './App.css'

interface Todo {
  id: string
  text: string
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  createdAt: number
}

type FilterType = 'all' | 'active' | 'completed'

function App() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem('todos')
    return saved ? JSON.parse(saved) : []
  })
  const [input, setInput] = useState('')
  const [filter, setFilter] = useState<FilterType>('all')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos))
  }, [todos])

  const addTodo = () => {
    const trimmed = input.trim()
    if (!trimmed) return
    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: trimmed,
      completed: false,
      priority,
      createdAt: Date.now(),
    }
    setTodos(prev => [newTodo, ...prev])
    setInput('')
    setPriority('medium')
    inputRef.current?.focus()
  }

  const toggleTodo = (id: string) => {
    setTodos(prev =>
      prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }

  const deleteTodo = (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id))
  }

  const clearCompleted = () => {
    setTodos(prev => prev.filter(t => !t.completed))
  }

  const filteredTodos = todos.filter(t => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  const activeCount = todos.filter(t => !t.completed).length
  const completedCount = todos.filter(t => t.completed).length

  const priorityColor = (p: string) => {
    if (p === 'high') return 'text-red-500'
    if (p === 'medium') return 'text-amber-500'
    return 'text-emerald-500'
  }

  const priorityBg = (p: string) => {
    if (p === 'high') return 'bg-red-50 border-red-200'
    if (p === 'medium') return 'bg-amber-50 border-amber-200'
    return 'bg-emerald-50 border-emerald-200'
  }

  const priorityLabel = (p: string) => {
    if (p === 'high') return 'High'
    if (p === 'medium') return 'Med'
    return 'Low'
  }

  const formatDate = (ts: number) => {
    const d = new Date(ts)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl">
              <ListTodo className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">My Tasks</h1>
              <p className="text-xs text-gray-500">
                {activeCount} remaining &middot; {completedCount} done
              </p>
            </div>
          </div>
          {completedCount > 0 && (
            <button
              onClick={clearCompleted}
              className="text-sm text-gray-400 hover:text-red-500 transition-colors"
            >
              Clear done
            </button>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Add Todo */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <div className="flex gap-3">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addTodo()}
              placeholder="What needs to be done?"
              className="flex-1 px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
            />
            <button
              onClick={addTodo}
              disabled={!input.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white px-5 py-3 rounded-xl transition-all flex items-center gap-2 font-medium text-sm shadow-sm"
            >
              <Plus size={18} />
              Add
            </button>
          </div>
          {/* Priority Selector */}
          <div className="flex items-center gap-2 mt-3">
            <Star size={14} className="text-gray-400" />
            <span className="text-xs text-gray-400">Priority:</span>
            {(['low', 'medium', 'high'] as const).map(p => (
              <button
                key={p}
                onClick={() => setPriority(p)}
                className={`text-xs px-3 py-1 rounded-full border transition-all ${
                  priority === p
                    ? `${priorityBg(p)} ${priorityColor(p)} font-semibold`
                    : 'bg-gray-50 border-gray-200 text-gray-400 hover:bg-gray-100'
                }`}
              >
                {priorityLabel(p)}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-gray-400" />
          {(['all', 'active', 'completed'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-sm px-4 py-1.5 rounded-full transition-all capitalize ${
                filter === f
                  ? 'bg-indigo-600 text-white font-medium shadow-sm'
                  : 'bg-white text-gray-500 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Todo List */}
        <div className="space-y-2">
          {filteredTodos.length === 0 && (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <ListTodo size={28} className="text-gray-400" />
              </div>
              <p className="text-gray-400 text-sm">
                {filter === 'all'
                  ? 'No tasks yet. Add one above!'
                  : filter === 'active'
                  ? 'No active tasks. Great job!'
                  : 'No completed tasks yet.'}
              </p>
            </div>
          )}
          {filteredTodos.map(todo => (
            <div
              key={todo.id}
              className={`group flex items-center gap-3 bg-white rounded-xl border p-4 transition-all hover:shadow-sm ${
                todo.completed ? 'border-gray-100 opacity-60' : 'border-gray-200'
              }`}
            >
              {/* Toggle */}
              <button
                onClick={() => toggleTodo(todo.id)}
                className="flex-shrink-0"
              >
                {todo.completed ? (
                  <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center">
                    <Check size={14} className="text-white" />
                  </div>
                ) : (
                  <Circle
                    size={24}
                    className="text-gray-300 hover:text-indigo-500 transition-colors"
                  />
                )}
              </button>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm ${
                    todo.completed
                      ? 'line-through text-gray-400'
                      : 'text-gray-800'
                  }`}
                >
                  {todo.text}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full border ${priorityBg(
                      todo.priority
                    )} ${priorityColor(todo.priority)}`}
                  >
                    {priorityLabel(todo.priority)}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <Calendar size={10} />
                    {formatDate(todo.createdAt)}
                  </span>
                </div>
              </div>

              {/* Delete */}
              <button
                onClick={() => deleteTodo(todo.id)}
                className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}

export default App
