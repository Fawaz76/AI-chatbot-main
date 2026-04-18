const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiService {
  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  async handleResponse(response) {
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: '网络错误' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }
    return response.json();
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: this.getAuthHeaders(),
      ...options
    };

    try {
      const response = await fetch(url, config);
      return await this.handleResponse(response);
    } catch (error) {
      console.error('API请求错误:', error);
      throw error;
    }
  }

  // 认证相关
  async login(email, password, userType) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, userType })
    });
  }

  async register(email, password, userType, name) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, userType, name })
    });
  }

  // 患者管理相关
  async getPatients() {
    return this.request('/patients');
  }

  async addPatient(patientData) {
    return this.request('/patients', {
      method: 'POST',
      body: JSON.stringify(patientData)
    });
  }

  async updatePatient(patientId, patientData) {
    return this.request(`/patients/${patientId}`, {
      method: 'PUT',
      body: JSON.stringify(patientData)
    });
  }

  async deletePatient(patientId) {
    return this.request(`/patients/${patientId}`, {
      method: 'DELETE'
    });
  }

  // 饮食推荐相关
  async getDietRecommendation(diagnosis) {
    return this.request(`/diet/recommendation?diagnosis=${encodeURIComponent(diagnosis)}`);
  }

  async getAllDietRecommendations() {
    return this.request('/diet/all');
  }

  // 聊天相关
  async getChatHistory(userId) {
    return this.request(`/chat/${userId}`);
  }

  async sendMessage(message) {
    return this.request('/chat', {
      method: 'POST',
      body: JSON.stringify({ message })
    });
  }

  // 健康检查
  async healthCheck() {
    return this.request('/health');
  }
}

const apiService = new ApiService();

export default apiService;
