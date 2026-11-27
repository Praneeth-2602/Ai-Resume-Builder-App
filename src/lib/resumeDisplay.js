export function contactLine(info) {
  return [info?.phone, info?.email].filter(Boolean).join(' · ');
}

export function degreeLine(edu) {
  return [edu?.degree, edu?.major].filter(Boolean).join(' in ');
}

export function companyLine(exp) {
  return [exp?.companyName, exp?.city, exp?.state].filter(Boolean).join(', ');
}

export function dateLine(start, end, current) {
  const stop = current ? 'Present' : end;
  if (!start && !stop) return '';
  if (start && stop) return `${start} – ${stop}`;
  return start || stop || '';
}

export function visibleExperience(info) {
  return (info?.Experience || []).filter((item) => item?.title || item?.companyName || item?.workSummery);
}

export function visibleEducation(info) {
  return (info?.Education || []).filter((item) => item?.universityName || item?.degree || item?.major);
}

export function visibleSkills(info) {
  return (info?.skills || []).filter((item) => item?.name);
}

export function plainText(value) {
  return String(value || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}
