const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');
const router = express.Router();

// 注册
router.post('/register', async (req, res) => {
  try {
    const { email, password, userType, name } = req.body;
    
    // 验证必填字段
    if (!email || !password || !userType) {
      return res.status(400).json({ error: '请填写所有必填字段' });
    }
    
    // 检查用户是否已存在
    const userExists = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );
    
    if (userExists.rows.length > 0) {
      return res.status(400).json({ error: '该邮箱已被注册' });
    }
    
    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // 创建用户
    const result = await pool.query(
      'INSERT INTO users (email, password, user_type, name) VALUES ($1, $2, $3, $4) RETURNING id, email, user_type, name',
      [email, hashedPassword, userType, name || email.split('@')[0]]
    );
    
    const user = result.rows[0];
    
    // 生成JWT token
    const token = jwt.sign(
      { userId: user.id, userType: user.user_type },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.status(201).json({
      message: '注册成功',
      token,
      user: {
        id: user.id,
        email: user.email,
        userType: user.user_type,
        name: user.name
      }
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({ error: '注册失败，请重试' });
  }
});

// 登录
router.post('/login', async (req, res) => {
  try {
    const { email, password, userType } = req.body;
    
    // 验证必填字段
    if (!email || !password || !userType) {
      return res.status(400).json({ error: '请填写所有字段' });
    }
    
    // 查找用户
    const result = await pool.query(
      'SELECT id, email, password, user_type, name FROM users WHERE email = $1 AND user_type = $2',
      [email, userType]
    );
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: '邮箱或密码错误，或用户类型不匹配' });
    }
    
    const user = result.rows[0];
    
    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: '邮箱或密码错误' });
    }
    
    // 生成JWT token
    const token = jwt.sign(
      { userId: user.id, userType: user.user_type },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.json({
      message: '登录成功',
      token,
      user: {
        id: user.id,
        email: user.email,
        userType: user.user_type,
        name: user.name
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ error: '登录失败，请重试' });
  }
});

module.exports = router;