const express = require('express');
const { validateTodoTitle } = require('./middleware/validateTodo');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const todos = [];
let nextId = 1;

app.get('/todos', (req, res) => {
  res.json(todos);
});

app.post('/todos', validateTodoTitle, (req, res) => {
  const newTodo = {
    id: nextId++,
    title: req.body.title,
    completed: Boolean(req.body.completed),
  };

  todos.push(newTodo);
  res.status(201).json(newTodo);
});

// Handle malformed JSON request bodies with a clear 400 response
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid JSON payload.',
      details: [
        {
          field: 'body',
          message: err.message,
        },
      ],
    });
  }
  return next(err);
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = { app, todos };
