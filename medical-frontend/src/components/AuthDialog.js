import React, { useState, useCallback } from 'react';
import { User, Stethoscope, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const AuthDialog = ({ userType, initialDialogType = 'login', onClose }) => {
  const [dialogType, setDialogType] = useState(initialDialogType);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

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

  const handleLogin = useCallback(async () => {
    setError('');
    
    if (!validateLoginForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await login(email, password, userType);
      
      if (result.success) {
        onClose();
        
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
  }, [email, password, userType, login, navigate, onClose, validateLoginForm]);

  const handleRegister = useCallback(async () => {
    setError('');
    
    if (!validateRegisterForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await register(email, password, userType, name);
      
      if (result.success) {
        onClose();
        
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
  }, [email, password, userType, name, register, navigate, onClose, validateRegisterForm]);

  const toggleDialogType = useCallback(() => {
    setDialogType(prev => prev === 'login' ? 'register' : 'login');
    setError('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
  }, []);

  const handleClose = useCallback(() => {
    setError('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
    onClose();
  }, [onClose]);

  return (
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
            onClick={handleClose}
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
  );
};

export default AuthDialog;