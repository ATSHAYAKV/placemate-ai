import { FormReader } from '../utils/validation.js';

// `user` is always the logged-in user, so nobody can edit another person's profile.
export async function updateProfile(user, body) {
  const form = new FormReader(body);
  const name = form.text('name', { label: 'Name', required: true, max: 80 });
  const profile = {
    college: form.text('college', { label: 'College', max: 120 }),
    degree: form.text('degree', { label: 'Degree', max: 120 }),
    department: form.text('department', { label: 'Department', max: 120 }),
    graduationYear: form.year('graduationYear', { label: 'Graduation year' }),
    skills: form.list('skills', { label: 'Skills' }),
    preferredRoles: form.list('preferredRoles', { label: 'Preferred roles', maxItems: 10 }),
    resumeUrl: form.url('resumeUrl', { label: 'Resume link' }),
    bio: form.text('bio', { label: 'About', max: 500 }),
  };
  form.throwIfInvalid();

  user.name = name;
  user.profile = profile;
  return user.save();
}
