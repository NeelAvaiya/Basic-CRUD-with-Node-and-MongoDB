import express from 'express';
import { createTodo, deleteTodo, getAllTodos, getTodo, updateTodo } from '../contoller/todo.middleware.js';

const route = express.Router();

route.post('/create', createTodo );

route.patch('/update/:id', updateTodo);

route.delete('/delete/:id', deleteTodo);

route.get('/get/:id', getTodo);

route.get('/get', getAllTodos);

export default route;