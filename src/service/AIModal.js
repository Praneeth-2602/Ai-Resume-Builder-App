import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env?.VITE_GOOGLE_AI_API_KEY;
const MODEL_NAME = import.meta.env?.VITE_GOOGLE_AI_MODEL || 'gemini-1.5-flash';

export const hasAI = Boolean(API_KEY);

const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;
const model = genAI ? genAI.getGenerativeModel({ model: MODEL_NAME }) : null;

const JSON_ONLY = 'Reply with JSON only. No markdown fences and no commentary.';

export function parseModelJson(text) {
  if (typeof text !== 'string' || !text.trim()) {
    throw new Error('The agent returned an empty response');
  }
  const cleaned = text.trim().replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
  const objectAt = cleaned.indexOf('{');
  const arrayAt = cleaned.indexOf('[');
  let start = -1;
  let end = -1;
  if (objectAt === -1 && arrayAt === -1) {
    throw new Error('The agent did not return anything usable');
  }
  if (objectAt === -1 || (arrayAt !== -1 && arrayAt < objectAt)) {
    start = arrayAt;
    end = cleaned.lastIndexOf(']');
  } else {
    start = objectAt;
    end = cleaned.lastIndexOf('}');
  }
  if (end <= start) throw new Error('The agent did not return anything usable');
  return JSON.parse(cleaned.slice(start, end + 1));
}

function stripHtml(value) {
  return String(value || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function resumeBrief(info) {
  if (!info) return '(empty resume)';
  const lines = [
    `Name: ${[info.firstName, info.lastName].filter(Boolean).join(' ') || 'missing'}`,
    `Title: ${info.jobTitle || 'missing'}`,
    `Contact: ${[info.email, info.phone, info.address].filter(Boolean).join(', ') || 'none'}`,
    `Summary: ${stripHtml(info.summary) || 'none'}`,
  ];
  for (const exp of info.Experience || []) {
    const when = exp.currentlyWorking ? 'present' : (exp.endDate || '');
    lines.push(`Role: ${exp.title || 'untitled'} at ${exp.companyName || 'unknown company'} (${exp.startDate || ''}–${when})`);
    const detail = stripHtml(exp.workSummery);
    if (detail) lines.push(detail);
  }
  for (const edu of info.Education || []) {
    lines.push(`Education: ${[edu.degree, edu.major, edu.universityName].filter(Boolean).join(', ') || 'untitled'}`);
  }
  const skills = (info.skills || []).map((skill) => skill.name).filter(Boolean);
  lines.push(`Skills: ${skills.join(', ') || 'none'}`);
  return lines.join('\n');
}

async function ask(prompt) {
  if (!model) {
    throw new Error('Add VITE_GOOGLE_AI_API_KEY to use the agents');
  }
  const result = await model.generateContent(prompt);
  const text = result?.response?.text?.();
  if (!text) throw new Error('The agent returned an empty response');
  return text;
}

export async function reviewResume(resume) {
  const text = await ask(`${JSON_ONLY}
You are a resume reviewer. Read this resume and point out concrete gaps a recruiter would notice.
Return {"summary": string, "findings": [{"area": string, "note": string}]} with 3 to 5 findings.
Each note names what is missing or weak and what the person should add. Do not invent employers, dates, or metrics.
Resume:
${resumeBrief(resume)}`);
  const parsed = parseModelJson(text);
  return {
    summary: parsed.summary || 'Review complete.',
    findings: Array.isArray(parsed.findings) ? parsed.findings : [],
  };
}

export async function tailorToJob(resume, jobText) {
  const text = await ask(`${JSON_ONLY}
You tailor a resume summary to a job posting. Use only facts that appear in the resume. Do not invent employers, tools, or metrics.
Return {"summary": string, "emphasis": string[], "gaps": string[]}.
summary is 2 or 3 sentences of plain text.
emphasis lists themes from the posting that the resume already supports.
gaps lists posting requirements the resume does not show. Tell the person those are missing, not to fabricate them.
Job posting:
${jobText}

Resume:
${resumeBrief(resume)}`);
  const parsed = parseModelJson(text);
  return {
    summary: parsed.summary || '',
    emphasis: Array.isArray(parsed.emphasis) ? parsed.emphasis : [],
    gaps: Array.isArray(parsed.gaps) ? parsed.gaps : [],
  };
}

export async function enhanceSummary(jobTitle, summary) {
  const text = await ask(`${JSON_ONLY}
Write 3 short resume summaries for this job title. Use only facts present in the current summary. If the current summary is empty, write general drafts and do not invent metrics, employers, or tools.
Return {"options": [{"level": string, "summary": string}]} with exactly 3 options.
Job title: ${jobTitle || 'professional'}
Current summary: ${stripHtml(summary) || '(empty)'}`);
  const parsed = parseModelJson(text);
  return Array.isArray(parsed.options) ? parsed.options : (Array.isArray(parsed) ? parsed : []);
}

export async function enhanceBullets(positionTitle, currentHtml) {
  const current = stripHtml(currentHtml);
  const text = await ask(`${JSON_ONLY}
Rewrite the experience section as 4 to 6 resume bullets.
Return {"html": string} where html is a single <ul> of <li> items and nothing else.
Do not invent numbers, tools, or employers. If the current text is empty, write general responsibilities for the title without metrics.
Position: ${positionTitle}
Current text: ${current || '(empty)'}`);
  const parsed = parseModelJson(text);
  const html = typeof parsed.html === 'string' ? parsed.html : (typeof parsed === 'string' ? parsed : '');
  if (!html.trim()) throw new Error('The agent did not return bullets');
  return html;
}
