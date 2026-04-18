const express = require('express');
const pool = require('../config/database');
const auth = require('../middleware/auth');
const router = express.Router();

// 获取饮食推荐
router.get('/recommendation', auth, async (req, res) => {
  try {
    const { diagnosis } = req.query;
    
    if (!diagnosis) {
      return res.status(400).json({ error: '请提供诊断信息' });
    }
    
    // 尝试精确匹配
    let result = await pool.query(
      'SELECT * FROM diet_recommendations WHERE diagnosis = $1',
      [diagnosis]
    );
    
    // 如果没有精确匹配，尝试模糊匹配
    if (result.rows.length === 0) {
      result = await pool.query(
        'SELECT * FROM diet_recommendations WHERE $1 ILIKE \'%\' || diagnosis || \'%\'',
        [diagnosis]
      );
    }
    
    if (result.rows.length === 0) {
      // 返回通用建议
      return res.json({
        recommendation: {
          diagnosis: '通用建议',
          recommended_foods: ['均衡饮食', '新鲜蔬菜', '水果', '瘦肉', '鱼类', '全谷物', '充足饮水'],
          avoid_foods: ['过度油腻', '高盐食物', '过量甜食', '酒精', '过度加工食品'],
          additional_notes: '建议咨询专业营养师获取个性化饮食方案'
        }
      });
    }
    
    res.json({
      recommendation: result.rows[0]
    });
  } catch (error) {
    console.error('获取饮食推荐错误:', error);
    res.status(500).json({ error: '获取饮食推荐失败' });
  }
});

// 获取所有饮食推荐
router.get('/all', auth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM diet_recommendations ORDER BY diagnosis');
    res.json({ recommendations: result.rows });
  } catch (error) {
    console.error('获取饮食推荐列表错误:', error);
    res.status(500).json({ error: '获取饮食推荐列表失败' });
  }
});

module.exports = router;