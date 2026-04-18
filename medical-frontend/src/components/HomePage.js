import React, { useState, useCallback } from 'react';
import { User, Bot, Stethoscope, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';


const HomePage = () => {
  const [showDialog, setShowDialog] = useState(false);
  const [dialogType, setDialogType] = useState('login');
  const [userType, setUserType] = useState('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [hoveredButton, setHoveredButton] = useState(null);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const validateLoginForm = useCallback(() => {
    if (!email.trim()) {
      setError('请输入邮箱地址');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('请输入有效的邮箱地址');
      return false;
    }
    if (!password.trim()) {
      setError('请输入密码');
      return false;
    }
    if (password.length < 6) {
      setError('密码长度至少6位');
      return false;
    }
    return true;
  }, [email, password]);

  const validateRegisterForm = useCallback(() => {
    if (!name.trim()) {
      setError('请输入用户名');
      return false;
    }
    if (!email.trim()) {
      setError('请输入邮箱地址');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('请输入有效的邮箱地址');
      return false;
    }
    if (!password.trim()) {
      setError('请输入密码');
      return false;
    }
    if (password.length < 6) {
      setError('密码长度至少6位');
      return false;
    }
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return false;
    }
    return true;
  }, [name, email, password, confirmPassword]);

  const handleLogin = async () => {
    setError('');
    
    if (!validateLoginForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await login(email, password, userType);
      
      if (result.success) {
        setShowDialog(false);
        setEmail('');
        setPassword('');
        
        if (userType === 'patient') {
          navigate('/patient');
        } else {
          navigate('/doctor');
        }
      } else {
        setError(result.error || '登录失败');
      }
    } catch (err) {
      setError('网络错误，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    setError('');
    
    if (!validateRegisterForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await register(email, password, userType, name);
      
      if (result.success) {
        setShowDialog(false);
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setName('');
        
        if (userType === 'patient') {
          navigate('/patient');
        } else {
          navigate('/doctor');
        }
      } else {
        setError(result.error || '注册失败');
      }
    } catch (err) {
      setError('网络错误，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const openLoginDialog = (type) => {
    setUserType(type);
    setDialogType('login');
    setShowDialog(true);
    setError('');
    setEmail('');
    setPassword('');
  };

  const openRegisterDialog = (type) => {
    setUserType(type);
    setDialogType('register');
    setShowDialog(true);
    setError('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
  };

  const closeDialog = () => {
    setShowDialog(false);
    setError('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
  };

  const toggleDialogType = () => {
    setDialogType(dialogType === 'login' ? 'register' : 'login');
    setError('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
  };

  // 将 AuthDialog 提取为独立组件，避免在每次渲染时重新创建
  const AuthDialog = React.memo(() => (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      backdropFilter: 'blur(5px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      animation: 'fadeIn 0.3s ease-out'
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '2rem',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        maxWidth: '400px',
        width: '90%',
        animation: 'slideIn 0.3s ease-out'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '64px',
            height: '64px',
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem'
          }}>
            {userType === 'patient' ? <User size={32} /> : <Stethoscope size={32} />}
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
            {dialogType === 'login' 
              ? (userType === 'patient' ? '患者登录' : '医生登录')
              : (userType === 'patient' ? '患者注册' : '医生注册')
            }
          </h2>
        </div>

        {error && (
          <div style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            padding: '0.75rem',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <AlertCircle size={20} />
            <span style={{ color: '#dc2626', fontSize: '0.875rem' }}>{error}</span>
          </div>
        )}

        <div style={{ marginBottom: '1.5rem' }}>
          {dialogType === 'register' && (
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                用户名 *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="请输入用户名"
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                  backgroundColor: isLoading ? '#f9fafb' : 'white'
                }}
              />
            </div>
          )}

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
              邮箱 *
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="请输入邮箱"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '1rem',
                outline: 'none',
                boxSizing: 'border-box',
                backgroundColor: isLoading ? '#f9fafb' : 'white'
              }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
              密码 *
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="请输入密码（至少6位）"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '1rem',
                outline: 'none',
                boxSizing: 'border-box',
                backgroundColor: isLoading ? '#f9fafb' : 'white'
              }}
              onKeyPress={(e) => e.key === 'Enter' && (dialogType === 'login' ? handleLogin() : handleRegister())}
            />
          </div>

          {dialogType === 'register' && (
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
                确认密码 *
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="请再次输入密码"
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  outline: 'none',
                  boxSizing: 'border-box',
                  backgroundColor: isLoading ? '#f9fafb' : 'white'
                }}
                onKeyPress={(e) => e.key === 'Enter' && handleRegister()}
              />
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
          <button
            type="button"
            onClick={dialogType === 'login' ? handleLogin : handleRegister}
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              background: isLoading ? '#9ca3af' : 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              fontWeight: '500',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}
          >
            {isLoading ? (
              <>
                <Loader2 size={20} />
                <span>{dialogType === 'login' ? '登录中...' : '注册中...'}</span>
              </>
            ) : (
              dialogType === 'login' ? '登录' : '注册'
            )}
          </button>

          <button
            type="button"
            onClick={closeDialog}
            disabled={isLoading}
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              backgroundColor: isLoading ? '#f9fafb' : 'white',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              color: isLoading ? '#9ca3af' : '#374151'
            }}
          >
            取消
          </button>
        </div>

        <div style={{ textAlign: 'center', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
          <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
            {dialogType === 'login' ? '还没有账户？' : '已有账户？'}
            <button
              type="button"
              onClick={toggleDialogType}
              disabled={isLoading}
              style={{
                background: 'none',
                border: 'none',
                color: '#3b82f6',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500',
                marginLeft: '0.5rem',
                textDecoration: 'underline'
              }}
            >
              {dialogType === 'login' ? '立即注册' : '返回登录'}
            </button>
          </span>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from { transform: translateY(-20px) scale(0.95); opacity: 0; }
          to { transform: translateY(0) scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  ));

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 50%, #ec4899 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div style={{ textAlign: 'center', maxWidth: '800px' }}>
        <div style={{ marginBottom: '2rem' }}>
          <div style={{
            width: '96px',
            height: '96px',
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem',
            backdropFilter: 'blur(10px)',
            animation: 'float 3s ease-in-out infinite'
          }}>
            <Bot size={48} />
          </div>
        </div>
        
        <h1 style={{
          fontSize: '3rem',
          fontWeight: 'bold',
          color: 'white',
          marginBottom: '1rem',
          textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
        }}>
          医疗AI助手
        </h1>
        <p style={{
          fontSize: '1.25rem',
          color: 'rgba(255, 255, 255, 0.9)',
          marginBottom: '3rem'
        }}>
          智能健康咨询 · 专业医疗支持
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.5rem',
          maxWidth: '600px',
          margin: '0 auto'
        }}>
          <button
            onMouseEnter={() => setHoveredButton('patient')}
            onMouseLeave={() => setHoveredButton(null)}
            style={{
              padding: '2rem',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              cursor: 'pointer',
              transition: 'all 0.3s',
              color: 'white',
              transform: hoveredButton === 'patient' ? 'translateY(-8px) scale(1.02)' : 'translateY(0) scale(1)',
              boxShadow: hoveredButton === 'patient' ? '0 25px 50px -12px rgba(0, 0, 0, 0.3)' : '0 10px 25px -5px rgba(0, 0, 0, 0.1)'
            }}
          >
            <div style={{ margin: '0 auto 1rem', display: 'flex', justifyContent: 'center' }}>
              <User size={32} />
            </div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.5rem' }}>患者入口</h3>
            <p style={{ color: 'rgba(255, 255, 255, 0.8)', margin: 0, marginBottom: '1rem' }}>获取健康咨询和症状分析</p>
            
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openLoginDialog('patient');
                }}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '6px',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.3)'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'}
              >
                登录
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openRegisterDialog('patient');
                }}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  backgroundColor: 'rgba(255, 255, 255, 0.3)',
                  border: '1px solid rgba(255, 255, 255, 0.5)',
                  borderRadius: '6px',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.4)'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.3)'}
              >
                注册
              </button>
            </div>
          </button>

          <button
            onMouseEnter={() => setHoveredButton('doctor')}
            onMouseLeave={() => setHoveredButton(null)}
            style={{
              padding: '2rem',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              cursor: 'pointer',
              transition: 'all 0.3s',
              color: 'white',
              transform: hoveredButton === 'doctor' ? 'translateY(-8px) scale(1.02)' : 'translateY(0) scale(1)',
              boxShadow: hoveredButton === 'doctor' ? '0 25px 50px -12px rgba(0, 0, 0, 0.3)' : '0 10px 25px -5px rgba(0, 0, 0, 0.1)'
            }}
          >
            <div style={{ margin: '0 auto 1rem', display: 'flex', justifyContent: 'center' }}>
              <Stethoscope size={32} />
            </div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.5rem' }}>医生入口</h3>
            <p style={{ color: 'rgba(255, 255, 255, 0.8)', margin: 0, marginBottom: '1rem' }}>AI辅助诊断和治疗建议</p>
            
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openLoginDialog('doctor');
                }}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: '6px',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.3)'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'}
              >
                登录
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openRegisterDialog('doctor');
                }}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  backgroundColor: 'rgba(255, 255, 255, 0.3)',
                  border: '1px solid rgba(255, 255, 255, 0.5)',
                  borderRadius: '6px',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.4)'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.3)'}
              >
                注册
              </button>
            </div>
          </button>
        </div>
      </div>

      {showDialog && <AuthDialog />}

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
};

export default HomePage;
