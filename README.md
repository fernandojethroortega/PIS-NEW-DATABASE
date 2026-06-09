# Pagudpud Integrated School Faculty Management System

A beginner-friendly, GitHub Pages-ready Faculty Management System for Pagudpud Integrated School and other Philippine public schools.

This project uses only:

- HTML
- CSS
- JavaScript
- localStorage
- GitHub Pages HTTPS hosting

No paid hosting, no database, and no complicated backend are required for the demo version.

---

## Important Security Reminder

This project is for beginner learning and demo purposes only.

It uses `localStorage`, which means data is saved only inside the browser being used. This is not safe for real confidential school records.

For real school deployment, use:

- A secure backend server
- A real database
- Server-side authentication
- Password hashing
- HTTPS hosting
- Proper data privacy review
- DepEd and Data Privacy Act compliance

GitHub Pages already provides an HTTPS link, but GitHub Pages cannot securely store private faculty data because it is static hosting only.

---

## Demo Accounts

Use these accounts after opening the system:

### Administrator

Email:

```text
admin@pis.edu.ph
```

Password:

```text
admin123
```

### Teacher

Email:

```text
teacher@pis.edu.ph
```

Password:

```text
teacher123
```

---

## Features

### Administrator Features

- Sign in as Administrator
- View dashboard
- Manage teacher records
- Approve or activate teacher accounts
- Deactivate teacher accounts
- Add, edit, delete teacher profiles
- View all schedules
- Add, edit, delete schedules
- Detect possible schedule conflicts
- Monitor vacant and busy teachers
- Export teacher records to CSV
- Export schedules to CSV
- Print reports
- Manage school year and quarter settings

### Teacher Features

- Register account
- Sign in after approval
- Upload profile picture
- Edit personal and professional profile
- Add and update own teaching schedule
- View own timetable
- Use vacant teacher tracker
- Print or export available reports

### Real-Time Vacant Teacher Tracking

The system can show:

- Vacant Now
- Busy Now
- Vacant teachers by selected day and time
- Busy teachers by selected day and time

The tracker is based on the schedules encoded in the system.

---

## Project Structure

```text
faculty-management-system/
│
├── index.html
├── login.html
├── register.html
├── dashboard.html
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── app.js
│   │   ├── auth.js
│   │   ├── teachers.js
│   │   ├── schedules.js
│   │   └── reports.js
│   └── images/
│       └── school-logo.svg
└── README.md
```

---

# Beginner Guide

## Step 1: Download or copy the files

Download the project ZIP file, then extract it.

You should see a folder named:

```text
faculty-management-system
```

---

## Step 2: Open the project in VS Code

1. Open Visual Studio Code.
2. Click **File**.
3. Click **Open Folder**.
4. Choose the folder named **faculty-management-system**.
5. Click **Select Folder**.

---

## Step 3: Test the website on your computer

### Simple method

1. Open the folder.
2. Double-click `index.html`.
3. The website will open in your browser.

### Better method using VS Code Live Server

1. Open VS Code.
2. Go to Extensions.
3. Search for **Live Server**.
4. Install it.
5. Right-click `index.html`.
6. Click **Open with Live Server**.

---

## Step 4: Create a GitHub account

1. Go to GitHub.
2. Create an account or sign in.
3. Click the **+** button.
4. Choose **New repository**.

---

## Step 5: Create a GitHub repository

Use this repository name:

```text
faculty-management-system
```

Recommended settings:

- Public repository
- Do not add README because this project already has one

Click **Create repository**.

---

## Step 6: Upload the files to GitHub

1. Open your new repository.
2. Click **uploading an existing file**.
3. Drag all project files into GitHub.
4. Make sure `index.html` is in the main/root area, not inside another folder.
5. Click **Commit changes**.

Correct location:

```text
faculty-management-system/index.html
```

Wrong location:

```text
faculty-management-system/faculty-management-system/index.html
```

---

## Step 7: Enable GitHub Pages

1. Open your repository.
2. Click **Settings**.
3. On the left side, click **Pages**.
4. Under **Build and deployment**, choose:
   - Source: **Deploy from a branch**
   - Branch: **main**
   - Folder: **/root**
5. Click **Save**.

---

## Step 8: Open your HTTPS website link

After a few minutes, GitHub will show a link like:

```text
https://yourusername.github.io/faculty-management-system/
```

Open that link using:

- Laptop
- Desktop computer
- Android phone
- iPhone
- Tablet

This is your HTTPS-ready GitHub Pages website.

---

## Step 9: Sign in

Use the demo admin account:

```text
admin@pis.edu.ph
admin123
```

Or the demo teacher account:

```text
teacher@pis.edu.ph
teacher123
```

---

## Step 10: Add your own school logo

Replace this file:

```text
assets/images/school-logo.svg
```

You may also use a PNG file.

If your file is named:

```text
school-logo.png
```

Edit the image paths in the HTML files from:

```html
assets/images/school-logo.svg
```

to:

```html
assets/images/school-logo.png
```

---

## Common Problems and Fixes

### Problem: GitHub Pages shows 404

Check if `index.html` is in the root folder of your repository.

It should not be inside another extra folder.

### Problem: Login does not work

Use the exact demo account:

```text
admin@pis.edu.ph
admin123
```

Also check that your browser allows localStorage.

### Problem: My data disappeared

localStorage data is saved only in one browser and one device.

If you open the website on another phone or computer, it will use separate localStorage data.

### Problem: Teacher registration says pending

That is correct.

Sign in as Administrator, go to **Manage Teachers**, then click **Approve/Activate**.

---

## Suggested Next Improvements

For future advanced versions, you may add:

- Firebase database
- Supabase database
- Google Sheets connection
- Real server login
- Password hashing
- Email verification
- Cloud photo upload
- PDF export
- Excel export
- Google Workspace integration
- DepEd account login

---

## Credits

Prepared for:

```text
Pagudpud Integrated School
School ID: 500480
```

Built as a beginner-friendly static web app for GitHub Pages.
