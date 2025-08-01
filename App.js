import dotenv from 'dotenv';
dotenv.config({ quiet: true });


import express from 'express';
const app=express();
import cors from 'cors';
import connectdb from './config/connectdb.js'
import StudentRoutes from './routes/StudentRoutes.js';
const PORT=process.env.PORT;
// cors policy
app.use(cors());

//database connection
const DATABASE_URL=process.env.DATABASE_URL

//json
app.use(express.json());


//Load Routes
 app.use("/Api/Student",StudentRoutes);


connectdb(DATABASE_URL);
app.listen(PORT,()=>{
    console.log(`server running at https://localhost: ${PORT}`)
})

