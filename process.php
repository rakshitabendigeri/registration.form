<?php
/* =========================================================
   Student Online Application & Registration Form
   Server-Side Processing & Validation (process.php)
   ========================================================= */

// Set local timezone so submission date/time is accurate
date_default_timezone_set('Asia/Kolkata');

/**
 * Helper function to safely escape output before printing to HTML.
 * Prevents HTML injection / Cross-Site Scripting (XSS).
 */
function safeOutput($value) {
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}

/**
 * Helper function to trim leading and trailing whitespace from text inputs.
 */
function cleanInput($value) {
    return is_string($value) ? trim($value) : '';
}

// Allowed values for dropdowns, radio buttons, and checkboxes
$allowedGenders = ['Male', 'Female', 'Other'];

$allowedCourses = [
    'B.E. / B.Tech (Computer Science)',
    'B.E. / B.Tech (Information Science)',
    'B.E. / B.Tech (Electronics & Communication)',
    'BCA (Bachelor of Computer Applications)',
    'MCA (Master of Computer Applications)',
    'M.Tech (Data Science & AI)'
];

$allowedQualifications = [
    'SSLC / 10th Standard',
    'PUC / 12th Standard',
    'Diploma in Engineering',
    "Bachelor's Degree (UG)",
    "Master's Degree (PG)"
];

$allowedSkills = [
    'HTML5 & CSS3',
    'JavaScript / jQuery',
    'PHP',
    'Python',
    'Java',
    'C / C++',
    'SQL / Databases',
    'Communication'
];

// Track request status and validation errors
$isPostRequest = ($_SERVER['REQUEST_METHOD'] === 'POST');
$errors = [];

// Variables to hold validated application data
$fullName = '';
$dob = '';
$dobFormatted = '';
$gender = '';
$email = '';
$mobile = '';
$address = '';
$course = '';
$qualification = '';
$selectedSkills = [];
$declaration = '';
$referenceId = '';
$submittedAt = '';

