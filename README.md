# Todo Validation API

An Express.js To-Do API featuring custom request validation middleware for `POST /todos` to ensure every new to-do item includes a valid, non-empty `title` field.

## Features

- Custom `validateTodoTitle` Express middleware attached to `POST /todos`
- Validates that the request body is a JSON object containing a non-empty string `title`
- Rejects missing, `null`, empty, whitespace-only, non-string titles, missing/array bodies, and malformed JSON with HTTP `400 Bad Request` and structured error details
- Trims leading and trailing whitespace from valid `title` values
- Automated integration tests using Node's built-in test runner (`node:test`)

## Project Structure

```text
todo-validation-api/
├── middleware/
│   └── validateTodo.js   # Title validation middleware
├── test/
│   └── todos.test.js     # Automated tests for valid and invalid payloads
├── server.js             # Express app and route definitions
├── package.json
├── .gitignore
└── README.md
```

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended; uses `fetch` and `node:test`)
- npm

## Installation

```bash
git clone https://github.com/vinantrathod2-hub/todo-validation-api.git
cd todo-validation-api
npm install
```

## Running the Server

```bash
npm start
```

The server starts on `http://localhost:3000` (configurable via the `PORT` environment variable).

## API Endpoints

### `GET /todos`

Returns all stored to-do items.

**Response (`200 OK`)**

```json
[
  {
    "id": 1,
    "title": "Buy milk",
    "completed": false
  }
]
```

### `POST /todos`

Creates a new to-do item after validating `req.body.title` with `validateTodoTitle`.

**Headers**

```text
Content-Type: application/json
```

**Valid Request**

```json
{
  "title": "  Learn Express middleware  "
}
```

**Response (`201 Created`)**

```json
{
  "id": 1,
  "title": "Learn Express middleware",
  "completed": false
}
```

## Validation Rules & Error Responses

| Case | Example Payload | Status | `details[0].message` |
| --- | --- | --- | --- |
| Missing or non-object body | *(no body)* or `["item"]` | `400` | `Request body must be a JSON object containing a non-empty "title" field.` |
| Missing or `null` title | `{}` or `{ "title": null }` | `400` | `The "title" field is required.` |
| Non-string title | `{ "title": 123 }` | `400` | `The "title" field must be a string.` |
| Empty or whitespace-only title | `{ "title": "" }` or `{ "title": "   " }` | `400` | `The "title" field must not be empty or whitespace only.` |
| Malformed JSON | `{ bad json` | `400` | Parser error message (`field: "body"`) |

**Example Error Response (`400 Bad Request`)**

```json
{
  "error": "Bad Request",
  "message": "Validation failed for new to-do item.",
  "details": [
    {
      "field": "title",
      "message": "The \"title\" field must not be empty or whitespace only."
    }
  ]
}
```

## Testing

### Automated Tests

Run the test suite with:

```bash
npm test
```

On Windows PowerShell (if script execution is restricted), run:

```powershell
npm.cmd test
```

### Manual Testing with Postman

1. Start the server with `npm start`.
2. Send `POST` requests to `http://localhost:3000/todos` with header `Content-Type: application/json`.
3. Test valid payloads (e.g., `{"title": "Finish Task 3"}`) and invalid payloads (`{}`, `{"title": ""}`, `{"title": "   "}`, `{"title": 123}`).
4. Verify `201 Created` on valid requests and `400 Bad Request` with error `details` on invalid requests.
5. Send `GET http://localhost:3000/todos` to confirm only valid items were saved.

## Task Checklist

- [x] Create a validation function that checks `req.body.title`
- [x] Attach the middleware to the `POST /todos` route
- [x] Return `400 Bad Request` when validation fails
- [x] Include detailed error information in the response
- [x] Verify valid and invalid payloads via automated tests and document Postman steps
