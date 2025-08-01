import mongoose from "mongoose";
const StudentSchema=mongoose.Schema({
    Name:{type:String,require:true,trim:true},
     RollNo :{type:String,require:true,trim:true},
      Email:{type:String,require:true,trim:true},
        Password:{type:String,require:true,trim:true},
        TermCondition:{type:Boolean,require:true}

})
        const StudentModel=mongoose.model('Student',StudentSchema)
        




export default StudentModel;
        