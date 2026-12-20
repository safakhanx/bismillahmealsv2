import "dotenv/config"
import { connectDB } from './config/db.js';
import app from './app.js';

const port = process.env.PORT || 3001;

await connectDB();

app.listen(port, ()=>{
    console.log(`port number: ${port}`);
    
})