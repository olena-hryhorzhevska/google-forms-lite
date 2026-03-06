# Google Forms Lite Clone

A simplified clone of Google Forms built as a full-stack TypeScript application. This project demonstrates building a React application that communicates with a GraphQL API, including form creation, submission, and response viewing.

> This project was created as part of a Front-End Developer test task.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Features](#features)
- [GraphQL API](#graphql-api)
- [Getting Started](#getting-started)
- [Project Architecture](#project-architecture)
- [Pages](#pages)
- [Testing the API](#testing-the-api)
- [Author](#author)

---

## Tech Stack

### Frontend
- **React** - UI library
- **TypeScript** - Type safety
- **Redux Toolkit** - State management
- **RTK Query** - API communication
- **React Router** - Navigation
- **CSS Modules** - Styling

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **GraphQL** - API query language
- **Apollo Server** - GraphQL server
- **In-memory data store** - Data persistence

---

## Project Structure

```
google-forms-lite/
├── client/          # React frontend application
├── server/          # GraphQL backend server
└── README.md        # Project documentation
```

---

## Features

### 📝 Form Builder

Create new forms with:
- **Title** and **Description**
- **Multiple questions** with different types

**Supported question types:**
- Text
- Multiple Choice
- Checkbox
- Date

For multiple choice and checkbox questions, users can add multiple options.

### ✍️ Form Filling

Users can open a form and submit answers with:
- Text input fields
- Radio buttons
- Checkboxes
- Date picker

**Validation includes:**
- Required field validation
- Date validation (only future dates allowed)

### 📊 Responses View

View all submitted responses for a specific form. Responses are displayed in a readable format with answers linked to their questions.

---

## GraphQL API

The server exposes the following queries and mutations.

### Queries

#### Get all forms

```graphql
query {
  forms {
    id
    title
    description
    createdAt
  }
}
```

#### Get single form

```graphql
query {
  form(id: "FORM_ID") {
    id
    title
    description
    questions {
      id
      title
      type
    }
  }
}
```

#### Get responses for a form

```graphql
query {
  responses(formId: "FORM_ID") {
    id
    formId
    createdAt
    answers {
      questionId
      valueText
      valueDate
      valueOptions
    }
  }
}
```

### Mutations

#### Create Form

```graphql
mutation {
  createForm(
    title: "Example Form"
    description: "Demo"
  ) {
    id
    title
  }
}
```

#### Submit Response

```graphql
mutation {
  submitResponse(
    formId: "FORM_ID"
    answers: []
  ) {
    id
  }
}
```

---

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Install dependencies**

   Run in the project root:
   ```bash
   npm install
   ```

2. **Start the server**

   ```bash
   cd server
   npm run dev
   ```

   Server will run at: `http://localhost:4000`

3. **Start the client**

   Open another terminal:
   ```bash
   cd client
   npm run dev
   ```

   Client will run at: `http://localhost:5173`

### Alternative: Run both at once

From the root folder:
```bash
npm run dev
```

This will start both server and client concurrently.

---

## Project Architecture

### Backend

The GraphQL server includes:
- Schema definitions
- Resolvers
- In-memory store
- Queries and mutations

Data is stored using JavaScript `Map` structures.

### Frontend

The React application uses:
- **Redux Toolkit** for state management
- **RTK Query** for API communication
- **React Router** for page navigation

Business logic for form filling is separated into service utilities.

### Data Storage

⚠️ **Important:** The application uses an in-memory data store.

This means:
- Data exists only while the server is running
- Restarting the server resets all forms and responses

This approach was chosen to keep the project simple and focused on application architecture.

---

## Pages

### Homepage `/`

Displays all forms with options to:
- Fill the form
- View responses
- Create new form

### Form Builder `/forms/new`

Allows users to:
- Create forms
- Add questions
- Define options
- Save forms

### Form Filler `/forms/:id/fill`

Displays the form and allows users to submit answers. Includes validation and success feedback.

### Form Responses `/forms/:id/responses`

Displays all submitted responses for the selected form.

---

## Testing the API

GraphQL queries can be tested directly using:

**Apollo GraphQL Playground:** `http://localhost:4000/graphql`

The playground allows manual testing of queries and mutations.

---

## Notes

This project focuses on demonstrating:
- Full-stack TypeScript development
- GraphQL API design
- State management with Redux Toolkit
- API communication using RTK Query
- Clean project architecture

---

## Author

**Olena Hryhorzhevska**