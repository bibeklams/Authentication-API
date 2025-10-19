const express=require('express');
const User = require('../models/user');
const router=express.Router();
const jwt=require('jsonwebtoken');
const bcrypt=require('bcrypt');

function isAuth(req,res,next){
  const token=req.headers['authorization']?.split(' ')[1];
  if(!token) return res.status(401).json({error:'Token Missing'});
  try{
    const decode=jwt.verify(token,process.env.JWT_SECRET);
    req.user=decode;
    next();
  }catch(err){
    res.status(401).json({error:'Invalid Token'});
  }
}

router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: "Email already registered" });

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({ username, email, password: hashed });

    // Return response
    res.status(201).json({ message: "User Created", userId: user._id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/login',async(req,res)=>{
  try{
    const {email,password}=req.body;
    const user=await User.findOne({email});
    if(!user) return res.status(401).json({message:"No data found"});
    const match=await bcrypt.compare(password,user.password);
    if(!match) return res.status(401).json({message:"Invalid Password"});
    const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'1h'});
    res.status(201).json({message:"Login Sucessful"});
  }catch(err){
    res.status(401).json({error:err.message});
  }
});

router.post('/logout',isAuth,(req,res)=>{
  res.clearCookie('token');
  res.json({message:"Logout Sucessful"})
});

module.exports=router;