/* =========================================================
   Student Online Application & Registration Form
   Client-Side Validation (JavaScript) & UI Effects (jQuery)
   ========================================================= */

/* ---------------------------------------------------------
   PART 1: Plain JavaScript Validation Helper Functions
   --------------------------------------------------------- */

/**
 * Checks if an email address has a valid basic format.
 * Example valid email: student@example.com
 */
function isValidEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return emailPattern.test(email);
}

/**
 * Checks if a mobile number contains exactly 10 digits.
 * Example valid mobile: 9876543210
 */
function isValidMobile(mobile) {
    const mobilePattern = /^[0-9]{10}$/;
    return mobilePattern.test(mobile);
}

/**
 * Checks if a Date of Birth string is valid and not in the future.
 */
function isValidDob(dobValue) {
    if (!dobValue) {
        return { valid: false, message: "Please select your date of birth." };
    }

    const parts = dobValue.split("-");
    if (parts.length !== 3) {
        return { valid: false, message: "Please enter a valid date of birth." };
    }

    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);

    const enteredDate = new Date(year, month - 1, day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Ensure the date did not roll over (e.g., invalid Feb 30)
    if (
        enteredDate.getFullYear() !== year ||
        enteredDate.getMonth() !== month - 1 ||
        enteredDate.getDate() !== day
    ) {
        return { valid: false, message: "Please enter a valid calendar date." };
    }

    if (enteredDate > today) {
        return { valid: false, message: "Date of birth cannot be in the future." };
    }

    if (year < 1920) {
        return { valid: false, message: "Please enter a realistic date of birth." };
    }

    return { valid: true, message: "" };
}

/**
 * Validates all required form fields using plain JavaScript.
 * Returns an object containing isValid boolean and an array of error items.
 */
