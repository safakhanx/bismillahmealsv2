import "dotenv/config"
import express, {type Express, type Request, type Response} from 'express';
import router from './routes/index.js';
import { connectDB } from './config/db.js';
import app from './app.js';

const port = process.env.PORT || 3001;

await connectDB();

router.get("/health-check", (req, res)=>{
    res.send("all good here!");
})

app.listen(port, ()=>{
    console.log(`port number: ${port}`);
    
})