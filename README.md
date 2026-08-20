# Library Book Management System

**Subject:** ITUE301 — Advanced Web Development Frameworks  
**Examination:** Open-Book Practical Examination (Set B)  
**Tech Stack:** React.js + Express.js + Node.js + MongoDB (Mongoose)

---

## 1. Project Overview
The **Library Book Management System** is a full-stack web application developed to digitize library records, including books, members, and borrowing transactions.

### Key Tasks & Features Implemented:
* **Task 1 — React Component Architecture:** Modular UI structure featuring `HomePage`, `BooksPage`, `BorrowPage`, and a reusable `BookCard` component with visual availability status badges (`Available` / `Not Available`).
* **Task 2 — React Routing & State Management:** Full SPA navigation using `react-router-dom` across `/`, `/books`, and `/borrow`. Controlled borrowing form powered by `useState` with live preview updates.
* **Task 3 — Express REST API + Middleware:** RESTful endpoints for books and borrowings, custom `requestLogger` middleware (`[METHOD] [PATH] [TIMESTAMP]`), and global error handling.
* **Task 4 — REST API Consumption:** Asynchronous `useEffect` fetching of `/api/v1/books` with state management for `data`, `loading`, and `error`.
* **Task 5 — MongoDB + Mongoose Schemas & Validation:** Mongoose models for `Book`, `Member`, and `Borrowing` with reference relations, unique constraints, enum validations, and structured error responses.

---

## 2. Environment Variables (.env)
Create a `.env` file inside the `backend/` folder (or reference `.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/library_management_db
```

---

## 3. Backend Setup & Run Instructions

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Start the Express server:
   ```bash
   node server.js
   # OR
   npm start
   ```
   *The server will run on `http://localhost:5000`.*

---

## 4. Frontend Setup & Run Instructions

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *The frontend application will run on `http://localhost:5173`.*

---

## 5. MongoDB Setup & Seeding

1. Make sure MongoDB Community Server is installed and running locally, or use a MongoDB Atlas connection URI.
2. Set your `MONGO_URI` in `backend/.env`.
3. To seed initial book data into MongoDB, send a `POST` request to:
   ```http
   POST http://localhost:5000/api/v1/seed-books
   ```

---

## 6. Report Screenshot Checkpoints

For your final PDF report (`[RollNo]_SetB_Report.pdf`), include the following 3 screenshots:
1. **Screenshot 1 — React Application:** Browser window showing `http://localhost:5173/books` with BookCards loaded.
2. **Screenshot 2 — REST API:** Postman or Thunder Client showing `GET http://localhost:5000/api/v1/books` returning status `200 OK`.
3. **Screenshot 3 — MongoDB:** MongoDB Compass or Atlas displaying the `books` or `borrowings` collection.