function validateFormData(data) {
    const errors = [];

    // 1. Full Name validation
    if (data.fullName.length === 0) {
        errors.push({ field: "fullName", message: "Full name is required." });
    } else if (data.fullName.length < 3) {
        errors.push({ field: "fullName", message: "Full name must be at least 3 characters long." });
    }

    // 2. Date of Birth validation
    const dobCheck = isValidDob(data.dob);
    if (!dobCheck.valid) {
        errors.push({ field: "dob", message: dobCheck.message });
    }

    // 3. Gender validation
    if (!data.gender) {
        errors.push({ field: "gender", message: "Please select your gender." });
    }

    // 4. Email validation
    if (data.email.length === 0) {
        errors.push({ field: "email", message: "Email address is required." });
    } else if (!isValidEmail(data.email)) {
        errors.push({ field: "email", message: "Please enter a valid email address (e.g., name@domain.com)." });
    }

    // 5. Mobile Number validation
    if (data.mobile.length === 0) {
        errors.push({ field: "mobile", message: "Mobile number is required." });
    } else if (!isValidMobile(data.mobile)) {
        errors.push({ field: "mobile", message: "Mobile number must be exactly 10 digits." });
    }

    // 6. Address validation
    if (data.address.length === 0) {
        errors.push({ field: "address", message: "Address is required." });
    } else if (data.address.length < 10) {
        errors.push({ field: "address", message: "Please enter a complete address (at least 10 characters)." });
    }

    // 7. Course validation
    if (!data.course) {
        errors.push({ field: "course", message: "Please select the course you are applying for." });
    }

    // 8. Educational Qualification validation
    if (!data.qualification) {
        errors.push({ field: "qualification", message: "Please select your educational qualification." });
    }

    // 9. Skills validation (at least one checkbox must be selected)
    if (data.skillsCount === 0) {
        errors.push({ field: "skills", message: "Please select at least one skill." });
    }

    // 10. Declaration checkbox validation
    if (!data.declarationChecked) {
        errors.push({ field: "declaration", message: "You must agree to the declaration before submitting." });
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

/* ---------------------------------------------------------
   PART 2: jQuery Interactive Logic & Smooth Effects
   --------------------------------------------------------- */

// Safe initialization: run when the DOM is fully loaded
document.addEventListener("DOMContentLoaded", function () {
    // Check if jQuery loaded successfully from CDN
    if (typeof window.jQuery === "undefined") {
        // Fallback: attach plain JavaScript validation if CDN is offline
        setupPlainJsFallback();
        return;
    }

    const $ = window.jQuery;

    $(function () {
        // A. Smooth reveal animation for the PHP Application Summary page
        const $summaryReveal = $("#summaryReveal");
        if ($summaryReveal.length) {
            $summaryReveal.hide().fadeIn(600);
        }

        // Only run form logic when on index.html
        const $form = $("#registrationForm");
        if (!$form.length) {
            return;
        }

        // B. Prevent future dates in Date of Birth picker using today's local date
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, "0");
        const dd = String(today.getDate()).padStart(2, "0");
        $("#dob").attr("max", `${yyyy}-${mm}-${dd}`);

        // Subtle fade-in for the registration form card on page load
        $(".form-card").hide().fadeIn(450);

        // C. Live character counter for Address textarea
        $("#address").on("input", function () {
            const currentLength = $(this).val().length;
            $("#addressCount").text(`${currentLength} / 300 characters`);
            clearFieldError("address");
        });

        // D. Keep mobile input strictly numeric (digits only)
        $("#mobile").on("input", function () {
            const digitsOnly = $(this).val().replace(/\D/g, "").slice(0, 10);
            $(this).val(digitsOnly);
            clearFieldError("mobile");
        });

        // E. Highlight selected radio button chips (Gender)
        $("input[name='gender']").on("change", function () {
            $("#genderGroup .option-chip").removeClass("selected");
            $(this).closest(".option-chip").addClass("selected");
            clearFieldError("gender");
        });

        // F. Highlight selected checkbox chips (Skills) and update live count
        $("input[name='skills[]']").on("change", function () {
            const $chip = $(this).closest(".option-chip");
            $chip.toggleClass("selected", this.checked);

            const selectedCount = $("input[name='skills[]']:checked").length;
            $("#skillsCount").text(`${selectedCount} selected`);

            if (selectedCount > 0) {
                clearFieldError("skills");
            }
        });

        // G. Clear field errors smoothly as user updates inputs
        $("#fullName, #dob, #email, #course, #qualification").on("input change", function () {
            clearFieldError(this.id);
        });

        $("#declaration").on("change", function () {
            if (this.checked) {
                clearFieldError("declaration");
            }
        });

        // Helper: Collect current form values into an object
        function collectFormValues() {
            return {
                fullName: $("#fullName").val().trim(),
                dob: $("#dob").val().trim(),
                gender: $("input[name='gender']:checked").val() || "",
                email: $("#email").val().trim(),
                mobile: $("#mobile").val().trim(),
                address: $("#address").val().trim(),
                course: $("#course").val(),
                qualification: $("#qualification").val(),
                skillsCount: $("input[name='skills[]']:checked").length,
                declarationChecked: $("#declaration").is(":checked")
            };
        }

        // Helper: Highlight an invalid field and show its error message with animation
        function showFieldError(field, message) {
            const $errorSpan = $(`#${field}Error`);
            $errorSpan.text(message).stop(true, true).fadeIn(200);

            if (field === "gender") {
                applyShake($("#genderGroup").addClass("group-error"));
            } else if (field === "skills") {
                applyShake($("#skillsGroup").addClass("group-error"));
            } else if (field === "declaration") {
                applyShake($("#declarationBox").addClass("group-error"));
            } else {
                const $input = $(`#${field}`);
                $input.removeClass("input-valid").addClass("input-error");
                applyShake($input);
            }
        }

        // Helper: Trigger a short shake animation by re-adding CSS class
        function applyShake($element) {
            $element.removeClass("shake");
            // Force browser reflow so the animation restarts reliably
            void $element[0].offsetWidth;
            $element.addClass("shake");
        }

        // Helper: Clear error highlight and hide inline message
        function clearFieldError(field) {
            $(`#${field}Error`).stop(true, true).fadeOut(150);

            if (field === "gender") {
                $("#genderGroup").removeClass("group-error shake");
            } else if (field === "skills") {
                $("#skillsGroup").removeClass("group-error shake");
            } else if (field === "declaration") {
                $("#declarationBox").removeClass("group-error shake");
            } else {
                $(`#${field}`).removeClass("input-error shake");
            }
        }

        // Helper: Clear all errors from the form
        function clearAllErrors() {
            const fields = [
                "fullName", "dob", "gender", "email", "mobile",
                "address", "course", "qualification", "skills", "declaration"
            ];
            fields.forEach(clearFieldError);
            $("#formErrorSummary").slideUp(180).addClass("hidden");
            $("#errorSummaryList").empty();
        }

        // H. Handle Form Submission with validation & smooth effects
        let isSubmitting = false;

        $form.on("submit", function (event) {
            // Allow native submit after our short transition effect completes
            if (isSubmitting) {
                return true;
            }

            clearAllErrors();
            const formData = collectFormValues();
            const result = validateFormData(formData);

            if (!result.isValid) {
                // Stop form submission to process.php
                event.preventDefault();

                const $summaryList = $("#errorSummaryList");
                result.errors.forEach(function (err) {
                    showFieldError(err.field, err.message);
                    $summaryList.append($("<li>").text(err.message));
                });

                // Show top error summary box smoothly
                $("#formErrorSummary").removeClass("hidden").hide().slideDown(250);

                // Smoothly scroll to the error summary banner
                $("html, body").animate({
                    scrollTop: $("#formErrorSummary").offset().top - 24
                }, 380);

                // Focus the first invalid text/select field when applicable
                const firstField = result.errors[0].field;
                if (firstField !== "gender" && firstField !== "skills" && firstField !== "declaration") {
                    $(`#${firstField}`).trigger("focus");
                }

                return false;
            }

            // Form is valid: show brief smooth confirmation notice, then submit to process.php
            event.preventDefault();
            isSubmitting = true;

            $("#submitBtn").prop("disabled", true).text("Submitting...");
            $("#submitNotice").removeClass("hidden").hide().slideDown(250);

            setTimeout(function () {
                $form[0].submit();
            }, 350);

            return false;
        });

        // I. Handle Reset Button cleanly
        $form.on("reset", function () {
            setTimeout(function () {
                clearAllErrors();
                $(".option-chip").removeClass("selected");
                $("#addressCount").text("0 / 300 characters");
                $("#skillsCount").text("0 selected");
                $("#submitNotice").slideUp(150).addClass("hidden");
                $("#submitBtn").prop("disabled", false).text("Submit Application");
                isSubmitting = false;
            }, 10);
        });
    });
});

/**
 * Fallback validation using plain JavaScript in case jQuery CDN is unreachable.
 */
function setupPlainJsFallback() {
    const form = document.getElementById("registrationForm");
    if (!form) {
        return;
    }

    form.addEventListener("submit", function (event) {
        const checkedGender = document.querySelector("input[name='gender']:checked");
        const checkedSkills = document.querySelectorAll("input[name='skills[]']:checked");

        const result = validateFormData({
            fullName: document.getElementById("fullName").value.trim(),
            dob: document.getElementById("dob").value.trim(),
            gender: checkedGender ? checkedGender.value : "",
            email: document.getElementById("email").value.trim(),
            mobile: document.getElementById("mobile").value.trim(),
            address: document.getElementById("address").value.trim(),
            course: document.getElementById("course").value,
            qualification: document.getElementById("qualification").value,
            skillsCount: checkedSkills.length,
            declarationChecked: document.getElementById("declaration").checked
        });

        if (!result.isValid) {
            event.preventDefault();
            const summary = document.getElementById("formErrorSummary");
            const list = document.getElementById("errorSummaryList");
            list.innerHTML = "";
            result.errors.forEach(function (err) {
                const li = document.createElement("li");
                li.textContent = err.message;
                list.appendChild(li);
            });
            summary.classList.remove("hidden");
            summary.scrollIntoView({ behavior: "smooth" });
        }
    });
}
