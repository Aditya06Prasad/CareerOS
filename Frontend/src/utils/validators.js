export function validateEmail(email) {
  if (!email || !email.trim()) return 'Email address is required.';
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(email.trim())) return 'Enter a valid email address.';
  return '';
}

export function validateRequired(value, label = 'This field') {
  if (value === null || value === undefined || String(value).trim() === '') {
    return `${label} is required.`;
  }
  return '';
}

export function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  return '';
}

export function validateUrl(url, label = 'URL') {
  if (!url || !url.trim()) return '';
  try {
    const parsed = new URL(url.trim());
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return `${label} must start with http:// or https://`;
    }
    return '';
  } catch {
    return `Enter a valid ${label}.`;
  }
}
