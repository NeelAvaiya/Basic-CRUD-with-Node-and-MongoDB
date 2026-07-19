import Crud from '../models/Crud.js';

export const createTodo = async(req, res, next) => { 
    const {title, Desc, done} = req.body;
    if (!title || !Desc ) return res.status(400).json({error: "title & Desc must be needed "});

    const newTodo = new Crud({
        title,
        Desc,
        done
    });

    try {
        await newTodo.save();
        res.status(201).json({message: "Todo created successfully", todo: newTodo});
    } catch (error) {
        res.status(500).json({error: "Failed to create todo"});
    }

}

export const updateTodo = async(req, res, next) => {
    const id = req.params.id;

    const todo = await Crud.findById(id);
    if(!todo) return res.status(404).json({error: "Todo not found"});

    const {title, Desc, done} = req.body;
    if (!title || !Desc ) return res.status(400).json({error: "title & Desc must be needed "});

    try {
        const updatedTodo = await Crud.findByIdAndUpdate(id, {title, Desc, done}, {returnDocument: 'after'});
        res.status(200).json({message: "Todo updated successfully", todo: updatedTodo});
    } catch (error) {
        res.status(500).json({error: "Failed to update todo"});
    }

}

export const deleteTodo = async(req, res, next) => {
    const id = req.params.id;

    const todo = await Crud.findById(id);
    if(!todo) return res.status(404).json({error: "Todo not found"});

    try {
        await Crud.findByIdAndDelete(id);
        res.status(200).json({message: "Todo deleted successfully"});
    } catch (error) {
        res.status(500).json({error: "Failed to delete todo"});
    }
}

export const getTodo = async(req, res, next) => {
    const id = req.params.id;

    const todo = await Crud.findById(id);
    if(!todo) return res.status(404).json({error: "Todo not found"});

    res.status(200).json({todo});
}

export const getAllTodos = async(req, res, next) => {
    try {
        const todos = await Crud.find();
        res.status(200).json({todos});
    } catch (error) {
        res.status(500).json({error: "Failed to fetch todos"});
    }
}