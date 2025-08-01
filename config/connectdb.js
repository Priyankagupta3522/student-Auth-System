import mongoose  from "mongoose";
const connectdb=async(DATABASE_URL)=>{
    try{
        const db_option={
            dbName:"Student"
        }
        await mongoose.connect(DATABASE_URL,db_option);
        console.log("conneted succcessfully");
    }
    catch(error){
console.log(error)
    }
    }

    export default connectdb;