// Process form only when submitted via POST method
if ($isPostRequest) {
    // 1. Read and trim submitted POST fields
    $fullName      = cleanInput($_POST['full_name'] ?? '');
    $dob           = cleanInput($_POST['dob'] ?? '');
    $gender        = cleanInput($_POST['gender'] ?? '');
    $email         = cleanInput($_POST['email'] ?? '');
    $mobile        = cleanInput($_POST['mobile'] ?? '');
    $address       = cleanInput($_POST['address'] ?? '');
    $course        = cleanInput($_POST['course'] ?? '');
    $qualification = cleanInput($_POST['qualification'] ?? '');
    $declaration   = cleanInput($_POST['declaration'] ?? '');

    // Read skills safely as an array
    $rawSkills = $_POST['skills'] ?? [];
    if (is_array($rawSkills)) {
        foreach ($rawSkills as $skill) {
            $cleanedSkill = cleanInput($skill);
            if (in_array($cleanedSkill, $allowedSkills, true)) {
                $selectedSkills[] = $cleanedSkill;
            }
        }
        // Remove any duplicate skill values
        $selectedSkills = array_values(array_unique($selectedSkills));
    }

    // 2. Server-side validation checks
    if ($fullName === '') {
        $errors[] = 'Full Name is required.';
    } elseif (strlen($fullName) < 3) {
        $errors[] = 'Full Name must be at least 3 characters long.';
    } elseif (strlen($fullName) > 100) {
        $errors[] = 'Full Name cannot exceed 100 characters.';
    }

    if ($dob === '') {
        $errors[] = 'Date of Birth is required.';
    } else {
        $dobObject = DateTime::createFromFormat('Y-m-d', $dob);
        $isRealDate = $dobObject && $dobObject->format('Y-m-d') === $dob;
        $today = new DateTime('today');

        if (!$isRealDate) {
            $errors[] = 'Please provide a valid Date of Birth.';
        } elseif ($dobObject > $today) {
            $errors[] = 'Date of Birth cannot be in the future.';
        } elseif ((int)$dobObject->format('Y') < 1920) {
            $errors[] = 'Please enter a realistic Date of Birth.';
        } else {
            // Format date nicely for the summary page (e.g., 15 August 2004)
            $dobFormatted = $dobObject->format('d F Y');
        }
    }

    if ($gender === '' || !in_array($gender, $allowedGenders, true)) {
        $errors[] = 'Please select a valid Gender.';
    }

    if ($email === '') {
        $errors[] = 'Email Address is required.';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Please provide a valid Email Address.';
    }

    if ($mobile === '') {
        $errors[] = 'Mobile Number is required.';
    } elseif (!preg_match('/^[0-9]{10}$/', $mobile)) {
        $errors[] = 'Mobile Number must be exactly 10 digits.';
    }

    if ($address === '') {
        $errors[] = 'Address is required.';
    } elseif (strlen($address) < 10) {
        $errors[] = 'Please enter a complete Address (at least 10 characters).';
    } elseif (strlen($address) > 300) {
        $errors[] = 'Address cannot exceed 300 characters.';
    }

    if ($course === '' || !in_array($course, $allowedCourses, true)) {
        $errors[] = 'Please select a valid Course.';
    }

    if ($qualification === '' || !in_array($qualification, $allowedQualifications, true)) {
        $errors[] = 'Please select a valid Educational Qualification.';
    }

    if (empty($selectedSkills)) {
        $errors[] = 'Please select at least one Skill.';
    }

    if ($declaration !== 'Yes') {
        $errors[] = 'You must accept the declaration before submitting.';
    }

    // 3. If valid, generate a display-only Application Reference ID & timestamp
    if (empty($errors)) {
        $referenceId = 'APP-' . date('Ymd') . '-' . random_int(1000, 9999);
        $submittedAt = date('d M Y, h:i A');
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Application Summary | BCSL504</title>

    <!-- Shared CSS theme -->
    <link rel="stylesheet" href="style.css">

    <!-- Load jQuery for smooth fade-in effect on summary card -->
    <script src="https://code.jquery.com/jquery-3.7.1.min.js" defer></script>
    <script src="script.js" defer></script>
</head>
<body>

    <!-- ==================== HEADER SECTION ==================== -->
    <header class="site-header">
        <div class="container header-content">
            <div class="logo-badge" aria-hidden="true">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M22 10L12 5 2 10l10 5 10-5z"></path>
                    <path d="M6 12v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5"></path>
                    <path d="M22 10v6"></path>
                </svg>
            </div>
            <div class="header-text">
                <p class="header-tag">BCSL504 Web Technology Lab &bull; Assignment 2</p>
                <h1>Student Application Summary</h1>
                <p class="header-subtitle">Online Registration Portal &mdash; Submission Confirmation</p>
            </div>
        </div>
    </header>

    <!-- ==================== MAIN CONTENT ==================== -->
    <main class="container main-content">
        <section class="summary-card" id="summaryReveal">

            <?php if (!$isPostRequest): ?>
                <!-- Shown if someone opens process.php directly without submitting the form -->
                <div class="alert alert-error" role="alert">
                    <strong>No Form Submission Found</strong>
                    <p>This page displays submitted student applications. Please fill out and submit the registration form first.</p>
                </div>
                <div class="form-actions">
                    <a href="index.html" class="btn btn-primary">Go to Registration Form</a>
                </div>

            <?php elseif (!empty($errors)): ?>
                <!-- Shown if server-side PHP validation detects missing or invalid data -->
                <div class="alert alert-error" role="alert">
                    <strong>Application Submission Failed</strong>
                    <p>Please correct the following issue(s) and try again:</p>
                    <ul>
                        <?php foreach ($errors as $error): ?>
                            <li><?php echo safeOutput($error); ?></li>
                        <?php endforeach; ?>
                    </ul>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="window.history.back();">Go Back &amp; Edit</button>
                    <a href="index.html" class="btn btn-primary">Return to Registration Form</a>
                </div>

            <?php else: ?>
                <!-- Shown when all data is received and validated successfully -->
                <div class="alert alert-success" role="status">
                    <span class="success-icon" aria-hidden="true">&#10003;</span>
                    <div>
                        <strong>Application Submitted Successfully!</strong>
                        <p>Thank you, <?php echo safeOutput($fullName); ?>. Your online registration details have been received and verified.</p>
                    </div>
                </div>

                <!-- Reference ID and timestamp bar -->
                <div class="summary-meta">
                    <span><strong>Reference No:</strong> <?php echo safeOutput($referenceId); ?></span>
                    <span><strong>Submitted On:</strong> <?php echo safeOutput($submittedAt); ?></span>
                    <span class="status-badge">Submitted</span>
                </div>

                <h2 class="section-title">
                    <span class="step-badge">&#10003;</span>
                    Submitted Application Details
                </h2>

                <!-- Clean summary table with safely escaped values -->
                <table class="summary-table">
                    <tbody>
                        <tr>
                            <th>Full Name</th>
                            <td><?php echo safeOutput($fullName); ?></td>
                        </tr>
                        <tr>
                            <th>Date of Birth</th>
                            <td><?php echo safeOutput($dobFormatted); ?></td>
                        </tr>
                        <tr>
                            <th>Gender</th>
                            <td><?php echo safeOutput($gender); ?></td>
                        </tr>
                        <tr>
                            <th>Email Address</th>
                            <td><?php echo safeOutput($email); ?></td>
                        </tr>
                        <tr>
                            <th>Mobile Number</th>
                            <td><?php echo safeOutput($mobile); ?></td>
                        </tr>
                        <tr>
                            <th>Address</th>
                            <td><?php echo nl2br(safeOutput($address)); ?></td>
                        </tr>
                        <tr>
                            <th>Course Applying For</th>
                            <td><?php echo safeOutput($course); ?></td>
                        </tr>
                        <tr>
                            <th>Educational Qualification</th>
                            <td><?php echo safeOutput($qualification); ?></td>
                        </tr>
                        <tr>
                            <th>Skills</th>
                            <td>
                                <div class="skill-tags">
                                    <?php foreach ($selectedSkills as $skill): ?>
                                        <span class="skill-tag"><?php echo safeOutput($skill); ?></span>
                                    <?php endforeach; ?>
                                </div>
                            </td>
                        </tr>
                        <tr>
                            <th>Declaration Accepted</th>
                            <td><span class="status-badge">Yes &mdash; Confirmed</span></td>
                        </tr>
                    </tbody>
                </table>

                <!-- Action buttons (hidden when printing via @media print) -->
                <div class="form-actions no-print">
                    <a href="index.html" class="btn btn-secondary">Submit Another Application</a>
                    <button type="button" class="btn btn-primary" onclick="window.print();">Print Application</button>
                </div>
            <?php endif; ?>

        </section>
    </main>

    <!-- ==================== FOOTER SECTION ==================== -->
    <footer class="site-footer">
        <div class="container">
            <p>&copy; 2026 Student Online Application Portal &bull; BCSL504 Web Technology Lab Assignment 2</p>
            <p class="footer-note">Built using HTML5, CSS3, JavaScript, jQuery &amp; PHP</p>
        </div>
    </footer>

</body>
</html>
