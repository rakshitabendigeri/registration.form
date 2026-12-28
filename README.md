# Student Online Application and Registration Form

**Course:** BCSL504 – Web Technology Lab (Assignment 2)  
**Type:** Individual College Lab Assignment  
**Technologies:** HTML5, CSS3, JavaScript, jQuery (CDN), PHP (no database, no React/Angular/Bootstrap)

---

## Project Structure

```text
WEB_REGISTRATION_PROJECT/
├── index.html     # Student registration form (HTML5)
├── style.css      # Navy blue, white & light blue responsive theme (CSS3)
├── script.js      # Client-side validation (JavaScript) & interactive effects (jQuery)
├── process.php    # Receives POST data, validates, escapes output & shows summary (PHP)
└── README.md      # Project guide, local testing & hosting instructions
```

*(Note: In your local folder, keep all 5 files inside the same folder so relative links like `style.css`, `script.js`, and `process.php` work properly.)*

---

## Features Included

- **Complete Form Fields:** Full Name, Date of Birth, Gender, Email Address, Mobile Number, Address, Course Applying For, Educational Qualification, Skills (multiple checkboxes), and Declaration checkbox.
- **Responsive Design:** Clean navy blue, white, and light blue theme that adapts to desktop, tablet, and mobile screens, with header, footer, and print-friendly summary layout.
- **JavaScript Validation:** Checks all required fields, email format, 10-digit mobile number format, valid date of birth (not in the future), at least one skill, and declaration acceptance. Stops form submission when invalid.
- **jQuery Interactive Features:**
  - Highlights invalid fields with red borders, light red background, inline error messages, and a short shake animation.
  - Shows a smooth error summary banner (`slideDown`) and scrolls to it.
  - Highlights selected gender/skill chips.
  - Live character counter for Address and live count for selected Skills.
  - Smooth fade-in reveal effect on both the form and the PHP application summary page.
- **PHP Processing & Security (`process.php`):**
  - Accepts data via `POST` (handles direct `GET` visits gracefully).
  - Re-validates every field on the server side (including email with `filter_var`, 10-digit mobile with `preg_match`, real calendar date check, and allow-lists for dropdowns/radios/checkboxes).
  - Escapes all output using `htmlspecialchars(..., ENT_QUOTES, 'UTF-8')` to prevent HTML injection (XSS).
  - Displays a professional application summary page with a success banner, reference number, timestamp, Print button, and Submit Another Application button.
  - **No database required.**

---

## How the Project Works (Simple Flow)

1. The student opens `index.html` in a browser.
2. When the student clicks **Submit Application**, `script.js` checks every field first (client-side validation).
3. If anything is missing or invalid, submission is stopped and jQuery highlights the errors smoothly.
4. If everything is valid, the browser sends the form data using `POST` to `process.php`.
5. `process.php` receives `$_POST` values, validates them again on the server (server-side validation), escapes all text safely with `htmlspecialchars()`, and displays the formatted summary page.
6. When `process.php` loads, jQuery fades in the summary card smoothly.

---

## How to Test PHP Locally

> **Important:** Double-clicking `index.html` directly (`file://...`) will NOT execute `process.php`. You must run it through a local PHP server.

### Option 1: Using PHP Built-in Server (Fastest)
1. Install PHP (if not already installed).
2. Open a terminal inside this project folder.
3. Run:
   ```bash
   php -S localhost:8000
   ```
4. Open your browser and visit:
   ```text
   http://localhost:8000/index.html
   ```

### Option 2: Using XAMPP (Popular for College Labs)
1. Download and install **XAMPP** from https://www.apachefriends.org/.
2. Copy this project folder into:
   ```text
   C:\xampp\htdocs\WEB_REGISTRATION_PROJECT
   ```
3. Open **XAMPP Control Panel** and click **Start** next to **Apache**. (You do **not** need MySQL since there is no database.)
4. Open your browser and visit:
   ```text
   http://localhost/WEB_REGISTRATION_PROJECT/
   ```

---

## Testing Checklist (For Lab Demo)

1. **Empty Submit Test:** Click **Submit Application** with empty fields → Submission must stop, all required fields highlight in red, and the top error summary slides down.
2. **Invalid Email Test:** Type `abc@` or `student.com` → Shows email format error.
3. **Invalid Mobile Test:** Type `12345` or letters → Letters are ignored automatically; fewer than 10 digits shows an error.
4. **Future Date of Birth Test:** Try entering a future date → Blocked by date picker and JS/PHP validation.
5. **Unchecked Declaration Test:** Fill everything except Declaration → Submission is blocked.
6. **Valid Submit Test:** Fill all fields properly, select at least 1 skill, check Declaration, and click **Submit Application** → `process.php` displays a green success message and all entered details smoothly.
7. **Direct Access Test:** Visit `process.php` directly in the browser address bar → Displays *"No Form Submission Found"* with a link back to `index.html`.
8. **HTML Injection Safety Test:** Enter `<b>Test</b>` or `<script>alert(1)</script>` inside Full Name or Address → `process.php` displays the literal text safely without executing HTML/scripts.

---

## How to Host Online (PHP-Compatible Hosting)

> **Note:** **GitHub Pages** only supports static HTML, CSS, and JavaScript. It **cannot** execute PHP files (`process.php` will not run on GitHub Pages).

To host this project live online, use a **PHP-supported hosting platform** (such as InfinityFree, AwardSpace, GoogieHost, Hostinger, or any cPanel shared hosting):

1. Create an account on a PHP-compatible web host and open its **File Manager** (or connect via **FTP / FileZilla**).
2. Open the web root folder (usually named `public_html` or `htdocs`).
3. Upload all 5 files directly into that folder (or into a subfolder like `public_html/registration/`):
   - `index.html`
   - `style.css`
   - `script.js`
   - `process.php`
   - `README.md`
4. Open your hosting URL in a browser (for example: `https://your-site-name.example.com/`).
5. Fill out the form, submit it, and verify that `process.php` loads and displays the summary page properly.
