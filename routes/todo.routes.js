import express from 'express';
import { createTodo, deleteTodo, getAllTodos, getTodo, updateTodo } from '../contoller/todo.middleware.js';
import { signupUser } from '../contoller/auth.middleware.js';

const route = express.Router();

route.post('/create', createTodo );

route.patch('/update/:id', updateTodo);

route.delete('/delete/:id', deleteTodo);

route.get('/get/:id', getTodo);

route.get('/get', getAllTodos);

route.get('signup', signupUser)

export default route;