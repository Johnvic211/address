<script>
    hideAlerts();

    $(document).ready(function() {
        const currentTheme = localStorage.getItem("theme");

        if (currentTheme === "moon") {
            $("#system-theme-icon").removeClass("bxs-sun").addClass("bxs-moon");
        } else {
            $("html").removeClass("inverted");
            $("#system-theme-icon").removeClass("bxs-moon").addClass("bxs-sun");
        }

        $(".system-theme").click(function() {
            $("html").toggleClass("inverted");
            var icon = $("#system-theme-icon");

            if (icon.hasClass("bxs-sun")) {
                icon.removeClass("bxs-sun").addClass("bxs-moon");
                localStorage.setItem("theme", "moon");
            } else {
                icon.removeClass("bxs-moon").addClass("bxs-sun");
                localStorage.setItem("theme", "sun");
            }
        });

        $.ajax({
            url: "{{ route('notifications.get', ['employee_id' => auth()->user()->employee_id]) }}",
            type: "GET",
            dataType: "json",
            success: function(data) {
                let dropdownMenu = $(".dropdown-menu.scrollable-dropdown");
                dropdownMenu.empty(); // Clear existing items
                const notifications = data.notifications;
                let new_login = {{ session()->has('new_login') ? 'true' : 'false' }};

                $(".dropdown-count").text(data.unread_count);

                if (data.unread_count > 0 && new_login) {
                    Swal.fire({
                        icon: 'info',
                        title: `Login successful! You have ${data.unread_count} new notification${data.unread_count === 1 ? '' : 's'}.`,
                        showCancelButton: true,
                        confirmButtonText: 'View',
                        cancelButtonText: 'Close'
                    }).then((result) => {
                        if (result.isConfirmed) {
                            let dropdown = document.querySelector(
                                '.header-profile-img-container');
                            let bsDropdown = new bootstrap.Dropdown(dropdown);
                            bsDropdown.show();
                        }
                    });
                } else if (new_login) {
                    Swal.fire({
                        title: "Submitted!",
                        html: "<div class='text-center'>Login successful</div>",
                        icon: "success",
                    });
                }

                if (notifications.length > 0) {
                    dropdownMenu.append(
                        '<li><span class="dropdown-item-text fw-bold">Notifications (' + data
                        .unread_count +
                        ')</span></li>');
                    dropdownMenu.append('<li><hr class="dropdown-divider"></li>');

                    notifications.forEach(notification => {
                        let viewed_classes = notification.view_status == 1 ?
                            "bg-light text-muted" :
                            "bg-primary-subtle fw-bold"; // Background color changes
                        let badge = notification.view_status == 1 ?
                            `<span class="badge badge-secondary">VIEWED</span>` :
                            `<span class="badge badge-success">NEW</span>`

                        dropdownMenu.append(
                            `<li>
                                <a class="dropdown-item ${viewed_classes} mark-as-read" data-id="${notification.notification_id}" href="${notification.link}">
                                    ${badge}
                                    <strong>${notification.subject}</strong><br>
                                    ${notification.message}
                                </a>
                            </li>`
                        );
                    });
                } else {
                    dropdownMenu.append(
                        '<li class="dropdown-item text-muted">No notifications</li>');
                }
            },
            error: function() {
                console.error("Failed to load notifications.");
            }
        });
    });

    $("#notification-btn").click(function(e) {
        e.stopPropagation();
        const trigger = document.getElementById("notification-btn-trigger");
        const dropdown = bootstrap.Dropdown.getOrCreateInstance(trigger);
        dropdown.toggle();
    });
    $("#notification-btn-trigger").on('show.bs.dropdown', function() {
        $("#notification-btn").addClass("active");
    });
    $("#notification-btn-trigger").on('hidden.bs.dropdown', function() {
        $("#notification-btn").removeClass("active");
    });

    $("#profile-btn").click(function(e) {
        e.stopPropagation();
        const trigger = document.getElementById("profile-btn-trigger");
        const dropdown = bootstrap.Dropdown.getOrCreateInstance(trigger);
        dropdown.toggle();
    });
    $("#profile-btn-trigger").on('show.bs.dropdown', function() {
        $("#profile-btn-trigger i").removeClass("bx-chevron-down").addClass("bx-chevron-up");
    });
    $("#profile-btn-trigger").on('hidden.bs.dropdown', function() {
        $("#profile-btn-trigger i").addClass("bx-chevron-down").removeClass("bx-chevron-up");
    });


    $('#log-out-now, #header-logout').on('click', function() {
        $('#signout').submit();
    });

    const app_user_id = '{{ auth()->user()->employee_id }}'; // Replace with dynamic user ID, e.g., from your server
    const arrow = document.querySelectorAll(".arrow");

    // Function to generate a unique key for storing state per user
    function getStorageKey(suffix) {
        return `${app_user_id}_${suffix}`;
    }

    // Function to store the state of the sidebar and arrows in localStorage
    function saveState() {
        const sidebarState = document.querySelector(".sidebar").classList.contains("close");
        localStorage.setItem(getStorageKey("sidebarState"), sidebarState);

        const arrowsState = [];
        arrow.forEach((el, index) => {
            const isOpen = el.parentElement.parentElement.classList.contains("showMenu");
            arrowsState.push(isOpen);
        });
        localStorage.setItem(getStorageKey("arrowsState"), JSON.stringify(arrowsState));
    }

    // Function to load the state of the sidebar and arrows from localStorage
    function loadState() {
        const sidebarState = localStorage.getItem(getStorageKey("sidebarState"));
        if (sidebarState === "true") {
            document.querySelector(".sidebar").classList.add("close");
        } else {
            document.querySelector(".sidebar").classList.remove(
            "close"); // Ensure sidebar is open by default if no state saved
        }

        const arrowsState = JSON.parse(localStorage.getItem(getStorageKey("arrowsState")));
        if (arrowsState) {
            arrow.forEach((el, index) => {
                if (arrowsState[index]) {
                    el.parentElement.parentElement.classList.add("showMenu");
                } else {
                    el.parentElement.parentElement.classList.remove(
                    "showMenu"); // Ensure arrow is closed by default if no state saved
                }
            });
        } else {
            // If no arrow state is saved, ensure all arrows are closed
            arrow.forEach((el) => {
                el.parentElement.parentElement.classList.remove("showMenu");
            });
        }
    }

    // Check if there's any user-specific state in localStorage
    const sidebarState = localStorage.getItem(getStorageKey("sidebarState"));
    const arrowsState = localStorage.getItem(getStorageKey("arrowsState"));

    // If no state is found for the user, set the default (closed) state
    if (!sidebarState && !arrowsState) {
        localStorage.setItem(getStorageKey("sidebarState"), "false"); // Default sidebar state: closed
        localStorage.setItem(getStorageKey("arrowsState"), JSON.stringify([true,
        true])); // Default arrows state: [false, true]
    }

    // Add event listeners to arrows for showing and hiding menus
    for (let i = 0; i < arrow.length; i++) {
        arrow[i].addEventListener("click", (e) => {
            const arrowParent = e.target.parentElement.parentElement; // Selecting main parent of arrow
            arrowParent.classList.toggle("showMenu");
            saveState(); // Save the new state to localStorage
        });

        // Add event listener to parent element for toggling
        const parentElement = arrow[i].parentElement.parentElement;
        parentElement.addEventListener("click", (e) => {
            if (!e.target.classList.contains('arrow')) { // Check if the click didn't happen on the arrow
                parentElement.classList.toggle("showMenu");
                saveState(); // Save the new state to localStorage
            }
        });
    }

    // Add event listener to sidebar toggle button
    const sidebar = document.querySelector(".sidebar");
    const sidebarBtn = document.querySelector("#menu-box");

    sidebarBtn.addEventListener("click", () => {
        sidebar.classList.toggle("close");
        saveState(); // Save the new state to localStorage
    });

    // Load the saved state when the page is loaded
    document.addEventListener("DOMContentLoaded", loadState);

    // Media Query in JS
    let mediaQuery = window.matchMedia('(max-width: 600px)');

    function handleMediaQueryChange(mediaQuery) {
        var nameElement = document.getElementById('name-span-header');

        if (mediaQuery.matches) {
            // Change h2 to h6
            if (nameElement && nameElement.tagName.toLowerCase() === 'h2') {
                var h6Element = document.createElement('h6');
                h6Element.id = 'name-span-header';
                h6Element.innerHTML = nameElement.innerHTML;
                nameElement.parentNode.replaceChild(h6Element, nameElement);
            }
        } else {
            // Change h6 to h2
            if (nameElement && nameElement.tagName.toLowerCase() === 'h6') {
                var h2Element = document.createElement('h2');
                h2Element.id = 'name-span-header';
                h2Element.innerHTML = nameElement.innerHTML;
                nameElement.parentNode.replaceChild(h2Element, nameElement);
            }
        }
    }

    mediaQuery.addEventListener('change', function() {
        handleMediaQueryChange(mediaQuery);
    });

    function fetchCurrentTime() {
        $.ajax({
            url: '/current-time',
            method: 'GET',
            success: function(response) {
                $('#time').text(response.time);
            },
            error: function(xhr, status, error) {
                console.error('Error fetching time:', error);
            }
        });
    }

    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    const tooltipList = [...tooltipTriggerList].map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl));

    const popoverTriggerList = document.querySelectorAll('[data-bs-toggle="popover"]')
    const popoverList = [...popoverTriggerList].map(popoverTriggerEl => new bootstrap.Popover(popoverTriggerEl))
</script>
