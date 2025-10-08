function showLoadingAlert(action = "Submitting") {
    Swal.fire({
        title: `${action}...`,
        text: 'Please wait while we process your request.',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });
}

function commaify(value) {
    // Adds comma to string/number
    let result = ('' + value).replace(/^(-?\d+)(\d{3})/, '$1,$2');
    return value == result ? result : commaify(result);
}

function uncommaify(value) {
    // Removes comma to a string
    return value.replace(/,/g, '');
}

function capitalizeWords(str) {
// Capitalizes First Letter of Each Word in String
    let words = str?.split(' ');

    for (let i = 0; i < words?.length; i++) {
        words[i] = words[i]?.charAt(0).toUpperCase() + words[i].slice(1).toLowerCase();
    }

    return words?.join(' ');
}

function hideAlerts() {
    const successAlert = document.getElementById('success-alert');
    const errorAlert = document.getElementById('error-alert');

    function fadeOut(element) {
        element.style.animation = 'fadeOut 0.5s ease-out'; // Apply the fade-out animation
        setTimeout(function() {
            element.style.display = 'none'; // Hide the element after the animation ends
        }, 500); // Match this to the animation duration (0.5s)
    }

    if (successAlert) {
        setTimeout(function() {
            fadeOut(successAlert); // Apply fade-out to success alert
        }, 10000); // Delay for 5 seconds before fading out
    }

    if (errorAlert) {
        setTimeout(function() {
            fadeOut(errorAlert); // Apply fade-out to error alert
        }, 10000); // Delay for 5 seconds before fading out
    }
}

function getAge(birthdate) {
    var currentDate = new Date();
    var birthdate = new Date(birthdate);
    var age = currentDate.getFullYear() - birthdate.getFullYear();

    // Adjust age if the birthday hasn't occurred yet this year
    if (currentDate.getMonth() < birthdate.getMonth() ||
        (currentDate.getMonth() === birthdate.getMonth() && currentDate.getDate() < birthdate.getDate())) {
        age--;
    }

    return age;
}

function formatNumber(num) {
    // Round to two decimal places
    let roundedNum = Math.round(num * 100) / 100;

    // Convert to a string and split into integer and decimal parts
    let parts = roundedNum.toFixed(2).split(".");

    // Add commas to the integer part
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    // Join the integer and decimal parts
    return parts.join(".");
}

// Function to calculate the tax rate
function calculateTaxRate(monthly_salary) {
    // Calculate the annual salary
    var annualSalary = monthly_salary * 12;

    // Variable to store the tax rate
    var taxRate = 0;

    // Determine the tax rate based on the annual salary
    if (annualSalary <= 250000) {
        taxRate = 0;
    } else if (annualSalary <= 400000) {
        taxRate = 20;
    } else if (annualSalary <= 800000) {
        taxRate = 25;
    } else if (annualSalary <= 2000000) {
        taxRate = 30;
    } else if (annualSalary <= 8000000) {
        taxRate = 32;
    } else {
        taxRate = 35;
    }

    return taxRate + '%';
}

function convertTo24HourFormat(time) {
    const [timePart, modifier] = time.split(' '); // Split into time and AM/PM
    let [hours, minutes] = timePart.split(':').map(Number); // Split hours and minutes

    if (modifier === 'PM' && hours !== 12) {
        hours += 12;
    } else if (modifier === 'AM' && hours === 12) {
        hours = 0;
    }

    // Format with leading zeroes
    const formattedHours = String(hours).padStart(2, '0');
    const formattedMinutes = String(minutes).padStart(2, '0');

    return `${formattedHours}:${formattedMinutes}`;
}

function ucfirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Function to check if the selected date is a weekend or holiday
function isRestDayOrHolidayOrLeave(date, schedule, holidays, leaves) {
    const philippinesTime = new Date(date);

    // Format the date as 'YYYY-MM-DD' in the Manila timezone
    const formattedDate = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(philippinesTime);

    const formattedDateYMD = formattedDate.split('/').reverse().join('-');
    const day = philippinesTime.getDay();

    if (!schedule.includes(day)) {
        return true;
    }

    // Check if it's a holiday
    if (holidays.includes(formattedDateYMD)) {
        return true;
    }

    // Check if it's a holiday
    if (leaves.includes(formattedDateYMD)) {
        return true;
    }

    return false;
}

function formatDateToYMD(dateInput) {
    const date = new Date(dateInput);

    if (isNaN(date)) return null; // invalid date check

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}


function isValidTime(time) {
    const date = new Date().toDateString();

    const testTime = new Date(`${date} ${time}`);

    return !isNaN(testTime);
}
