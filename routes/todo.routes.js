import express from 'express';
import { createTodo, deleteTodo, getAllTodos, getTodo, updateTodo } from '../contoller/todo.middleware.js';
import { authenticateUser, loginUser, signupUser } from '../contoller/auth.middleware.js';

const route = express.Router();

route.post('/create', authenticateUser, createTodo);

route.patch('/update/:id', authenticateUser, updateTodo);

route.delete('/delete/:id', authenticateUser, deleteTodo);

route.get('/get/:id', authenticateUser, getTodo);

route.get('/get', authenticateUser, getAllTodos);

route.post('/signup', signupUser);

route.post('/login', loginUser);

export default route;