const z = formUtils.initializeZod();

const common_zod = {
    employee_id: z.string().min(1, 'Employee is required').max(6, 'Invalid employee'),
}

const employee_zod = {
    // PERSONAL INFORMATION
    first_name: z.string().min(1, 'First name is required').max(30, 'Maximum length is 30'),
    last_name: z.string().min(1, 'Last name is required').max(30, 'Maximum length is 30'),
    middle_name: z.string().max(30, 'Maximum length is 30'),
    nickname: z.string().min(1, 'Nickname is required').max(30, 'Maximum length is 30'),
    salutation: z.string().min(1, 'Salutation is required').max(10, 'Maximum length is 10'),
    suffix_name: z.string().max(3, 'Maximum length is 3'),
    gender: z.string()
        .min(1, 'Gender is required')
        .refine((val) => ['M', 'F'].includes(val), { message: 'Invalid gender' }),
    birthdate: z.coerce.date().refine(
        (date) => date <= new Date(),
        { message: 'Birthdate must be today or in the past' }
    ),
    civil_status: z.string().min(1, 'Civil status is required'),
    religion_code: z.string(),

    // CONTACT INFORMATION
    tel_no: z.string().max(15, 'Maximum length is 15'),
    mobile_no: z.string().min(11, 'Mob. number is required').max(11, 'Maximum length is 11'),
    personal_email: z.string().max(30, 'Maximum length is 30'),
    company_email: z.string().max(30, 'Maximum length is 30'),

    // STREET ADDRESS
    street_address: z.string().min(1, 'Street Address is required').max(100, 'Maximum length is 100'),
    provincial_code: z.string().min(1, 'Provincial code is required'),
    zip_code: z.string().min(1, 'Zip code is required').max(4, 'Maximum length is 4'),

    // EMPLOYMENT INFORMATION
    hire_date: z.coerce.date().refine(
        (date) => date <= new Date(),
        { message: 'Hire date must be today or in the past' }
    ),
    job_id: z.string().min(1, 'Position is required').max(6, 'Maximum length is 6'),
    employment_status: z.string().min(1, 'Employment status is required').max(3, 'Maximum length is 3'),
    empstat_code: z.string().min(1, 'Employee status is required').max(1, 'Maximum length is 1'),
    start_date: z.coerce.date(),
    end_date: z.coerce.date(),
    supervisor_id: z.string().min(1, 'Supervisor is required').max(6, 'Maximum length is 6'),
    depthead_id: z.string().min(1, 'Dept. head is required').max(6, 'Maximum length is 6'),
    divhead_id: z.string().min(1, 'Div. head is required').max(6, 'Maximum length is 6'),
    is_head_office: z.enum(['0', '1'], {
        errorMap: () => ({ message: 'Must be either Yes or No' }),
    }),
    is_retired: z.enum(['0', '1'], {
        errorMap: () => ({ message: 'Must be either Yes or No' }),
    }),
    has_lunch_out_in: z.enum(['0', '1'], {
        errorMap: () => ({ message: 'Must be either Yes or No' }),
    }),

    // PAYROLL INFORMATION
    salary_amount: z.string().min(1, 'Salary is required'),
    tin_no: z.string().min(1, 'TIN No. is required').max(20, 'Maximum length is 20'),
    sss_no: z.string().min(1, 'SSS No. is required').max(20, 'Maximum length is 20'),
    pagibig_no: z.string().min(1, 'Pagibig No. is required').max(20, 'Maximum length is 20'),
    philhealth_no: z.string().min(1, 'Philhealth No. is required').max(20, 'Maximum length is 20'),
};


const user_zod = {
    password: z.string()
                .min(8, { message: "Password must be at least 8 characters long" })
                .refine((val) => /[A-Z]/.test(val), {
                    message: "Password must contain at least one uppercase letter",
                })
                .refine((val) => /[a-z]/.test(val), {
                    message: "Password must contain at least one lowercase letter",
                })
                .refine((val) => /[0-9]/.test(val), {
                    message: "Password must contain at least one number",
                }),
    password_confirmation: z.string().min(1, 'Confirm Password is required')
}

const job_zod = {
    job_title: z.string().min(1, 'Job Title is required').max(50, 'Maximum length is 50'),
    department_id: z.string().min(1, 'Department ID is required').max(6, 'Maximum length is 6')
}

const div_zod = {
    division_id: z.string().min(1, 'Division ID is required').max(6, 'Maximum length is 6'),
    division_name: z.string().min(1, 'Division name is required').max(50, 'Maximum length is 50'),
    divhead_id: z.string().min(1, 'Division head is required').max(6, 'Maximum length is 6')
}

const dept_zod = {
    department_id: z.string().min(1, 'Department ID is required').max(6, 'Maximum length is 6'),
    division_id: z.string().min(1, 'Division ID is required').max(6, 'Maximum length is 6'),
    department_name: z.string().min(1, 'Department name is required').max(50, 'Maximum length is 50'),
    depthead_id: z.string().min(1, 'Department head is required').max(6, 'Maximum length is 6')
}

const holiday_zod = {
    holiday_name: z.string().min(1, 'Holiday is required').max(100, 'Maximum length is 100'),
    holiday_date: z.coerce.date(),
    holiday_type: z.string().min(1, 'Holiday Type is required').max(3, 'Maximum length is 3'),
    holiday_duration: z.string().min(1, 'Holiday Duration is required').max(15, 'Maximum length is 15'),
    holiday_time: z.string(),
    holiday_employees: z.string().min(1, 'Holiday Employees is required')
}

const credit_zod = {
    employee_id: z.string().min(1, 'Employee is required').max(6, 'Invalid employee'),
    timeoff_type: z.string().min(1, 'Timeoff type is required').max(3, 'Invalid credit type'),
    timeoff_credit: z.coerce.number().min(0, 'Number of credits is required'),
    valid_from: z.coerce.date(),
    valid_until: z.coerce.date(),
    description: z.string().max(200, 'Maximum length is 200')
}

const doc_zod = {
    employee_id: z.string().min(1, 'Employee is required').max(6, 'Invalid employee'),
    doc_type: z.string().min(1, 'Document Type is required'),
    title: z.string().max(255, 'Title is too long; it should be no more than 255 characters.'),
    date_created: z.coerce.date(),
    remarks: z.string(),
}
