function validateTodoTitle(req, res, next) {
  const { body } = req;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Validation failed for new to-do item.',
      details: [
        {
          field: 'title',
          message: 'Request body must be a JSON object containing a non-empty "title" field.',
        },
      ],
    });
  }

  const { title } = body;

  if (title === undefined || title === null) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Validation failed for new to-do item.',
      details: [
        {
          field: 'title',
          message: 'The "title" field is required.',
        },
      ],
    });
  }

  if (typeof title !== 'string') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Validation failed for new to-do item.',
      details: [
        {
          field: 'title',
          message: 'The "title" field must be a string.',
        },
      ],
    });
  }

  const trimmedTitle = title.trim();

  if (trimmedTitle.length === 0) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Validation failed for new to-do item.',
      details: [
        {
          field: 'title',
          message: 'The "title" field must not be empty or whitespace only.',
        },
      ],
    });
  }

  req.body.title = trimmedTitle;
  return next();
}

module.exports = { validateTodoTitle };
