// Resume data lives in camelCase in the UI/context; the backend speaks
// snake_case. These helpers translate at the boundary so forms stay clean.

export const toBackend = (info) => ({
  title: info.title,
  resumeid: info.resumeId,
  user_email: info.userEmail,
  user_name: info.userName,
  first_name: info.firstName,
  last_name: info.lastName,
  address: info.address,
  job_title: info.jobTitle,
  phone: info.phone,
  email: info.email,
  document_id: info.documentId,
  summary: info.summary,
  theme_color: info.themeColor,
  template_id: info.templateId,
});

export const fromBackend = (resume) => ({
  id: resume.id,
  title: resume.title,
  resumeId: resume.resumeid,
  userEmail: resume.user_email,
  userName: resume.user_name,
  firstName: resume.first_name,
  lastName: resume.last_name,
  address: resume.address,
  jobTitle: resume.job_title,
  phone: resume.phone,
  email: resume.email,
  documentId: resume.document_id,
  summary: resume.summary,
  themeColor: resume.theme_color,
  templateId: Number(resume.template_id) || 1,
  Experience: (resume.experience || []).map(fromBackendExperience),
  Education: (resume.education || []).map(fromBackendEducation),
  skills: (resume.skills || []).map(fromBackendSkill),
});

const fromBackendExperience = (e) => ({
  id: e.id,
  title: e.title,
  companyName: e.company_name,
  city: e.city,
  state: e.state,
  startDate: e.start_date,
  endDate: e.end_date,
  currentlyWorking: e.currently_working === true || e.currently_working === 'true' || e.currently_working === 't',
  workSummery: e.work_summary,
});

const fromBackendEducation = (e) => ({
  id: e.id,
  universityName: e.university_name,
  degree: e.degree,
  major: e.major,
  description: e.description,
  startDate: e.start_date,
  endDate: e.end_date,
});

const fromBackendSkill = (s) => ({
  id: s.id,
  name: s.name,
  rating: Number(s.rating) || 0,
});

// Convert UI camelCase component arrays to snake_case for the backend.
export const experienceToBackend = (list) => list.map(({ id, ...rest }) => ({
  title: rest.title,
  company_name: rest.companyName,
  city: rest.city,
  state: rest.state,
  start_date: rest.startDate,
  end_date: rest.endDate,
  currently_working: rest.currentlyWorking,
  work_summary: rest.workSummery,
}));

export const educationToBackend = (list) => list.map(({ id, ...rest }) => ({
  university_name: rest.universityName,
  degree: rest.degree,
  major: rest.major,
  description: rest.description,
  start_date: rest.startDate,
  end_date: rest.endDate,
}));

export const skillsToBackend = (list) => list.map(({ id, ...rest }) => ({
  name: rest.name,
  rating: rest.rating,
}));
