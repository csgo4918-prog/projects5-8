import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:3001/tasks';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('normal');

  // 1. GET — Загрузка всех задач при старте приложения
  useEffect(() => {
    axios.get(API_URL)
      .then((res) => {
        setTasks(res.data);
      })
      .catch((err) => console.error('Ошибка GET запроса:', err));
  }, []);

  // 2. POST — Создание новой задачи
  const handleAddTask = (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const nextId = tasks.length > 0 ? Math.max(...tasks.map(t => parseInt(t.id))) + 1 : 1;

    const newTask = {
      id: nextId.toString(),
      title,
      description,
      priority,
      completed: false
    };

    axios.post(API_URL, newTask)
      .then((res) => {
        setTasks([...tasks, res.data]); // Добавляем созданную задачу в UI
        setTitle('');
        setDescription('');
      })
      .catch((err) => console.error('Ошибка POST запроса:', err));
  };

  // 3. PATCH — Частичное обновление (переключение чекбокса completed)
  const handleToggleComplete = (id, currentStatus) => {
    axios.patch(`${API_URL}/${id}`, { completed: !currentStatus })
      .then((res) => {
        // Обновляем измененную задачу в стейте
        setTasks(tasks.map(task => task.id === id ? res.data : task));
      })
      .catch((err) => console.error('Ошибка PATCH запроса:', err));
  };

  // 4. DELETE — Удаление задачи с сервера
  const handleDeleteTask = (id) => {
    axios.delete(`${API_URL}/${id}`)
      .then(() => {
        // Удаляем из UI
        setTasks(tasks.filter(task => task.id !== id));
      })
      .catch((err) => console.error('Ошибка DELETE запроса:', err));
  };

  return (
    <div className="todo-container">
      <h2>My ToDo List (Axios + json-server)</h2>

      {/* Список задач */}
      <div className="task-list">
        {tasks.map((task) => (
          <div key={task.id} className={`task-card ${task.completed ? 'completed' : ''}`}>
            <div>
              <span className={`badge ${task.priority}`}>{task.priority}</span>
              <h3>№{task.id} {task.title}</h3>
              <p>{task.description}</p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => handleToggleComplete(task.id, task.completed)}>
                {task.completed ? 'Return' : 'Complete'}
              </button>
              <button className="btn-delete" onClick={() => handleDeleteTask(task.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Форма создания */}
      <form onSubmit={handleAddTask}>
        <h3>Добавить задачу</h3>
        <input 
          type="text" 
          placeholder="Название" 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
        />
        <input 
          type="text" 
          placeholder="Описание" 
          value={description} 
          onChange={(e) => setDescription(e.target.value)} 
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="normal">Normal</option>
          <option value="high">High</option>
        </select>
        <button type="submit" className="btn-add">Создать задачу</button>
      </form>
    </div>
  );
}

export default App;