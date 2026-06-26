<p align="center">
  <img src="./images/Wuzzuf.png" width="900"/>
</p>

---
# 🚀 Wuzzuf Job Scraper

A professional web scraping tool built with **Node.js** and **Playwright** to automatically collect job listings from Wuzzuf based on any search keyword.

The scraper authenticates the user, searches for jobs, extracts detailed information from every job posting, and exports the collected data into **JSON** and **CSV** formats.


---

## ✨ Key Highlights

This project demonstrates a complete end-to-end web scraping workflow using Playwright and Node.js, including:

- 🔐 **Persistent Authentication**
  - Manual login is required only on the first run.
  - The authenticated session is saved using Playwright Storage State.
  - Existing sessions are automatically reused.
  - Expired sessions are detected and recreated automatically.

- 🔍 **Automated Job Discovery**
  - Searches Wuzzuf using any keyword.
  - Traverses multiple result pages.
  - Collects unique job URLs while preventing duplicates.

- 📄 **Detailed Data Extraction**
  - Visits every collected job page.
  - Extracts structured job information.
  - Handles missing or optional fields safely.

- 📊 **Data Export**
  - Exports results to JSON.
  - Exports results to CSV.
  - Produces clean, structured datasets for further analysis.

- ⚙️ **Robust Scraping Logic**
  - Safe DOM querying.
  - Centralized selectors.
  - Automatic delays between requests.
  - Graceful error handling.
  - Page cleanup after every request.

- 🧩 **Clean Project Architecture**
  - Modular codebase.
  - Reusable helper functions.
  - Separation of concerns.
  - Easy to maintain and extend.

---

## 📌 Features

### 🔐 Smart Authentication

- Manual login only on the first run.
- Saves the authenticated session using Playwright Storage State.
- Automatically reuses saved sessions.
- Detects expired sessions and requests re-authentication only when necessary.

---

### 🔍 Job Search

- Search jobs using any keyword.
- Automatically navigates through multiple result pages.
- Collects unique job URLs.
- Prevents duplicate job collection.

Example:

```bash
npm start "Node.js"
```

or

```bash
npm start "React"
```

---

### 📄 Job Details Extraction

The scraper visits every collected job page and extracts:

- Job Title
- Company Name
- Location
- Career Level
- Years of Experience
- Employment Type
- Workplace Type
- Posted Date
- Salary
- Education Level
- Categories
- Skills
- Job Description
- Job Requirements
- Original Job URL
- Scraping Timestamp

---

### 📊 Export Options

The extracted data is automatically exported into:

- JSON
- CSV

making it easy to analyze or import into databases.

---

### 📝 Logging System

Custom logger providing:

- Information logs
- Debug logs
- Error logs
- Success logs

Example:

```
[INFO] Searching jobs...
[✓] Authentication successful
[INFO] Exporting data...
```

---

### 🛡 Error Handling

The scraper safely handles:

- Missing elements
- Invalid selectors
- Empty search results
- Failed page loading
- Session expiration
- Export failures

without crashing the application.

---

### ♻️ Clean Architecture

The project is fully modular.

```
index.js
│
├── login.js
│
├── scraper.js
│
├── exporter.js
│
└── logger.js
```

Each module has a single responsibility.

---

## ⚙️ Technologies

- Node.js
- Playwright
- JavaScript (ES Modules)
- csv-writer

---

## 📂 Project Structure

```
.
├── images/
│   ├── CVS output.png
│   ├── json output.png
│   ├── json output 2.png
│   ├── Terminal 1.png
|   └── Terminal 2 .png
│
├── auth/
│   └── storageState.json
│
├── output/
│   ├── jobs.json
│   └── jobs.csv
│
├── src/
│   ├── exporter.js
│   ├── index.js
│   ├── logger.js
│   ├── login.js
│   └── scraper.js
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

---

## 🚀 Installation

Clone the repository

```bash
git clone https://github.com/your-username/wuzzuf-job-scraper.git
```

Move into the project

```bash
cd wuzzuf-job-scraper
```

Install dependencies

```bash
npm install
```

---

## ▶️ Usage

Run the scraper

```bash
node index.js "Node.js"
```

The scraper will automatically:

1. Open the browser.
2. Authenticate the user.
3. Search for jobs.
4. Collect all job links.
5. Visit every job page.
6. Extract job information.
7. Export JSON and CSV files.
8. Close the browser.

---

## 📦 Output

After execution:

```
output/
├── jobs.json
└── jobs.csv
```

---

## 🔄 Authentication Flow

```
First Run
    │
    ▼
Manual Login
    │
    ▼
Save Storage State
    │
    ▼
Next Runs
    │
    ▼
Load Saved Session
    │
    ▼
Session Valid?
 ┌───────────────┐
 │      Yes      │
 └──────┬────────┘
        │
        ▼
 Continue Scraping

        OR

        ▼
Session Expired
        │
        ▼
Login Again
        │
        ▼
Update Storage State

```

## 🧠 Project Workflow

```
User Search Keyword
        │
        ▼
Authentication
        │
        ▼
Search Result Pages
        │
        ▼
Collect Job URLs
        │
        ▼
Visit Each Job
        │
        ▼
Extract Job Information
        │
        ▼
