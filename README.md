# SmartNotes AI 📚🤖

**SmartNotes AI** is an intelligent educational platform designed to help students understand their courses, revise efficiently, and evaluate their knowledge using Artificial Intelligence.

The platform allows students to upload course materials or enter course content, generate AI-powered summaries, create personalized multiple-choice quizzes (QCM), and track their learning progress.

It also provides an administration space for managing students, subjects, courses, communications, notifications, and system activities.

---

## ✨ Main Features

### 👨‍🎓 Student Space

- User authentication and profile management.
- Access to available subjects and courses.
- Upload course documents and submit course content.
- Generate AI-powered course summaries.
- Generate multiple-choice quizzes (QCM) automatically.
- Take quizzes and receive corrections.
- View scores and explanations for answers.
- Track learning progress.
- Receive notifications.
- Communicate with administrators and other students through messaging.

### 🛠️ Administration Space

- Admin dashboard.
- Admin profile management.
- Student account management.
- Activate and deactivate student accounts.
- Subject and course management.
- Monitor student activities.
- System activity logs (audit trail).
- Manage notifications.
- Messaging with students.
- Monitor platform activity.

### 🤖 Artificial Intelligence

SmartNotes AI integrates locally hosted Artificial Intelligence using **Ollama** and the **Llama 3.2 (3B)** model.

The AI system includes specialized agents:

- **CourseAnalyst:** Analyzes course content.
- **CourseSummaryStreamer:** Generates course summaries.
- **CourseQuizAgent:** Creates multiple-choice questions based on course content.
- **CourseToolTester:** Supports testing and validation of AI tools.

The platform also includes the `SearchCourseContent` tool to support searching within course content.

**AI workflow:**

1. The student provides course content.
2. The AI analyzes the submitted material.
3. The platform generates a structured summary.
4. The AI creates a QCM based on the course.
5. The student answers the questions.
6. The platform evaluates the answers and displays the score, corrections, and explanations.

The AI runs locally through Ollama rather than relying on a paid cloud AI API.

---

## 🧰 Technologies Used

| Category | Technologies |
|---|---|
| Backend | Laravel 13, PHP |
| Frontend | React, TypeScript, Inertia.js |
| Styling | CSS, JavaScript |
| Database | MySQL |
| Artificial Intelligence | Ollama, Llama 3.2 (3B) |
| Real-time Communication | Laravel Reverb |
| Background Processing | Laravel Queues and Jobs |
| Version Control | Git, GitHub |

---

## 🏗️ Project Architecture

The application follows a client-server architecture:

- **Frontend:** React and Inertia.js provide the user interface.
- **Backend:** Laravel handles business logic, authentication, database operations, and application services.
- **Database:** MySQL stores users, subjects, courses, quizzes, questions, messages, notifications, and activity records.
- **AI Engine:** Ollama executes the local language model used for course analysis, summaries, and quiz generation.
- **Background Jobs:** Laravel queues handle asynchronous tasks.
- **Real-time Communication:** Laravel Reverb supports real-time communication features.

---

## ⚙️ Installation and Configuration

### 1. Clone the repository

```bash
git clone https://github.com/houasamina564/SmartNotes-AI.git
cd SmartNotes-AI
```

### 2. Install PHP dependencies

```bash
composer install
```

### 3. Install frontend dependencies

```bash
npm install
```

### 4. Configure environment variables

Copy the example environment file:

```bash
cp .env.example .env
```

Generate the application key:

```bash
php artisan key:generate
```

Configure your database connection in `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=smartnotes
DB_USERNAME=root
DB_PASSWORD=
```

Update these values according to your local MySQL configuration.

### 5. Run database migrations

```bash
php artisan migrate
```

If the project requires initial data, run:

```bash
php artisan db:seed
```

### 6. Configure Ollama

Install Ollama and download the required model:

```bash
ollama pull llama3.2:3b
```

Make sure the Ollama service is running and that the application is configured to connect to its API.

### 7. Start the application

Start the Laravel development server:

```bash
php artisan serve
```

Start the frontend development server in another terminal:

```bash
npm run dev
```

Start the queue worker:

```bash
php artisan queue:work
```

Start Laravel Reverb if real-time communication is enabled:

```bash
php artisan reverb:start
```

---

## 🔐 Environment Variables

The application requires environment configuration for:

- Database connection.
- Laravel application key.
- AI/Ollama API connection.
- Queue configuration.
- Broadcasting and Reverb configuration.

Never commit your `.env` file or expose private credentials.

---

## 🎯 Project Objectives

SmartNotes AI aims to:

- Simplify the revision process.
- Help students understand complex course materials.
- Automate summary and quiz generation.
- Provide immediate feedback through quiz corrections.
- Centralize educational resources.
- Improve communication between students and administrators.
- Facilitate academic management through an administration dashboard.

---

## 👩‍💻 Author

**Amina Houas**

GitHub: [@houasamina564](https://github.com/houasamina564)

---

## 📄 License

This project is developed for educational and academic purposes.
