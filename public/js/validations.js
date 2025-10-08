window.onload = function () {
    var today = new Date();
    var dd = String(today.getDate()).padStart(2, "0");
    var mm = String(today.getMonth() + 1).padStart(2, "0"); // January is 0!
    var yyyy = today.getFullYear();

    today = yyyy + "-" + mm + "-" + dd;
    if (document.getElementById("date-of-birth")) {
        document.getElementById("date-of-birth").setAttribute("max", today);
        document.getElementById("date-of-birth").value = "2000-01-01";
    }
};

function onlyNumbersCommaDot(elem) {
    let value;

    if (window.jQuery && elem instanceof jQuery) {
        value = elem.val().replace(/[^0-9.,-]/g, "");
        elem.val(value);
    } else if (elem instanceof HTMLElement) {
        value = elem.value.replace(/[^0-9.,-]/g, "");
        elem.value = value;
    } else if (typeof elem === "string") {
        return elem.replace(/[^0-9.,-]/g, "");
    }
}


function onlyLettersAndSpaces(event) {
    var regex = /^[a-zA-Z\s\.\-ñÑ]*$/;
    var key = String.fromCharCode(
        !event.charCode ? event.which : event.charCode
    );
    if (!regex.test(key)) {
        event.preventDefault();
        return false;
    }
}

function removeExtraSpaces(input) {
    let value;

    if (window.jQuery && input instanceof jQuery) {
        value = input.val().trim().replace(/\s{2,}/g, " ");
        input.val(value);
    } else if (input instanceof HTMLElement) {
        value = input.value.trim().replace(/\s{2,}/g, " ");
        input.value = value;
    } else if (typeof input === "string") {
        return input.trim().replace(/\s{2,}/g, " ");
    }
}


function stringNoSpaces(string) {
    return string.trim().replace(/\s{2,}/g, " ");
}

function handlePaste(event) {
    var pastedText = (event.clipboardData || window.clipboardData).getData(
        "text"
    );
    if (!/^[a-zA-Z\s\.\-ñÑ]*$/.test(pastedText)) {
        event.preventDefault();
    }
}

function validateContact(event) {
    var regex = /^09\d{9}$/; // Matches "09" followed by 9 digits
    var input = $(event.target).val();

    if (!regex.test(input) && input != "") {
        Swal.fire("Invalid contact number format. Please use 09#########.", "", "error");
        $(event.target).val(''); // Clear the input
    }
}

function formatNumber(event) {
    var inputValue = parseFloat(event.currentTarget.val().replace(/,/g, ''));
    if (!isNaN(inputValue)) {
        var formattedValue = inputValue.toFixed(2).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        event.currentTarget.val(formattedValue);
    }
}

function validateHeight(event) {
    const regex = /^[2-7]\'(?:[0-9]|1[01])\"$/;
    const input = $(event.target).val();

    if (!regex.test(input) && input.trim() !== '') {
        event.preventDefault();
        $(event.target).val('');
        swal_bootstrap_buttons.fire({
            title: "Height invalid format",
            html: `<p class="text-center">Height should look like this 6'1", 5'2", or 4'5.</p>`,
            icon: "error"
          });
    }

}

const suffixes = ["jr", "jr.", "sr", "sr.", "ii", "ii.", "iii", "iii.", "iv", "iv.", "v", "v.", "vi", "vi.", "vii", "viii.", "viii", "viii.", "ix", "ix.", "x", "x.",];

function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
}