Export JSON & CSV
```

---

## 💡 Design Principles

- Modular Architecture
- Single Responsibility Principle
- Reusable Helper Functions
- Centralized Selectors
- Safe DOM Access
- Graceful Error Handling
- Session Persistence
- Clean Logging



## 📸 Example Output

```json
{
    "title": "Technical Lead – Full Stack Developer",
    "company": "Ayvo",
    "location": "Makkah, Saudi Arabia",
    "careerLevel": "Experienced (Non-Manager)",
    "experience": "3 to 5 years",
    "employmentType": "Full Time",
    "workplaceType": "Remote",
    "postedDate": "posted 21 days ago",
    "salary": "Confidential",
    "educationLevel": "Not Specified",
    "categories": [
      "IT/Software Development"
    ],
    "skills": [
      "IT/Software Development",
      "Computer Science",
      "React",
      "Next.js",
      "Node.js",
      "Express.js",
      "AWS Cloud",
      "RESTful APIs",
      "Docker",
      "HTML",
      "MongoDB",
      "JavaScript",
      "Agile",
      "Typescript"
    ],
    "description": "We are seeking an experienced and highly skilled Technical Lead – Full Stack Developer to join our team. The ideal candidate will lead the design and development of scalable web applications while providing technical guidance and mentorship to the development team. This role combines hands-on full-stack development with architectural ownership and team leadership, using modern technologies such as React, Next.js, Node.js, and AWS.Key Responsibilities:Lead the design, development, and maintenance of web applications using React and Next.js for the front end.Architect and oversee the development of robust and scalable back-end services using Node.js, Express, and NestJS.Design, implement, and optimize PostgreSQL database schemas and queries.Define and maintain system architecture leveraging AWS cloud services, ensuring scalability, security, and reliability.Guide the use of Docker and containerization to streamline development and deployment processes.Provide technical leadership and mentorship to the development team, ensuring high code quality and best practices.Collaborate with product managers, designers, and stakeholders to translate business requirements into technical solutions.Establish coding standards, development workflows, and best practices across the team.Review code, perform technical evaluations, and ensure adherence to architecture and design principles.Integrate RESTful APIs and third-party services into applications.Optimize applications for performance, speed, and scalability.Oversee version control strategies using Git and ensure effective collaboration.Participate in system design, testing, debugging, and deployment processes.Drive continuous improvement in system reliability, performance, and development processes.",
    "requirements": "Bachelor’s degree in Computer Science, Engineering, or a related field (or equivalent practical experience).Minimum of 5 years of experience in full-stack web development, with experience in a technical leadership role.Strong proficiency in HTML, CSS, and JavaScript, with a primary focus on React.Advanced experience with the Next.js framework.Expertise in back-end technologies including Node.js, Express, and NestJS.Strong knowledge of database systems such as PostgreSQL, and familiarity with MongoDB, DynamoDB, and Redis.Proven experience with the AWS cloud platform, including services such as EC2, S3, Lambda, RDS, SQS, and EventBridge.Hands-on experience with containerization tools such as Docker.Proven experience with DevOps practices, including CI/CD pipelines.Proficiency in TypeScript for both front-end and back-end development.Strong understanding of RESTful API design principles.Strong experience in system architecture and technical decision-making.Excellent problem-solving skills, attention to detail, and ability to lead and collaborate with a team.Bonus Skills:Experience with modern UI libraries and utilities such as Tailwind CSS, Mantine, or Ant Design.Familiarity with tRPC for API development.Experience in system design for high-traffic or enterprise-level applications.Exposure to microservices architecture and event-driven systems.Experience working in Agile/Scrum environments as a technical lead.",
    "jobUrl": "https://wuzzuf.net/saudi/jobs/p/v40yllbxu3v2-technical-lead-full-stack-developer-ayvo-makkah-saudi-arabia",
    "scrapedAt": "2026-06-26T13:35:09.947Z"
  }
```

---

## 🎯 What This Project Demonstrates

This project demonstrates practical experience in:
- Authentication using Playwright Storage State
- Browser Context Management
- Session Persistence
- Automated Job Discovery
- Multi-page Navigation
- Data Extraction from Dynamic Web Pages
- DOM Traversal & CSS Selectors
- Modular Node.js Application Design
- Error Recovery & Fault Tolerance
- Structured Data Export (JSON & CSV)
- Clean Logging & Debugging
- Reusable Helper Utilities
---

## 🛠 Skills Demonstrated

This project demonstrates practical experience with:

- Playwright Browser Automation
- Web Scraping
- Session Persistence
- Authentication Management
- Browser Context & Storage State
- DOM Traversal
- CSS Selectors
- Data Extraction
- Pagination Handling
- Duplicate Prevention
- Asynchronous JavaScript
- Error Handling
- Modular Architecture
- File System Operations
- JSON & CSV Export
- Clean Code Principles
- Logging System
- Project Structure Design

## ⚠️ Disclaimer

This project is intended for educational and portfolio purposes only.

Please respect Wuzzuf's Terms of Service and avoid sending excessive requests to their servers.

---

## 👨‍💻 Author

**Mohamed Ali**

Backend Developer | Node.js | Playwright | Web Automation

If you like this project, consider giving it a ⭐ on GitHub.