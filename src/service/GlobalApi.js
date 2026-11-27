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
};
