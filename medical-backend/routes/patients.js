const express = require('express');
const pool = require('../config/database');
const auth = require('../middleware/auth');
const router = express.Router();

// 获取所有患者 (仅医生)
router.get('/', auth, async (req, res) => {
  try {
    if (req.userType !== 'doctor') {
      return res.status(403).json({ error: '权限不足' });
    }
    
    const result = await pool.query(
      'SELECT * FROM patients WHERE doctor_id = $1 ORDER BY created_at DESC',
      [req.userId]
    );
    
    res.json({ patients: result.rows });
  } catch (error) {
    console.error('获取患者列表错误:', error);
    res.status(500).json({ error: '获取患者列表失败' });
  }
});

// 添加新患者
router.post('/', auth, async (req, res) => {
  try {
    if (req.userType !== 'doctor') {
      return res.status(403).json({ error: '权限不足' });
    }
    
    const {
      name, age, gender, phone, address,
      diagnosis, symptoms, allergies, medications, notes
    } = req.body;
    
    // 验证必填字段
    if (!name || !age || !diagnosis) {
      return res.status(400).json({ error: '请填写必要信息：姓名、年龄、诊断' });
    }
    
    const result = await pool.query(
      `INSERT INTO patients 
       (doctor_id, name, age, gender, phone, address, diagnosis, symptoms, allergies, medications, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [req.userId, name, age, gender, phone, address, diagnosis, symptoms, allergies, medications, notes]
    );
    
    res.status(201).json({
      message: '患者添加成功',
      patient: result.rows[0]
    });
  } catch (error) {
    console.error('添加患者错误:', error);
    res.status(500).json({ error: '添加患者失败' });
  }
});

// 更新患者信息
router.put('/:id', auth, async (req, res) => {
  try {
    if (req.userType !== 'doctor') {
      return res.status(403).json({ error: '权限不足' });
    }
    
    const patientId = req.params.id;
    const {
      name, age, gender, phone, address,
      diagnosis, symptoms, allergies, medications, notes
    } = req.body;
    
    const result = await pool.query(
      `UPDATE patients 
       SET name=$1, age=$2, gender=$3, phone=$4, address=$5, 
           diagnosis=$6, symptoms=$7, allergies=$8, medications=$9, notes=$10,
           updated_at=CURRENT_TIMESTAMP
       WHERE id=$11 AND doctor_id=$12
       RETURNING *`,
      [name, age, gender, phone, address, diagnosis, symptoms, allergies, medications, notes, patientId, req.userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '患者不存在或无权限修改' });
    }
    
    res.json({
      message: '患者信息更新成功',
      patient: result.rows[0]
    });
  } catch (error) {
    console.error('更新患者错误:', error);
    res.status(500).json({ error: '更新患者失败' });
  }
});

// 删除患者
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.userType !== 'doctor') {
      return res.status(403).json({ error: '权限不足' });
    }
    
    const patientId = req.params.id;
    
    const result = await pool.query(
      'DELETE FROM patients WHERE id = $1 AND doctor_id = $2 RETURNING *',
      [patientId, req.userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: '患者不存在或无权限删除' });
    }
    
    res.json({ message: '患者删除成功' });
  } catch (error) {
    console.error('删除患者错误:', error);
    res.status(500).json({ error: '删除患者失败' });
  }
});

module.exports = router;