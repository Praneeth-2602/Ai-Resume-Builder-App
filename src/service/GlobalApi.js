import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:1337';
const axiosClient = axios.create({
  baseURL: API_BASE + '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach the JWT on every request so protected routes work.
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('resume_builder_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.error
      || error.response?.data?.errors?.[0]?.msg
      || error.message;
    error.message = message;
    if (error.response?.status === 401 && !String(error.config?.url || '').includes('/auth/')) {
      localStorage.removeItem('resume_builder_token');
      if (!window.location.pathname.startsWith('/auth')) {
        window.location.assign('/auth/sign-in');
      }
    }
    return Promise.reject(error);
  },
);

// Resumes
const CreateNewResume = (data) => axiosClient.post('/resumes', data);
const GetUserResumes = () => axiosClient.get('/resumes');
const UpdateResumeDetail = (id, data) => axiosClient.put(`/resumes/${id}`, data);
const GetResumeById = (id) => axiosClient.get(`/resumes/${id}`);
const DeleteResumeById = (id) => axiosClient.delete(`/resumes/${id}`);

// Education
const CreateEducation = (resumeId, data) => axiosClient.post(`/education/${resumeId}`, data);
const UpdateEducation = (id, data) => axiosClient.put(`/education/${id}`, data);
const DeleteEducation = (id) => axiosClient.delete(`/education/${id}`);

// Experience
const CreateExperience = (resumeId, data) => axiosClient.post(`/experience/${resumeId}`, data);
const UpdateExperience = (id, data) => axiosClient.put(`/experience/${id}`, data);
const DeleteExperience = (id) => axiosClient.delete(`/experience/${id}`);

// Skills
const CreateSkill = (resumeId, data) => axiosClient.post(`/skills/${resumeId}`, data);
const UpdateSkill = (id, data) => axiosClient.put(`/skills/${id}`, data);
const DeleteSkill = (id) => axiosClient.delete(`/skills/${id}`);

// AI Agents
const AiReview = (data) => axiosClient.post('/ai-agents/review', data);
const AiTailor = (data) => axiosClient.post('/ai-agents/tailor', data);
const AiEnhance = (data) => axiosClient.post('/ai-agents/enhance', data);
const AiCompletion = (data) => axiosClient.post('/ai-agents/completion', data);
const GetAiSuggestions = (resumeId) => axiosClient.post('/ai-agents/suggestions', { resume_id: resumeId });
const ApplyAiSuggestion = (id) => axiosClient.post(`/ai-agents/suggestions/${id}/apply`);
const RejectAiSuggestion = (id) => axiosClient.post(`/ai-agents/suggestions/${id}/reject`);

export default {
  CreateNewResume,
  GetUserResumes,
  UpdateResumeDetail,
  GetResumeById,
  DeleteResumeById,
  CreateEducation,
  UpdateEducation,
  DeleteEducation,
  CreateExperience,
  UpdateExperience,
  DeleteExperience,
  CreateSkill,
  UpdateSkill,
  DeleteSkill,
  AiReview,
  AiTailor,
  AiEnhance,
  AiCompletion,
  GetAiSuggestions,
  ApplyAiSuggestion,
  RejectAiSuggestion,
};
