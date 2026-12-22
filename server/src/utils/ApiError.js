// An error that is safe to show to the user.
// `fields` optionally maps a form field to its message, e.g. { email: 'Enter a valid email' }.
export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}
