const express = require('express');
const pool = require('../config/database');
const auth = require('../middleware/auth');
const router = express.Router();

// 获取聊天历史
router.get('/:userId', auth, async (req, res) => {
  try {
    const userId = req.params.userId;
    
    // 验证权限：用户只能查看自己的聊天记录
    if (req.userId !== parseInt(userId) && req.userType !== 'doctor') {
      return res.status(403).json({ error: '权限不足' });
    }
    
    const result = await pool.query(
      'SELECT * FROM chat_messages WHERE user_id = $1 ORDER BY created_at ASC',
      [userId]
    );
    
    res.json({ messages: result.rows });
  } catch (error) {
    console.error('获取聊天历史错误:', error);
    res.status(500).json({ error: '获取聊天历史失败' });
  }
});

// 发送消息
router.post('/', auth, async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message || !message.trim()) {
      return res.status(400).json({ error: '消息不能为空' });
    }
    
    // 保存用户消息
    const userMessageResult = await pool.query(
      'INSERT INTO chat_messages (user_id, sender, message) VALUES ($1, $2, $3) RETURNING *',
      [req.userId, 'user', message]
    );
    
    // 生成AI回复（这里是简单模拟，实际可以接入真实AI）
    const aiResponse = generateAIResponse(message);
    
    // 保存AI消息
    const aiMessageResult = await pool.query(
      'INSERT INTO chat_messages (user_id, sender, message) VALUES ($1, $2, $3) RETURNING *',
      [req.userId, 'ai', aiResponse]
    );
    
    res.json({
      userMessage: userMessageResult.rows[0],
      aiMessage: aiMessageResult.rows[0]
    });
  } catch (error) {
    console.error('发送消息错误:', error);
    res.status(500).json({ error: '发送消息失败' });
  }
});

// 简单的AI回复生成函数
function generateAIResponse(userMessage) {
  const responses = [
    "感谢您描述症状。根据您提到的情况，我建议您注意休息，多饮水。如果症状持续或加重，请及时就医。",
    "我理解您的担心。这种症状可能有多种原因，建议您记录症状的变化，并考虑咨询专业医生。",
    "根据您的描述，这可能是常见的情况。建议您保持良好的生活习惯，如有需要可以进行相关检查。",
    "您的健康问题需要仔细评估。我建议您详细记录症状，并在方便时寻求医疗专业人士的建议。",
    "感谢您的信任。基于您的描述，建议您注意饮食和作息，如果症状持续，请不要犹豫寻求医疗帮助。"
  ];
  
  // 简单的关键词匹配
  const lowerMessage = userMessage.toLowerCase();
  if (lowerMessage.includes('头痛') || lowerMessage.includes('疼')) {
    return '对于疼痛症状，建议您先尝试休息。如果疼痛持续超过24小时或加剧，请及时就医检查。';
  } else if (lowerMessage.includes('发烧') || lowerMessage.includes('发热')) {
    return '发烧可能是身体在对抗感染。建议多喝水，注意休息。如果体温超过38.5°C或持续不退，请就医。';
  } else if (lowerMessage.includes('咳嗽')) {
    return '咳嗽可能是呼吸道感染的症状。建议保持室内空气流通，多喝温水。如有呼吸困难，请立即就医。';
  }
  
  return responses[Math.floor(Math.random() * responses.length)];
}

module.exports = router;