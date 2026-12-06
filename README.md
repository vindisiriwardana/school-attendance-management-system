# 🏫 School Attendance Management System

A web-based and Android-compatible **School Attendance Management System** designed to simplify daily student attendance management for teachers.

The system allows teachers to securely log in, manage students by grade and class, mark daily attendance, view attendance records, and generate Excel-based attendance reports.

The application was developed as a practical real-world solution for school attendance management and is deployed using Firebase.

---

## 🚀 Live Application

🌐 **Web Application:**  
https://school-attendance-app-589b9.web.app

The application can be accessed using:

- 💻 Desktop / Laptop
- 📱 Android
- 🍎 iPhone / iPad

On Android and iOS, the web application can also be added to the home screen for an app-like experience.

---

## ✨ Key Features

### 🔐 Teacher Authentication
- Teacher registration and login
- Firebase Authentication
- Secure user-specific data access

### 👩‍🎓 Student Management
- Manage students by grade
- Manage classes from A–D
- Add student ID, name and gender
- Update student information
- Remove students when required

### 📝 Attendance Management
- Mark students as **Present** or **Absent**
- Attendance is managed for **Monday–Friday**
- Select attendance dates
- View attendance records
- Prevent weekend attendance marking

### 📊 Attendance Reports
- Weekly attendance calculations
- Monthly attendance records
- Attendance summaries
- Excel report generation
- Excel reports follow the school's attendance template

### ☁️ Cloud Data Storage
- Student and attendance data are stored using **Cloud Firestore**
- Data can be synchronized with the authenticated teacher account
- Local storage is also used for application-level data persistence

### 📱 Mobile Application
The web application is packaged as an Android application using **Capacitor by Ionic**.

The Android version is built using:

- Capacitor
- Android Studio
- Gradle

The final application can be distributed as an Android APK.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | User interface and responsive design |
| JavaScript | Application logic and functionality |
| Firebase Authentication | Teacher authentication |
| Cloud Firestore | Cloud database |
| Firebase Hosting | Web application deployment |
| Capacitor | Web-to-mobile application conversion |
| Android Studio | Android application development and APK generation |
| ExcelJS / Excel libraries | Attendance report generation |
| LocalStorage | Local application data persistence |

---

## 🏗️ System Architecture

```text
                ┌──────────────────────┐
                │      Teacher         │
                └──────────┬───────────┘
                           │
                           ▼
                ┌──────────────────────┐
                │   Web Application    │
                │ HTML / CSS / JS      │
                └──────────┬───────────┘
                           │
             ┌─────────────┴─────────────┐
             │                           │
             ▼                           ▼
   ┌──────────────────┐        ┌──────────────────┐
   │ Firebase         │        │ Local Storage    │
   │ Authentication   │        │                  │
   └──────────────────┘        └──────────────────┘
             │
             ▼
   ┌──────────────────────────┐
   │ Cloud Firestore          │
   │ Student & Attendance     │
   │ Data                     │
   └──────────────────────────┘

                           │
                           ▼
                ┌──────────────────────┐
                │ Excel Attendance     │
                │ Report Generation    │
                └──────────────────────┘


        Web Application
              │
              ▼
        ┌──────────────┐
        │  Capacitor   │
        └──────┬───────┘
               │
               ▼
        ┌──────────────┐
        │ Android      │
        │ Studio       │
        └──────┬───────┘
               │
               ▼
             APK
```

---

## 📱 Mobile Application

The system was originally developed as a web application and later converted into an Android application using **Capacitor**.

Capacitor packages the existing HTML, CSS and JavaScript application inside a native Android project.

### Web → Android Process

```text
HTML + CSS + JavaScript
          ↓
       Capacitor
          ↓
    Android Project
          ↓
     Android Studio
          ↓
         APK
```

This approach allows the same application logic to be reused across the web and Android versions.

---

## 📂 Project Structure

```text
school-attendance-app/
│
├── www/
│   ├── index.html
│   ├── script.js
│   ├── style.css
│   ├── manifest.json
│   ├── sw.js
│   ├── kids-banner.png
│   └── attendance-template.xlsx
│
├── android/
│   └── Android native project
│
├── firebase.json
├── capacitor.config.ts
├── package.json
└── README.md
```

---

## 🔥 Firebase

The application uses Firebase for:

- Teacher authentication
- Cloud data storage
- Web hosting

### Firestore Data Structure

```text
teachers
   │
   └── {teacher UID}
          │
          └── appData
                 │
                 └── main
                      ├── classData
                      └── updatedAt
```

Each authenticated teacher's application data is associated with their Firebase user account.

---

## 📑 Attendance Workflow

```text
Teacher Login
      ↓
Select Grade
      ↓
Select Class
      ↓
View Students
      ↓
Select Date
      ↓
Mark Present / Absent
      ↓
Save Attendance
      ↓
Store Data
      ↓
View Weekly / Monthly Records
      ↓
Generate Excel Report
```

---

## 📊 Excel Reporting

The system can generate attendance reports based on the school's Excel attendance template.

The generated report includes:

- Student names
- Daily attendance
- Weekly totals
- Monthly attendance information
- Overall attendance totals

Attendance is restricted to **Monday–Friday**, excluding Saturday and Sunday.

---

## 🔒 Security & Privacy

This project is intended for real-world school usage.

For public source-code distribution:

- Real student names should not be committed to the repository.
- Real attendance records should not be committed.
- Passwords and private credentials must never be committed.
- Firebase Authentication and Firestore Security Rules should be configured appropriately.
- Sample or dummy student data should be used for demonstration purposes.

---

## ⚙️ Running the Project Locally

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd school-attendance-app
```

### 2. Install dependencies

```bash
npm install
```

### 3. Run / deploy the web application

The application can be served from the `www` directory and deployed using Firebase Hosting.

### 4. Sync with Android

```bash
npx cap sync android
```

### 5. Open Android Studio

```bash
npx cap open android
```

### 6. Build APK

Use Android Studio:

```text
Build
→ Generate App Bundles or APKs
→ Generate APKs
```

---

## 🌐 Deployment

The web application is deployed using Firebase Hosting.

The application can be accessed from:

**https://school-attendance-app-589b9.web.app**

When the web application is updated, the latest version can be deployed using:

```bash
firebase deploy --only hosting
```

---

## 📱 Updating the Android Application

When the web application code is changed:

```bash
npx cap sync android
```

Then open Android Studio:

```bash
npx cap open android
```

and generate a new APK.

---

## 🎯 Project Objectives

The main objectives of the system are:

1. Reduce manual attendance management.
2. Provide a simple interface for teachers.
3. Digitally store student attendance records.
4. Provide cloud-based data persistence.
5. Generate structured attendance reports.
6. Support both web and Android platforms.
7. Reduce the time required for preparing attendance reports.

---

## 💡 Real-World Application

This system was developed with a practical school environment in mind rather than as a purely academic demonstration project.

The application addresses a real administrative requirement:

> **Managing student attendance efficiently and generating structured attendance records for teachers.**

The system can be extended in the future with features such as:

- Admin dashboard
- Multiple teacher roles
- School-wide attendance analytics
- Parent notifications
- Attendance percentage dashboards
- PDF report generation
- Advanced role-based access control
- Backup and data recovery

---

## 👩‍💻 Developer

**Developed as a real-world School Attendance Management System**

### Technologies

`HTML` `CSS` `JavaScript` `Firebase` `Firestore` `Capacitor` `Android Studio`

---

## 📌 Project Status

🟢 **Active / Deployed**

The system is currently deployed as a web application and has an Android APK version generated using Capacitor.