function checkSuffix() {
    const firstNameField = document.getElementById("first-name");
    const lastNameField = document.getElementById("last-name");
    const suffixField = document.getElementById("suffix");
    let firstName = firstNameField.value.trim();
    let lastName = lastNameField.value.trim();

    // Normalize the first and last names by converting to lowercase and removing periods
    let normalizedFirstName = firstName.toLowerCase();
    let normalizedLastName = lastName.toLowerCase();

    // Check if the first name ends with a known suffix
    for (let suffix of suffixes) {
        if (normalizedFirstName.endsWith(" " + suffix)) {
            // Remove the suffix from the first name
            firstName = firstName.substring(0, firstName.length - suffix.length - 1).trim();
            firstNameField.value = firstName;
            suffixField.value = capitalizeFirstLetter(suffix);  // Set the suffix field with capitalized first letter
            swal_bootstrap_buttons.fire({
                text: `It looks like your first name contains a suffix "${suffixField.value.toUpperCase()}". It has been moved to the suffix field.`,
                icon: "info"
            });
            return;
        }
    }

    // Check if the last name ends with a known suffix
    for (let suffix of suffixes) {
        if (normalizedLastName.endsWith(" " + suffix)) {
            // Remove the suffix from the last name
            lastName = lastName.substring(0, lastName.length - suffix.length - 1).trim();
            lastNameField.value = lastName;
            suffixField.value = capitalizeFirstLetter(suffix);  // Set the suffix field with capitalized first letter
            swal_bootstrap_buttons.fire({
                text: `It looks like your last name contains a suffix "${suffixField.value.toUpperCase()}". It has been moved to the suffix field.`,
                icon: "info"
            });
            return;
        }
    }
}

$(".only-text").on('paste, keypress', function(e){
    if(e.type === 'paste')
        handlePaste(e)
    else if(e.type === 'keypress')
        onlyLettersAndSpaces(e)
})

$(".remove-whitespace").blur(function(){
    removeExtraSpaces($(this));
})

$(".validate-contact").blur(function(e) {
    validateContact(e)
})

$(".only-number").on('keypress blur', function(e) {
    onlyNumbersCommaDot($(this))
})


$('#tin_no').on('input blur', function(elem) {
    var input = $(this).val().replace(/\D/g, ''); // Remove non-digit characters

    if (input.length > 9) {
        input = input.slice(0, 3) + '-' + input.slice(3, 6) + '-' + input.slice(6, 9) + '-' + input.slice(9, 12);
    } else if (input.length > 6) {
        input = input.slice(0, 3) + '-' + input.slice(3, 6) + '-' + input.slice(6);
    } else if (input.length > 3) {
        input = input.slice(0, 3) + '-' + input.slice(3);
    }

    $(this).val(input);
});

$('#tin_no').on('blur', function() {
    var input = $(this).val().replace(/\D/g, ''); // Get the raw value without hyphens

    // Check if the input length is 9 (XXX-XXX-XXX) and append '-000' if the last part is empty
    if (input.length === 9) {
        $(this).val($(this).val() + '-000');
    } else if (input.length === 10) {
        $(this).val($(this).val() + '00');
    } else if (input.length === 11) {
        $(this).val($(this).val() + '0');
    }
});

$('#sss_no').on('input', function() {
    var input = $(this).val().replace(/\D/g, ''); // Remove all non-digit characters

    // Format: XX-XXXXXXX-X
    if (input.length <= 2) {
        $(this).val(input); // No hyphen for the first 2 digits
    } else if (input.length <= 9) {
        $(this).val(input.slice(0, 2) + '-' + input.slice(2)); // Insert hyphen after the second digit
    } else {
        $(this).val(input.slice(0, 2) + '-' + input.slice(2, 9) + '-' + input.slice(9, 10)); // Insert second hyphen after the 9th digit
    }
});

$('#pagibig_no').on('input', function() {
    var input = $(this).val().replace(/\D/g, ''); // Remove all non-digit characters

    // Limit input to 12 digits
    if (input.length > 12) {
        input = input.slice(0, 12); // Limit to 12 digits
    }

    // Format the input with hyphens
    if (input.length <= 4) {
        $(this).val(input); // No hyphen for the first 4 digits
    } else if (input.length <= 8) {
        $(this).val(input.slice(0, 4) + '-' + input.slice(4)); // Hyphen after the 4th digit
    } else {
        $(this).val(input.slice(0, 4) + '-' + input.slice(4, 8) + '-' + input.slice(8, 12)); // Hyphen after the 8th digit
    }
});

$('#philhealth_no').on('input', function() {
    var input = $(this).val().replace(/\D/g, ''); // Remove all non-digit characters

    // Insert a hyphen after the first 2 digits
    if (input.length > 2) {
        input = input.slice(0, 2) + '-' + input.slice(2);
    }

    // Insert the hyphen before the last digit
    if (input.length > 2) {
        input = input.slice(0, input.length - 1) + '-' + input.slice(input.length - 1);
    }

    $(this).val(input);
});
