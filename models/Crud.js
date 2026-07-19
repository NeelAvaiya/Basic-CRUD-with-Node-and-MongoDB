import mongoose from "mongoose";

// crud schema

const crudSchema = new mongoose.Schema({
    title:{
        type:String,
        required: true
    },
    Desc: {
        type:String,
        required: true
    },
    done:{
        type: Boolean,
        requireed: true
    }
}, { timestamps: true });

const Crud = mongoose.model("Crud", crudSchema);

export default Crud;