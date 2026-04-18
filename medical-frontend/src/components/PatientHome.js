import React, { useState, useEffect, useRef, useCallback } from "react";
import { Bot, User, LogOut, UserCheck, Send, Home } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ApiService from '../services/api';


const PatientHome = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // 加载聊天历史记录
  const loadChatHistory = useCallback(async () => {
    if (!user?.id) {
      return;
    }

    try {
      setLoading(true);
      const response = await ApiService.getChatHistory(user.id);
      const formattedMessages = response.messages.map(msg => ({
        id: msg.id,
        sender: msg.sender,
        text: msg.message,
        timestamp: new Date(msg.created_at).toLocaleTimeString('zh-CN', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })
      }));
      setMessages(formattedMessages);
    } catch (error) {
      console.error('加载聊天记录失败:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user || user.userType !== 'patient') {
      navigate('/');
      return;
    }
    
    loadChatHistory();
  }, [user, navigate, loadChatHistory]);

  useEffect(() => {
    if (messagesEndRef?.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // 处理发送消息
  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: input.trim(),
      timestamp: new Date().toLocaleTimeString('zh-CN', { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input.trim();
    setInput('');
    setIsTyping(true);

    try {
      const response = await ApiService.sendMessage(currentInput);
      
      const aiMessage = {
        id: response.aiMessage.id,
        sender: 'ai',
        text: response.aiMessage.message,
        timestamp: new Date(response.aiMessage.created_at).toLocaleTimeString('zh-CN', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })
      };
      
      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    } catch (error) {
      console.error('发送消息失败:', error);
      setIsTyping(false);
      
      const errorMessage = {
        id: Date.now() + 1,
        sender: 'ai',
        text: '抱歉，我暂时无法回应。请稍后重试。',
        timestamp: new Date().toLocaleTimeString('zh-CN', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  // 处理退出登录
  const handleLogout = () => {
    if (window.confirm('确定要退出登录吗？')) {
      logout();
      navigate('/');
    }
  };

  // 返回首页
  const handleBackToHome = () => {
    if (window.confirm('确定要返回首页吗？当前对话记录将会保存。')) {
      navigate('/');
    }
  };

  if (!user) {
    return <div>加载中...</div>;
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #1e293b 0%, #1e40af 50%, #4338ca 100%)",
        display: "flex",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {/* 左侧边栏 */}
      <div
        style={{
          width: "256px",
          backgroundColor: "rgba(255, 255, 255, 0.1)",
          backdropFilter: "blur(10px)",
          borderRight: "1px solid rgba(255, 255, 255, 0.2)",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "1rem",
            borderBottom: "1px solid rgba(255, 255, 255, 0.2)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <User />
            <span style={{ color: "white", fontWeight: "600" }}>
              患者模式
            </span>
          </div>
        </div>

        <div style={{ padding: "1rem", flex: 1 }}>
          <div style={{ marginBottom: "1.5rem" }}>
            <div
              style={{
                color: "rgba(255, 255, 255, 0.7)",
                fontSize: "0.875rem",
                marginBottom: "0.5rem",
              }}
            >
              当前用户
            </div>
            <div
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.05)",
                borderRadius: "8px",
                padding: "0.75rem",
                color: "rgba(255, 255, 255, 0.8)",
                fontSize: "0.875rem",
                marginBottom: "1rem"
              }}
            >
              {user.name || user.email}
            </div>
            
            <div
              style={{
                color: "rgba(255, 255, 255, 0.7)",
                fontSize: "0.875rem",
                marginBottom: "0.5rem",
              }}
            >
              会话历史
            </div>
            <div
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.05)",
                borderRadius: "8px",
                padding: "0.75rem",
                color: "rgba(255, 255, 255, 0.6)",
                fontSize: "0.875rem",
              }}
            >
              当前会话 ({messages.length} 条消息)
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <button
              onClick={handleBackToHome}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.75rem",
                color: "rgba(255, 255, 255, 0.7)",
                backgroundColor: "transparent",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = "rgba(255, 255, 255, 0.1)";
                e.target.style.color = "white";
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = "transparent";
                e.target.style.color = "rgba(255, 255, 255, 0.7)";
              }}
            >
              <Home />
              <span>返回首页</span>
            </button>

            <button
              onClick={handleLogout}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.75rem",
                color: "rgba(255, 255, 255, 0.7)",
                backgroundColor: "transparent",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = "rgba(220, 38, 38, 0.2)";
                e.target.style.color = "#fca5a5";
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = "transparent";
                e.target.style.color = "rgba(255, 255, 255, 0.7)";
              }}
            >
              <LogOut />
              <span>退出登录</span>
            </button>
          </div>
        </div>
      </div>

      {/* 主聊天区域 */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* 头部 */}
        <div
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            backdropFilter: "blur(10px)",
            borderBottom: "1px solid rgba(255, 255, 255, 0.2)",
            padding: "1rem",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  background: "linear-gradient(135deg, #10b981 0%, #3b82f6 100%)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Bot size={24} color="white" />
              </div>
              <div>
                <h2
                  style={{
                    fontSize: "1.25rem",
                    fontWeight: "bold",
                    color: "white",
                    margin: 0,
                  }}
                >
                  医疗AI助手
                </h2>
                <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <div
                    style={{
                      width: "8px",
                      height: "8px",
                      backgroundColor: "#10b981",
                      borderRadius: "50%",
                    }}
                  ></div>
                  <span
                    style={{
                      color: "rgba(255, 255, 255, 0.7)",
                      fontSize: "0.875rem",
                    }}
                  >
                    在线
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span
                style={{
                  color: "rgba(255, 255, 255, 0.7)",
                  fontSize: "0.875rem",
                }}
              >
                患者模式
              </span>
              <UserCheck size={20} color="#10b981" />
            </div>
          </div>
        </div>

        {/* 消息区域 */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "1rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'rgba(255, 255, 255, 0.7)' }}>
              加载聊天记录中...
            </div>
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 0', margin: 'auto' }}>
              <Bot size={64} color="rgba(255, 255, 255, 0.5)" />
              <h3 style={{ fontSize: '1.25rem', color: 'rgba(255, 255, 255, 0.7)', marginBottom: '0.5rem', marginTop: '1rem' }}>
                开始对话
              </h3>
              <p style={{ color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                请描述您的症状或健康问题，我会为您提供专业建议
              </p>
            </div>
          ) : null}

          {messages.map((m) => (
            <div key={m.id} style={{ 
              display: 'flex',
              justifyContent: m.sender === 'user' ? 'flex-end' : 'flex-start'
            }}>
              <div style={{
                maxWidth: '70%',
                padding: '1rem',
                borderRadius: '16px',
                backgroundColor: m.sender === 'user' 
                  ? '#3b82f6'
                  : 'rgba(255, 255, 255, 0.1)',
                color: 'white',
                backdropFilter: m.sender === 'ai' ? 'blur(10px)' : 'none',
                border: m.sender === 'ai' ? '1px solid rgba(255, 255, 255, 0.2)' : 'none'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  {m.sender === "user" ? (
                    <User size={16} />
                  ) : (
                    <Bot size={16} />
                  )}
                  <span style={{ fontSize: '0.875rem', opacity: 0.8 }}>
                    {m.sender === 'user' ? '您' : 'AI助手'}
                  </span>
                  {m.timestamp && (
                    <span style={{ fontSize: '0.75rem', opacity: 0.6, marginLeft: 'auto' }}>
                      {m.timestamp}
                    </span>
                  )}
                </div>
                <p style={{ margin: 0, lineHeight: '1.5' }}>{m.text}</p>
              </div>
            </div>
          ))}

          {isTyping && (
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div style={{
                padding: '1rem',
                borderRadius: '16px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: 'white'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Bot size={16} />
                  <span style={{ color: "rgba(255, 255, 255, 0.7)" }}>AI 正在输入...</span>
                  <div style={{ display: 'flex', gap: '0.25rem', marginLeft: '0.5rem' }}>
                    {[0, 1, 2].map((i) => (
                      <div key={i} style={{
                        width: '6px',
                        height: '6px',
                        backgroundColor: 'rgba(255, 255, 255, 0.6)',
                        borderRadius: '50%',
                        animation: `bounce 1.4s infinite ease-in-out both`,
                        animationDelay: `${i * 0.16}s`
                      }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* 输入框 */}
        <div
          style={{
            padding: "1rem",
            backgroundColor: "rgba(255, 255, 255, 0.05)",
            backdropFilter: "blur(10px)",
            borderTop: "1px solid rgba(255, 255, 255, 0.2)",
          }}
        >
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="描述您的症状或健康问题..."
              disabled={isTyping}
              style={{
                flex: 1,
                padding: "0.75rem 1rem",
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                borderRadius: "12px",
                color: "white",
                fontSize: "1rem",
                outline: "none",
                boxSizing: "border-box"
              }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              style={{
                padding: "0.75rem 1.5rem",
                background: input.trim() && !isTyping ? "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)" : "#6b7280",
                color: "white",
                border: "none",
                borderRadius: "12px",
                cursor: input.trim() && !isTyping ? "pointer" : "not-allowed",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                transition: "all 0.2s"
              }}
            >
              <Send size={20} />
              <span style={{ display: window.innerWidth > 640 ? 'inline' : 'none' }}>发送</span>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% {
            transform: scale(0);
          }
          40% {
            transform: scale(1);
          }
        }
        
        input::placeholder {
          color: rgba(255, 255, 255, 0.5);
        }
        
        button:hover:not(:disabled) {
          transform: translateY(-1px);
        }
        
        ::-webkit-scrollbar {
          width: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.3);
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.5);
        }
      `}</style>
    </div>
  );
};

export default PatientHome;
