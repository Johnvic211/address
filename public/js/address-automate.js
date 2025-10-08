/**
 * Address Automater using database API
 * - Provinces from database Province table
 * - Cities from database zip code tables
 * - Zip codes from database tables
 */

// Global variables to store the loaded data
let PROVINCES_AND_CITIES = null;
let PROVINCES_NAME = [];
let CITY_MUNICIPALITIES_NAME = [];

// API endpoints
const API_ENDPOINTS = {
    location: '/api/zipcode/location',
    zipcodes: '/api/zipcode/zipcodes',
    provinces: '/api/zipcode/provinces',
    cities: '/api/zipcode/cities',
    citiesByProvince: '/api/zipcode/cities-by-province',
    search: '/api/zipcode/search'
};

const addressUtil = {
    /**
     * @function loadLocalData
     * - loads provinces and cities data from API endpoints
     */
    loadLocalData: function () {
        return new Promise((resolve, reject) => {
            // Load provinces and cities data from API
            Promise.all([
                $.get(API_ENDPOINTS.provinces),
                $.get(API_ENDPOINTS.cities)
            ])
            .then(([provincesResponse, citiesResponse]) => {
                if (provincesResponse.success && citiesResponse.success) {
                    PROVINCES_NAME = provincesResponse.data.sort((a, b) => a.localeCompare(b));
                    CITY_MUNICIPALITIES_NAME = citiesResponse.data.sort((a, b) => a.localeCompare(b));

                    // Build provinces and cities mapping
                    PROVINCES_AND_CITIES = {};

                    // Load cities for each province
                    const provincePromises = PROVINCES_NAME.map(province => {
                        return $.get(API_ENDPOINTS.citiesByProvince, { province: province })
                            .then(response => {
                                if (response.success) {
                                    PROVINCES_AND_CITIES[province] = response.data;
                                }
                            });
                    });

                    Promise.all(provincePromises)
                        .then(() => {
                            console.log(
                                "Provinces and cities data loaded from API:",
                                PROVINCES_NAME.length,
                                "provinces"
                            );
                            resolve();
                        })
                        .catch(reject);
                } else {
                    reject("Failed to load provinces and cities data from API");
                }
            })
            .catch(error => {
                console.error("Failed to load data from API:", error);
                reject("Failed to load data from API");
            });
        });
    },

    /**
     * @function fetchPostCodes
     * - API implementation to find location data from zip code
     */
    fetchPostCodes: function ({ search }) {
        return new Promise((resolve, reject) => {
            $.get(API_ENDPOINTS.location, { zipcode: search })
                .done(function (response) {
                    if (response.success && response.data) {
                        const data = response.data;
                        resolve({
                            location: data.province,
                            municipality: data.city,
                            region: data.province === "METRO MANILA" ? "NCR" : "REGION",
                        });
                    } else {
                        resolve(null);
                    }
                })
                .fail(function () {
                    resolve(null);
                });
        });
    },

    /**
     * @function fetchPostCodesSync
     * - Synchronous version for backward compatibility
     */
    fetchPostCodesSync: function ({ search }) {
        // This is kept for backward compatibility but will return null
        // Use fetchPostCodes instead for async operation
        return null;
    },

    /**
     * @function fetchZipCodes
     * - API implementation to find zip codes from province and city
     */
    fetchZipCodes: function ({ province, city }) {
        return new Promise((resolve, reject) => {
            $.get(API_ENDPOINTS.zipcodes, { province: province, city: city })
                .done(function (response) {
                    if (response.success && response.data && response.data.length > 0) {
                        // Return array of zip codes
                        resolve(response.data.map(item => item.zipcode));
                    } else {
                        resolve(null);
                    }
                })
                .fail(function () {
                    resolve(null);
                });
        });
    },

    /**
     * @function fetchProvinceFromCity
     * - local implementation to find province from city name
     */
    fetchProvinceFromCity: function ({ city }) {
        if (!PROVINCES_AND_CITIES) {
            return null;
        }

        // Search through all provinces to find which one contains this city
        for (const [province, cities] of Object.entries(PROVINCES_AND_CITIES)) {
            if (cities.includes(city)) {
                return province;
            }
        }
        return null;
    },
    /**
     * @function initializeFields
     * - initializes selectbox
     * - automatically has autofill feature when the zip is changed
     * - allows user to manually input if the option user looking for doesn't exist
     * @param zipSelector           - Zip Element ID or class with "#" or "."
     * @param provinceSelector      - Province Element ID or class with "#" or "."
     * @param citySelector          - City Element ID or class with "#" or "."
     * @param parentSelector        - Element container id or class with "#" or "."
     */
    initializeFields: function ({
        zipSelector,
        provinceSelector,
        citySelector,
        parentSelector,
    }) {
        const $zip = $(zipSelector);
        const $province = $(provinceSelector);
        const $city = $(citySelector);
        const $parent = $(parentSelector);

        function updateSelect(
            $el,
            options = [],
            placeholder = "",
            val = "",
            field
        ) {
            if ($el.hasClass("select2-hidden-accessible")) {
                $el.select2("destroy").empty();
            }

            const defaultOptions = {
                placeholder,
                dropdownParent: $parent,
                allowClear: true,
                data: options,
                tags: true,
                tokenSeparators: [","],
                width: "100%",
            };

            if (field === "city") {
                let modifiedOptions = { ...defaultOptions };
                if (options.length > 500) {
                    modifiedOptions = {
                        ...modifiedOptions,
                        minimumInputLength: 2,
                        matcher: function (params, data) {
                            if ($.trim(params.term) === "") return null;
                            if (typeof data.text === "undefined") return null;

                            if (
                                data.text
                                    .toLowerCase()
                                    .includes(params.term.toLowerCase())
                            ) {
                                return data;
                            }
                            return null;
                        },
                    };
                }

                $el.select2(modifiedOptions);
            } else {
                $el.select2(defaultOptions);
            }

            $el.val(val).trigger("change");
        }

        function updateProvince(options = null, val = "") {
            // Convert string array to Select2 data format
            const dataOptions = (options ?? PROVINCES_NAME).map((option) => ({
                id: option,
                text: option,
            }));

            updateSelect(
                $province,
                dataOptions,
                "-- Select Province --",
                val,
                "province"
            );
        }

        function updateCity(options = null, val = "") {
            // Convert string array to Select2 data format
            const dataOptions = (options ?? CITY_MUNICIPALITIES_NAME).map(
                (option) => ({
                    id: option,
                    text: option,
                })
            );

            updateSelect($city, dataOptions, "-- Select City --", val, "city");
        }

        $zip.on(
            "input change",
            this.debounce(function (e) {
                const value = e.target.value.trim();
                if (!value) return;

                // Add loading state
                $zip.addClass('loading');

                addressUtil.fetchPostCodes({ search: value })
                    .then(data => {
                        $zip.removeClass('loading');

                        if (!data) return;

                        const location = data.location.toUpperCase();
                        const municipality = data.municipality.toUpperCase();
                        const region = data.region.toUpperCase();

                        // Find the province in our local data
                        const province_location_check = PROVINCES_NAME.find(
                            (province) => province.toUpperCase() === location
                        );

                        if (region !== "NCR") {
                            updateProvince(null, province_location_check || "");

                            if (
                                province_location_check &&
                                PROVINCES_AND_CITIES[province_location_check]
                            ) {
                                const cityOptions =
                                    PROVINCES_AND_CITIES[province_location_check];
                                updateCity(cityOptions);

                                // Try to find the exact city match
                                const cityMatch = cityOptions.find(
                                    (city) => city.toUpperCase() === municipality
                                );

                                if (cityMatch) {
                                    updateCity(cityOptions, cityMatch);
                                }
                            }
                        } else {
                            // Handle NCR/Metro Manila
                            updateProvince(null, "METRO MANILA");

                            if (PROVINCES_AND_CITIES["METRO MANILA"]) {
                                const cityOptions =
                                    PROVINCES_AND_CITIES["METRO MANILA"];
                                updateCity(cityOptions);

                                // Try to find the exact city match
                                const cityMatch = cityOptions.find(
                                    (city) => city.toUpperCase() === municipality
                                );

                                if (cityMatch) {
                                    updateCity(cityOptions, cityMatch);
                                }
                            }
                        }
                    })
                    .catch(error => {
                        $zip.removeClass('loading');
                        console.error('Error fetching zip code data:', error);
                    });
            }, 300)
        );

        $province.on("input change", function (e) {
            const province = e.target.value;

            if (!province) {
                updateCity(CITY_MUNICIPALITIES_NAME, "");
                return;
            }

            if (PROVINCES_AND_CITIES && PROVINCES_AND_CITIES[province]) {
                const cityOptions = PROVINCES_AND_CITIES[province];
                updateCity(cityOptions);
            } else {
                // Fetch cities from API if not in cache
                $.get(API_ENDPOINTS.citiesByProvince, { province: province })
                    .done(function(response) {
                        if (response.success && response.data) {
                            PROVINCES_AND_CITIES[province] = response.data;
                            updateCity(response.data);
                        } else {
                            updateCity(CITY_MUNICIPALITIES_NAME, "");
                        }
                    })
                    .fail(function() {
                        updateCity(CITY_MUNICIPALITIES_NAME, "");
                    });
            }
        });

        // Initialize on load - no default values
        updateProvince(null, "");
        updateCity(null, "");
    },
    /**
     * @function setField
     * - reinitialize a specific field
     * - use case: when there is an old value
     * @param selector              - Field Selector - ID or class with "#" or "."
     * @param value                 - Value to set within the field
     * @param field                 - a string either 'city', 'province'
     * @param parentSelector        - Parent Element container id or class with "#" or "."
     */
    setField: function (selector, value, field, parentSelector) {
        const $el = $(selector);
        const $parent = $(parentSelector);

        if ($el.hasClass("select2-hidden-accessible")) {
            $el.select2("destroy").empty();
        }

        const capitalizedField = field.charAt(0).toUpperCase() + field.slice(1);
        const placeholder = `-- Select ${capitalizedField}--`;

        let options = [];

        if (field === "city") {
            options = CITY_MUNICIPALITIES_NAME.map((option) => ({
                id: option,
                text: option,
            }));
        } else if (field === "province") {
            options = PROVINCES_NAME.map((option) => ({
                id: option,
                text: option,
            }));
        }

        const defaultOptions = {
            placeholder,
            dropdownParent: $parent,
            allowClear: true,
            data: options,
            tags: true,
            tokenSeparators: [","],
        };

        if (field === "city") {
            let modifiedOptions = { ...defaultOptions };
            if (options.length > 500) {
                modifiedOptions = {
                    ...modifiedOptions,
                    minimumInputLength: 2,
                    matcher: function (params, data) {
                        if ($.trim(params.term) === "") return null;
                        if (typeof data.text === "undefined") return null;

                        if (
                            data.text
                                .toLowerCase()
                                .includes(params.term.toLowerCase())
                        ) {
                            return data;
                        }
                        return null;
                    },
                };
            }

            $el.select2(modifiedOptions);
        } else {
            $el.select2(defaultOptions);
        }

        $el.val(value).trigger("change");
    },
    /**
     * Creates a debounced version of the given function that delays its execution.
     *
     * If `delay` is 0, the function executes immediately. Otherwise, it waits for the specified
     * delay before executing, canceling any previous invocation in the meantime.
     *
     * @function debounce
     * @param {Function} fn - The function to debounce.
     * @param {number} delay - Delay in milliseconds to wait before invoking the function.
     * @returns {Function} A debounced version of the input function.
     */
    debounce: function (fn, delay) {
        if (delay === 0) {
            return function (...args) {
                fn.apply(this, args);
            };
        }

        let timeout;

        return function (...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => fn.apply(this, args), delay);
        };
    },
    /**
     * Initializes the fields for Province and City only, without the automated ZIP
     *
     * @function initializeWithoutZip
     *
     * @param provinceSelector      - Province Element ID or class with "#" or "."
     * @param citySelector          - City Element ID or class with "#" or "."
     * @param parentSelector        - Element container id or class with "#" or "."
     */
    initializeWithoutZip: function ({
        provinceSelector,
        citySelector,
        parentSelector,
    }) {
        const $province = $(provinceSelector);
        const $city = $(citySelector);
        const $parent = $(parentSelector);

        function updateSelect(
            $el,
            options = [],
            placeholder = "",
            val = "",
            field
        ) {
            if ($el.hasClass("tomselected")) {
                const tomSelectInstance = $el[0].tomselect;
                if (tomSelectInstance) {
                    tomSelectInstance.destroy();
                }
            }

            // Clear existing options
            $el.empty();

            // Add default option
            $el.append(`<option value="">${placeholder}</option>`);

            // Add all options to the select element
            options.forEach(option => {
                $el.append(`<option value="${option.id}">${option.text}</option>`);
            });

            const tomSelectSettings = {
                placeholder: placeholder,
                allowEmptyOption: true,
                create: true,
                sortField: {
                    field: "text",
                    direction: "asc"
                }
            };

            if (field === 'city' && options.length > 500) {
                tomSelectSettings.searchField = ['text'];
                tomSelectSettings.load = function(query, callback) {
                    if (!query.length || query.length < 2) return callback();

                    const filtered = options.filter(option =>
                        option.text.toLowerCase().includes(query.toLowerCase())
                    );
                    callback(filtered);
                };
            }

            const ts = new TomSelect($el[0], tomSelectSettings);

            if (val) {
                ts.setValue(val);
            }
        }

        function updateProvince(options = null, val = "") {
            // Convert string array to Select2 data format
            const dataOptions = (options ?? PROVINCES_NAME).map((option) => ({
                id: option,
                text: option,
            }));

            updateSelect(
                $province,
                dataOptions,
                "-- Select Province --",
                val,
                "province"
            );
        }

        function updateCity(options = null, val = "") {
            // Convert string array to Select2 data format
            const dataOptions = (options ?? CITY_MUNICIPALITIES_NAME).map(
                (option) => ({
                    id: option,
                    text: option,
                })
            );

            updateSelect($city, dataOptions, "-- Select City --", val, "city");
        }

        // Handle province changes using TomSelect change event
        $province.on("change", function (e) {
            const province = e.target.value;

            if (!province) {
                updateCity(null, "");
                return;
            }

            if (PROVINCES_AND_CITIES && PROVINCES_AND_CITIES[province]) {
                const cityOptions = PROVINCES_AND_CITIES[province];
                updateCity(cityOptions, "");
            } else {
                updateCity(null, "");
            }
        });

        // Initialize on load - no default values
        console.log('Initializing address fields with data:', {
            provincesCount: PROVINCES_NAME ? PROVINCES_NAME.length : 0,
            citiesCount: CITY_MUNICIPALITIES_NAME ? CITY_MUNICIPALITIES_NAME.length : 0,
            hasProvinceData: !!PROVINCES_AND_CITIES
        });

        updateProvince(null, "");
        updateCity(null, "");
    },
    /**
     * Initializes the fields for Birthplace
     *
     * @function initializeProvinceWithCities
     *
     * @param inputSelector         - Displayed select element ID or class with "#" or "."
     * @param provinceSelector      - Hidden Province Element ID or class with "#" or "."
     * @param citySelector          - Hidden City Element ID or class with "#" or "."
     * @param parentSelector        - Element container id or class with "#" or "."
     */
    initializeProvinceWithCities: function ({
        inputSelector,
        citySelector,
        provinceSelector,
        parentSelector,
    }) {
        const $province = $(provinceSelector);
        const $city = $(citySelector);
        const $parent = $(parentSelector);

        // const tomSelectSettings = {
        //     theme: "bootstrap5",
        //     // placeholder,
        //     dropdownParent: $parent,
        //     allowClear: true,
        //     data: options,
        //     tags: true,
        //     tokenSeparators: [","],
        //     width: "100%",
        // };

        function updateSelect(
            $el,
            options = [],
            placeholder = "",
            val = "",
            field
        ) {
            if ($el.hasClass("select2-hidden-accessible")) {
                $el.select2("destroy").empty();
            }

            const defaultOptions = {
                placeholder,
                dropdownParent: $parent,
                allowClear: true,
                data: options,
                tags: true,
                tokenSeparators: [","],
                width: "100%",
            };

            if (field === "city") {
                let modifiedOptions = { ...defaultOptions };
                if (options.length > 500) {
                    modifiedOptions = {
                        ...modifiedOptions,
                        minimumInputLength: 2,
                        matcher: function (params, data) {
                            if ($.trim(params.term) === "") return null;
                            if (typeof data.text === "undefined") return null;

                            if (
                                data.text
                                    .toLowerCase()
                                    .includes(params.term.toLowerCase())
                            ) {
                                return data;
                            }
                            return null;
                        },
                    };
                }

                $el.select2(modifiedOptions);
            } else {
                $el.select2(defaultOptions);
            }

            $el.val(val).trigger("change");
        }

        function updateProvince(options = null, val = "") {
            // Convert string array to Select2 data format
            const dataOptions = (options ?? PROVINCES_NAME).map((option) => ({
                id: option,
                text: option,
            }));

            updateSelect(
                $province,
                dataOptions,
                "-- Select Province --",
                val,
                "province"
            );
        }

        function updateCity(options = null, val = "") {
            // Convert string array to Select2 data format
            const dataOptions = (options ?? CITY_MUNICIPALITIES_NAME).map(
                (option) => ({
                    id: option,
                    text: option,
                })
            );

            updateSelect($city, dataOptions, "-- Select City --", val, "city");
        }

        const options = Object.entries(PROVINCES_AND_CITIES)
            .flatMap(([province, citiesArr]) =>
                citiesArr.map((city) => `${city}, ${province}`)
            )
            .sort((a, b) => a.localeCompare(b));

        const defaultOptions = {
            placeholder: "-- Select place of birth --",
            dropdownParent: "body",
            allowClear: true,
            data: options,
            minimumInputLength: 2,
            matcher: function (params, data) {
                if ($.trim(params.term) === "") return null;
                if (typeof data.text === "undefined") return null;

                if (
                    data.text.toLowerCase().includes(params.term.toLowerCase())
                ) {
                    return data;
                }
                return null;
            },
        };

        $(inputSelector).select2(defaultOptions);

        $(inputSelector).on("change", function (e) {
            const value = e.target.value;

            if (!value) return;

            const [city, province] = value.split("_");

            $(citySelector).val(city);
            $(provinceSelector).val(province);

            if ($(this).val()) {
                $(this).addClass("is-filled");
            } else {
                $(this).removeClass("is-filled");
            }
        });

        // new TomSelect(inputSelector, defaultOptions);
    },
};

window.addressUtil = addressUtil;
