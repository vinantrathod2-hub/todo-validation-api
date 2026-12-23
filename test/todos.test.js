const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { app, todos } = require('../server');

let server;
let baseUrl;

before(() => {
  return new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(() => {
  return new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

beforeEach(() => {
  todos.length = 0;
});

async function postTodo(body, rawBody) {
  return fetch(`${baseUrl}/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: rawBody !== undefined ? rawBody : JSON.stringify(body),
  });
}

describe('POST /todos validation middleware', () => {
  it('accepts a valid to-do item and trims surrounding whitespace', async () => {
    const res = await postTodo({ title: '  Buy milk  ' });
    assert.equal(res.status, 201);

    const data = await res.json();
    assert.equal(data.title, 'Buy milk');
    assert.equal(data.completed, false);
    assert.equal(typeof data.id, 'number');

    const listRes = await fetch(`${baseUrl}/todos`);
    assert.equal(listRes.status, 200);
    const list = await listRes.json();
    assert.equal(list.length, 1);
    assert.equal(list[0].title, 'Buy milk');
  });

  it('returns 400 when title is missing', async () => {
    const res = await postTodo({});
    assert.equal(res.status, 400);

    const data = await res.json();
    assert.equal(data.error, 'Bad Request');
    assert.equal(data.details[0].field, 'title');
    assert.match(data.details[0].message, /required/i);
    assert.equal(todos.length, 0);
  });

  it('returns 400 when title is null', async () => {
    const res = await postTodo({ title: null });
    assert.equal(res.status, 400);

    const data = await res.json();
    assert.equal(data.error, 'Bad Request');
    assert.equal(data.details[0].field, 'title');
    assert.match(data.details[0].message, /required/i);
  });

  it('returns 400 when title is an empty string', async () => {
    const res = await postTodo({ title: '' });
    assert.equal(res.status, 400);

    const data = await res.json();
    assert.equal(data.error, 'Bad Request');
    assert.equal(data.details[0].field, 'title');
    assert.match(data.details[0].message, /empty/i);
  });

  it('returns 400 when title is whitespace only', async () => {
    const res = await postTodo({ title: '   \t\n  ' });
    assert.equal(res.status, 400);

    const data = await res.json();
    assert.equal(data.error, 'Bad Request');
    assert.equal(data.details[0].field, 'title');
    assert.match(data.details[0].message, /empty/i);
  });

  it('returns 400 when title is not a string', async () => {
    const res = await postTodo({ title: 123 });
    assert.equal(res.status, 400);

    const data = await res.json();
    assert.equal(data.error, 'Bad Request');
    assert.equal(data.details[0].field, 'title');
    assert.match(data.details[0].message, /string/i);
  });

  it('returns 400 when no body is sent', async () => {
    const res = await fetch(`${baseUrl}/todos`, { method: 'POST' });
    assert.equal(res.status, 400);

    const data = await res.json();
    assert.equal(data.error, 'Bad Request');
    assert.equal(data.details[0].field, 'title');
  });

  it('returns 400 when request body is an array', async () => {
    const res = await postTodo(['Buy milk']);
    assert.equal(res.status, 400);

    const data = await res.json();
    assert.equal(data.error, 'Bad Request');
    assert.equal(data.details[0].field, 'title');
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await postTodo(undefined, '{ bad json');
    assert.equal(res.status, 400);

    const data = await res.json();
    assert.equal(data.error, 'Bad Request');
    assert.equal(data.details[0].field, 'body');
  });
});
