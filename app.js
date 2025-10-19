const express=require('express');
const mongoose=require('mongoose');
const router = require('./router/router');
require('dotenv').config();
const port=process.env.PORT||3001;
const mongourl=process.env.MONGO_URL;

const app=express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

mongoose.connect(mongourl)
.then(()=>console.log('MongoDB is connected'))
.catch((err)=>console.log(err));

app.use('/api/user/',router);

app.listen(port,()=>{
  console.log(`server is connected to http://localhost:${port}`);
});