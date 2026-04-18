import React, { useState, useEffect } from "react";
import { 
  Stethoscope, 
  User, 
  Plus, 
  Search, 
  Trash2, 
  Save, 
  X, 
  Home, 
  LogOut,
  FileText,
  Utensils
} from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ApiService from '../services/api';


const DoctorHome = () => {
  const [patients, setPatients] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentView, setCurrentView] = useState('patients');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [newPatient, setNewPatient] = useState({
    name: '',
    age: '',
    gender: '男',
    phone: '',
    address: '',
    diagnosis: '',
    symptoms: '',
    allergies: '',
    medications: '',
    notes: ''
  });

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.userType !== 'doctor') {
      navigate('/');
      return;
    }
    
    loadPatients();
  }, [user, navigate]);

  // 加载患者列表
  const loadPatients = async () => {
    try {
      setLoading(true);
      const response = await ApiService.getPatients();
      setPatients(response.patients || []);
    } catch (error) {
      console.error('加载患者列表失败:', error);
      setError('加载患者列表失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 添加新患者
  const handleAddPatient = async () => {
    if (!newPatient.name || !newPatient.age || !newPatient.diagnosis) {
      setError('请填写必要信息：姓名、年龄、诊断');
      return;
    }

    try {
      setLoading(true);
      const response = await ApiService.addPatient(newPatient);
      
      setPatients(prev => [...prev, response.patient]);
      
      setShowAddModal(false);
      setNewPatient({
        name: '',
        age: '',
        gender: '男',
        phone: '',
        address: '',
        diagnosis: '',
        symptoms: '',
        allergies: '',
        medications: '',
        notes: ''
      });
      setError('');
    } catch (error) {
      console.error('添加患者失败:', error);
      setError('添加患者失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 删除患者
  const handleDeletePatient = async (patientId) => {
    if (!window.confirm('确定要删除这位患者的信息吗？')) {
      return;
    }

    try {
      setLoading(true);
      await ApiService.deletePatient(patientId);
      
      setPatients(prev => prev.filter(p => p.id !== patientId));
      
      if (selectedPatient && selectedPatient.id === patientId) {
        setSelectedPatient(null);
      }
    } catch (error) {
      console.error('删除患者失败:', error);
      setError('删除患者失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 过滤患者列表
  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.diagnosis.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 处理退出登录
  const handleLogout = () => {
    if (window.confirm('确定要退出登录吗？')) {
      logout();
      navigate('/');
    }
  };

  // 返回首页
  const handleBackToHome = () => {
    if (window.confirm('确定要返回首页吗？')) {
      navigate('/');
    }
  };

  if (!user) {
    return <div>加载中...</div>;
  }

  // 添加患者模态框
  const AddPatientModal = () => (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '2rem',
        maxWidth: '600px',
        width: '90%',
        maxHeight: '90vh',
        overflowY: 'auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937', margin: 0 }}>
            添加新患者
          </h3>
          <button
            onClick={() => {
              setShowAddModal(false);
              setError('');
            }}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            <X />
          </button>
        </div>

        {error && (
          <div style={{
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            padding: '0.75rem',
            marginBottom: '1rem',
            color: '#dc2626',
            fontSize: '0.875rem'
          }}>
            {error}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
              姓名 *
            </label>
            <input
              type="text"
              value={newPatient.name}
              onChange={(e) => setNewPatient({...newPatient, name: e.target.value})}
              disabled={loading}
              placeholder="患者姓名"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                boxSizing: 'border-box'
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
              年龄 *
            </label>
            <input
              type="number"
              value={newPatient.age}
              onChange={(e) => setNewPatient({...newPatient, age: e.target.value})}
              disabled={loading}
              placeholder="年龄"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                boxSizing: 'border-box'
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
              性别
            </label>
            <select
              value={newPatient.gender}
              onChange={(e) => setNewPatient({...newPatient, gender: e.target.value})}
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                boxSizing: 'border-box'
              }}
            >
              <option value="男">男</option>
              <option value="女">女</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
              电话
            </label>
            <input
              type="tel"
              value={newPatient.phone}
              onChange={(e) => setNewPatient({...newPatient, phone: e.target.value})}
              disabled={loading}
              placeholder="手机号码"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                boxSizing: 'border-box'
              }}
            />
          </div>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
            地址
          </label>
          <input
            type="text"
            value={newPatient.address}
            onChange={(e) => setNewPatient({...newPatient, address: e.target.value})}
            disabled={loading}
            placeholder="家庭地址"
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              boxSizing: 'border-box'
            }}
          />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
            诊断 *
          </label>
          <input
            type="text"
            value={newPatient.diagnosis}
            onChange={(e) => setNewPatient({...newPatient, diagnosis: e.target.value})}
            placeholder="例如：高血压、糖尿病"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              boxSizing: 'border-box'
            }}
          />
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
            症状
          </label>
          <textarea
            value={newPatient.symptoms}
            onChange={(e) => setNewPatient({...newPatient, symptoms: e.target.value})}
            disabled={loading}
            placeholder="患者症状描述"
            rows="3"
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              boxSizing: 'border-box',
              resize: 'vertical'
            }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
              过敏史
            </label>
            <textarea
              value={newPatient.allergies}
              onChange={(e) => setNewPatient({...newPatient, allergies: e.target.value})}
              disabled={loading}
              rows="2"
              placeholder="药物、食物过敏"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                boxSizing: 'border-box',
                resize: 'vertical'
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: '#374151', marginBottom: '0.5rem' }}>
              当前用药
            </label>
            <textarea
              value={newPatient.medications}
              onChange={(e) => setNewPatient({...newPatient, medications: e.target.value})}
              disabled={loading}
              rows="2"
              placeholder="正在使用的药物"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                boxSizing: 'border-box',
                resize: 'vertical'
              }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button
            onClick={() => {
              setShowAddModal(false);
              setError('');
            }}
            disabled={loading}
            style={{
              padding: '0.75rem 1.5rem',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              backgroundColor: 'white',
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            取消
          </button>
          <button
            onClick={handleAddPatient}
            disabled={loading}
            style={{
              padding: '0.75rem 1.5rem',
              background: loading ? '#9ca3af' : 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <Save />
            {loading ? '保存中...' : '保存'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1e293b 0%, #7c2d12 50%, #dc2626 100%)',
      display: 'flex',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* 左侧边栏 */}
      <div style={{
        width: '256px',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        borderRight: '1px solid rgba(255, 255, 255, 0.2)',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          padding: '1rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.2)'
        }}>
          <Stethoscope />
          <span style={{ color: 'white', fontWeight: '600', marginLeft: '0.5rem' }}>
            医生工作台
          </span>
        </div>

        <div style={{ padding: '1rem', flex: 1 }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{
              color: 'rgba(255, 255, 255, 0.7)',
              fontSize: '0.875rem',
              marginBottom: '0.5rem'
            }}>
              当前医生
            </div>
            <div style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '8px',
              padding: '0.75rem',
              color: 'rgba(255, 255, 255, 0.8)',
              fontSize: '0.875rem',
              marginBottom: '1rem'
            }}>
              {user.name || user.email}
            </div>

            <div style={{
              color: 'rgba(255, 255, 255, 0.7)',
              fontSize: '0.875rem',
              marginBottom: '0.5rem'
            }}>
              功能菜单
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button
                onClick={() => setCurrentView('patients')}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem',
                  color: currentView === 'patients' ? 'white' : 'rgba(255, 255, 255, 0.7)',
                  backgroundColor: currentView === 'patients' ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <FileText />
                <span>患者管理</span>
              </button>
              <button
                onClick={() => setCurrentView('diet')}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem',
                  color: currentView === 'diet' ? 'white' : 'rgba(255, 255, 255, 0.7)',
                  backgroundColor: currentView === 'diet' ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <Utensils />
                <span>饮食推荐</span>
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <button
              onClick={handleBackToHome}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem',
                color: 'rgba(255, 255, 255, 0.7)',
                backgroundColor: 'transparent',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontSize: '0.875rem'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                e.target.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = 'rgba(255, 255, 255, 0.7)';
              }}
            >
              <Home />
              <span>返回首页</span>
            </button>

            <button
              onClick={handleLogout}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem',
                color: 'rgba(255, 255, 255, 0.7)',
                backgroundColor: 'transparent',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontSize: '0.875rem'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'rgba(220, 38, 38, 0.2)';
                e.target.style.color = '#fca5a5';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = 'rgba(255, 255, 255, 0.7)';
              }}
            >
              <LogOut />
              <span>退出登录</span>
            </button>
          </div>
        </div>
      </div>

      {/* 主内容区域 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* 头部 */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
          padding: '1rem'
        }}>
          <h1 style={{
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: 'white',
            margin: 0
          }}>
            {currentView === 'patients' ? '患者管理' : '饮食推荐'}
          </h1>
          <p style={{
            color: 'rgba(255, 255, 255, 0.7)',
            margin: '0.5rem 0 0 0',
            fontSize: '0.875rem'
          }}>
            {currentView === 'patients' 
              ? `共 ${patients.length} 位患者` 
              : '根据患者诊断提供个性化饮食建议'
            }
          </p>
        </div>

        {/* 内容区域 */}
        <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto' }}>
          {currentView === 'patients' ? (
            <>
              {/* 患者管理工具栏 */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem'
              }}>
                <div style={{ position: 'relative' }}>
                  <Search size={20} style={{
                    position: 'absolute',
                    left: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'rgba(255, 255, 255, 0.5)'
                  }} />
                  <input
                    type="text"
                    placeholder="搜索患者姓名或诊断..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      paddingLeft: '2.5rem',
                      padding: '0.75rem',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '8px',
                      color: 'white',
                      width: '300px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>
                
                <button
                  onClick={() => setShowAddModal(true)}
                  disabled={loading}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1.5rem',
                    background: loading ? '#6b7280' : 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    transition: 'transform 0.2s'
                  }}
                  onMouseEnter={(e) => !loading && (e.target.style.transform = 'translateY(-2px)')}
                  onMouseLeave={(e) => !loading && (e.target.style.transform = 'translateY(0)')}
                >
                  <Plus />
                  <span>{loading ? '加载中...' : '添加患者'}</span>
                </button>
              </div>

              {/* 错误提示 */}
              {error && (
                <div style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  marginBottom: '1rem',
                  color: '#fca5a5',
                  fontSize: '0.875rem'
                }}>
                  {error}
                </div>
              )}

              {/* 患者列表 */}
              {loading ? (
                <div style={{
                  textAlign: 'center',
                  padding: '3rem',
                  color: 'rgba(255, 255, 255, 0.7)'
                }}>
                  加载患者数据...
                </div>
              ) : filteredPatients.length === 0 ? (
                <div style={{
                  textAlign: 'center',
                  padding: '3rem',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '16px'
                }}>
                  <User style={{ margin: '0 auto 1rem', opacity: 0.3, display: 'block' }} />
                  <h3 style={{
                    color: 'rgba(255, 255, 255, 0.7)',
                    marginTop: '0rem',
                    marginBottom: '0.5rem'
                  }}>
                    {searchTerm ? '未找到匹配的患者' : '暂无患者记录'}
                  </h3>
                  <p style={{ color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                    {searchTerm ? '请尝试其他关键词' : '点击上方按钮添加第一位患者'}
                  </p>
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {filteredPatients.map((patient) => (
                    <div
                      key={patient.id}
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        borderRadius: '16px',
                        padding: '1.5rem',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                        <div style={{ flex: 1 }}>
                          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', margin: 0, marginBottom: '0.5rem' }}>
                            {patient.name}
                          </h3>
                          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: 'rgba(255, 255, 255, 0.7)' }}>
                            <span>{patient.age}岁 · {patient.gender}</span>
                            {patient.phone && <span>{patient.phone}</span>}
                            <span>{new Date(patient.created_at).toLocaleString('zh-CN').split(' ')[0]}</span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => {
                              setSelectedPatient(patient);
                              setCurrentView('diet');
                            }}
                            style={{
                              padding: '0.5rem',
                              backgroundColor: 'rgba(59, 130, 246, 0.3)',
                              border: 'none',
                              borderRadius: '6px',
                              color: 'white',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                            title="查看饮食建议"
                          >
                            <Utensils />
                          </button>
                          <button
                            onClick={() => handleDeletePatient(patient.id)}
                            disabled={loading}
                            style={{
                              padding: '0.5rem',
                              backgroundColor: 'rgba(220, 38, 38, 0.3)',
                              border: 'none',
                              borderRadius: '6px',
                              color: 'white',
                              cursor: loading ? 'not-allowed' : 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                            title="删除患者"
                          >
                            <Trash2 />
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        <div>
                          <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '0.25rem' }}>诊断</div>
                          <div style={{
                            padding: '0.5rem 0.75rem',
                            backgroundColor: 'rgba(59, 130, 246, 0.3)',
                            borderRadius: '12px',
                            fontSize: '0.875rem',
                            color: 'white',
                            display: 'inline-block'
                          }}>
                            {patient.diagnosis}
                          </div>
                        </div>
                        
                        {patient.symptoms && (
                          <div>
                            <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '0.25rem' }}>症状</div>
                            <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.875rem' }}>
                              {patient.symptoms.length > 50 ? patient.symptoms.substring(0, 50) + '...' : patient.symptoms}
                            </div>
                          </div>
                        )}
                        
                        {patient.medications && (
                          <div>
                            <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '0.25rem' }}>当前用药</div>
                            <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.875rem' }}>
                              {patient.medications.length > 50 ? patient.medications.substring(0, 50) + '...' : patient.medications}
                            </div>
                          </div>
                        )}
                        
                        {patient.allergies && (
                          <div>
                            <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)', marginBottom: '0.25rem' }}>过敏史</div>
                            <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '0.875rem' }}>
                              {patient.allergies.length > 50 ? patient.allergies.substring(0, 50) + '...' : patient.allergies}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            // 饮食推荐界面
            <div>
              {selectedPatient ? (
                // 显示特定患者的饮食建议
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <button
                      onClick={() => setSelectedPatient(null)}
                      style={{
                        padding: '0.5rem',
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: '8px',
                        color: 'white',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                      }}
                    >
                      ← 返回
                    </button>
                    <div>
                      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white', margin: 0 }}>
                        {selectedPatient.name} 的饮食建议
                      </h2>
                      <p style={{ color: 'rgba(255, 255, 255, 0.7)', margin: '0.5rem 0 0 0', fontSize: '0.875rem' }}>
                        诊断：{selectedPatient.diagnosis}
                      </p>
                    </div>
                  </div>

                  {(() => {
                    const dietPlan = {
                      recommended_foods: ['均衡饮食', '新鲜蔬菜', '水果', '瘦肉', '鱼类'],
                      avoid_foods: ['过度油腻', '高盐食物', '过量甜食', '酒精']
                    };
                    
                    return (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
                        {/* 推荐食物 */}
                        <div style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          borderRadius: '16px',
                          padding: '2rem',
                          border: '1px solid rgba(16, 185, 129, 0.3)'
                        }}>
                          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', marginBottom: '1.5rem', marginTop: 0 }}>
                            ✅ 推荐食物
                          </h3>
                          <div style={{ display: 'grid', gap: '0.75rem' }}>
                            {dietPlan.recommended_foods.map((food, index) => (
                              <div
                                key={index}
                                style={{
                                  padding: '0.75rem 1rem',
                                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                                  borderRadius: '8px',
                                  color: 'white',
                                  fontSize: '0.875rem',
                                  border: '1px solid rgba(16, 185, 129, 0.2)'
                                }}
                              >
                                ✓ {food}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 避免食物 */}
                        <div style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          borderRadius: '16px',
                          padding: '2rem',
                          border: '1px solid rgba(239, 68, 68, 0.3)'
                        }}>
                          <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', marginBottom: '1.5rem', marginTop: 0 }}>
                            ❌ 避免食物
                          </h3>
                          <div style={{ display: 'grid', gap: '0.75rem' }}>
                            {dietPlan.avoid_foods.map((food, index) => (
                              <div
                                key={index}
                                style={{
                                  padding: '0.75rem 1rem',
                                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                  borderRadius: '8px',
                                  color: 'white',
                                  fontSize: '0.875rem',
                                  border: '1px solid rgba(239, 68, 68, 0.2)'
                                }}
                              >
                                ✗ {food}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* 额外建议 */}
                  <div style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '16px',
                    padding: '2rem',
                    marginTop: '2rem',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                  }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem', marginTop: 0 }}>
                      💡 额外建议
                    </h3>
                    <div style={{ color: 'rgba(255, 255, 255, 0.8)', lineHeight: '1.8' }}>
                      <p>• 建议少食多餐，每日3-5次，每次适量</p>
                      <p>• 注意饮食清淡，减少油盐糖的摄入</p>
                      <p>• 多饮水，保持每日1500-2000ml水分摄入</p>
                      <p>• 配合适量运动，如散步、太极等</p>
                      <p>• 定期复查，根据病情调整饮食方案</p>
                      {selectedPatient.allergies && (
                        <p style={{ color: '#fca5a5' }}>
                          • 特别注意：患者对 {selectedPatient.allergies} 过敏，请避免相关食物
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                // 显示所有患者的饮食建议概览
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white', marginBottom: '2rem' }}>
                    患者饮食建议概览
                  </h2>
                  
                  {patients.length === 0 ? (
                    <div style={{
                      textAlign: 'center',
                      padding: '3rem',
                      backgroundColor: 'rgba(255, 255, 255, 0.05)',
                      borderRadius: '16px'
                    }}>
                      <Utensils style={{ margin: '0 auto 1rem', opacity: 0.3, display: 'block' }} />
                      <h3 style={{
                        color: 'rgba(255, 255, 255, 0.7)',
                        marginTop: '0rem',
                        marginBottom: '0.5rem'
                      }}>
                        暂无患者数据
                      </h3>
                      <p style={{ color: 'rgba(255, 255, 255, 0.5)', margin: 0 }}>
                        请先在患者管理中添加患者信息
                      </p>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                      {patients.map((patient) => (
                        <div
                          key={patient.id}
                          style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            borderRadius: '16px',
                            padding: '1.5rem',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                          onClick={() => setSelectedPatient(patient)}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                            e.currentTarget.style.transform = 'translateY(0)';
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                            <div>
                              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', margin: 0, marginBottom: '0.5rem' }}>
                                {patient.name}
                              </h3>
                              <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: 'rgba(255, 255, 255, 0.7)' }}>
                                <span>{patient.age}岁</span>
                                <span>{patient.diagnosis}</span>
                              </div>
                            </div>
                            <div style={{
                              padding: '0.5rem 1rem',
                              backgroundColor: 'rgba(139, 92, 246, 0.3)',
                              borderRadius: '12px',
                              fontSize: '0.875rem',
                              color: 'white'
                            }}>
                              点击查看详细建议
                            </div>
                          </div>

                          <div style={{ fontSize: '0.875rem', color: 'rgba(255, 255, 255, 0.6)' }}>
                            根据诊断"{patient.diagnosis}"为患者提供个性化饮食指导
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showAddModal && <AddPatientModal />}

      <style>{`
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
          border-radius: 4px;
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

export default DoctorHome;
