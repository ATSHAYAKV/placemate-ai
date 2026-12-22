import mongoose from 'mongoose';

// Every test file gets its own throwaway database, so tests never touch your
// real data and the files can run at the same time.
// Import this file before any app code: env.js reads these variables on load.
const baseUri = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017';
const databaseName = `placemate_test_${process.pid}_${Date.now()}`;

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = `${baseUri}/${databaseName}`;
process.env.JWT_SECRET = 'test-secret-only-used-by-automated-tests';
process.env.ALLOW_REGISTRATION = 'true';

export async function startTestServer() {
  const { app } = await import('../src/app.js');
  const { connectDatabase } = await import('../src/config/database.js');
  await connectDatabase();
  if (mongoose.connection.readyState !== 1) throw new Error('Tests need MongoDB running locally.');

  const server = await new Promise((resolve) => {
    const instance = app.listen(0, () => resolve(instance));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;

  async function request(method, path, { body, rawBody, token } = {}) {
    const response = await fetch(baseUrl + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: rawBody ?? (body && JSON.stringify(body)),
    });
    const text = await response.text(); // 204 responses have no body
    return { status: response.status, body: text ? JSON.parse(text) : null };
  }

  // Creates a user and returns a request function that is logged in as them.
  async function signUp(email) {
    const { body } = await request('POST', '/auth/register', {
      body: { name: 'Test Student', email, password: 'long-enough' },
    });
    return (method, path, data) => request(method, path, { body: data, token: body.token });
  }

  async function stop() {
    if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }

  return { request, signUp, stop };
}
