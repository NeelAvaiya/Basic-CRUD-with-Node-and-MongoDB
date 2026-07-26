import React, { useEffect, useState } from "react";
import "./todo.css";
import { sendSocketRequest } from "../socket";

const isValidObjectId = (id) => typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);

export const Todo = () => {
  const [items, setItems] = useState([]);
  const [newTodo, setNewTodo] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  useEffect(() => {
    const loadTodos = async () => {
      try {
        const response = await sendSocketRequest("getAllTodos", { token: localStorage.getItem("todoAuthToken") });
        const todos = response?.payload?.todos ?? [];
        setItems(
          todos.map((todo) => ({
            id: todo._id,
            title: todo.title,
            Desc: todo.Desc,
            completed: todo.done,
          }))
        );
      } catch (error) {
        console.error("Load todos failed:", error);
      }
    };

    loadTodos();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();

    try {
      const res = await sendSocketRequest("createTodo", {
        title: newTodo,
        Desc: newTodo,
        done: false,
        token: localStorage.getItem("todoAuthToken"),
      });

      const created = res?.payload?.todo ?? res?.payload;
      setItems((prevItems) => [
        ...prevItems,
        {
          id: created?._id ?? created?.id ?? Date.now(),
          title: created?.title ?? newTodo,
          Desc: created?.Desc ?? newTodo,
          completed: created?.done ?? false,
        },
      ]);
      setNewTodo("");
    } catch (error) {
      console.error("Create todo failed:", error);
    }
  };

  const toggleCompleted = async (id) => {
    const item = items.find((item) => item.id === id);
    if (!item) return;

    const updatedData = {
      title: item.title,
      Desc: item.Desc || item.title,
      done: !item.completed,
    };

    if (!isValidObjectId(id)) {
      setItems(
        items.map((current) =>
          current.id === id ? { ...current, completed: !current.completed } : current
        )
      );
      return;
    }

    try {
      const res = await sendSocketRequest("updateTodo", {
        id,
        ...updatedData,
        token: localStorage.getItem("todoAuthToken"),
      });
      const updated = res?.payload?.todo ?? res?.payload;
      setItems(
        items.map((current) =>
          current.id === id
            ? {
                ...current,
                title: updated?.title ?? current.title,
                Desc: updated?.Desc ?? current.Desc,
                completed: updated?.done ?? !current.completed,
              }
            : current
        )
      );
    } catch (error) {
      console.error("Update todo failed:", error);
    }
  };

  const removeItem = async (id) => {
    if (!isValidObjectId(id)) {
      setItems(items.filter((item) => item.id !== id));
      return;
    }

    try {
      await sendSocketRequest("deleteTodo", { id, token: localStorage.getItem("todoAuthToken") });
      setItems(items.filter((item) => item.id !== id));
    } catch (error) {
      console.error("Delete todo failed:", error);
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditingText(item.title);
  };

  const saveEdit = async (id) => {
    const updatedData = {
      title: editingText,
      Desc: editingText,
      done: items.find((item) => item.id === id)?.completed ?? false,
    };

    if (!isValidObjectId(id)) {
      setItems(
        items.map((current) =>
          current.id === id ? { ...current, title: editingText, Desc: editingText } : current
        )
      );
      setEditingId(null);
      setEditingText("");
      return;
    }

    try {
      const res = await sendSocketRequest("updateTodo", {
        id,
        ...updatedData,
        token: localStorage.getItem("todoAuthToken"),
      });
      const updated = res?.payload?.todo ?? res?.payload;
      setItems(
        items.map((current) =>
          current.id === id
            ? {
                ...current,
                title: updated?.title ?? current.title,
                Desc: updated?.Desc ?? current.Desc,
                completed: updated?.done ?? current.completed,
              }
            : current
        )
      );
      setEditingId(null);
      setEditingText("");
    } catch (error) {
      console.error("Save todo failed:", error);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText("");
  };

  return (
    <div className="todo-page">
      <div className="todo-card">
        <header className="todo-header">
          <div>
            <p className="todo-label">Your Todo List</p>
            <h1>Manage tasks with ease</h1>
          </div>
          <span className="todo-badge">{items.length} items</span>
        </header>

        <form className="todo-form" onSubmit={handleAdd}>
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="Create a new Todo"
          />
          <button type="submit">Add Todo</button>
        </form>

        <div className="todo-list">
          {items.map((item) => (
            <div
              key={item.id}
              className={`todo-item ${item.completed ? "completed" : ""}`}
            >
              <label className="todo-item-label">
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => toggleCompleted(item.id)}
                />
                {editingId === item.id ? (
                  <input
                    className="todo-edit-input"
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    autoFocus
                    onFocus={(e) => e.target.select()}
                  />
                ) : (
                  <span>{item.title}</span>
                )}
              </label>
              <div className="todo-item-actions">
                {editingId === item.id ? (
                  <>
                    <button type="button" className="todo-save" onClick={() => saveEdit(item.id)}>
                      Save
                    </button>
                    <button type="button" className="todo-cancel" onClick={cancelEdit}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" className="todo-edit" onClick={() => startEdit(item)}>
                      Edit
                    </button>
                    <button type="button" className="todo-remove" onClick={() => removeItem(item.id)}>
                      Remove
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
