/**
 * Zod Schema for New Business Form Validation
 * This file contains the validation schema that matches the backend validation rules
 */

// Initialize Zod if not already available
if (typeof window.Zod === 'undefined') {
    console.error('Zod is not loaded. Please include the Zod library before this script.');
}

const newBusinessSchema = window.Zod.z.object({
    // Planholder Information
    last_name: window.Zod.z.string()
        .min(1, 'Last name is required')
        .max(255, 'Last name must not exceed 255 characters')
        .regex(/^[a-zA-Z\s]+$/, 'Last name can only contain letters and spaces'),

    first_name: window.Zod.z.string()
        .min(1, 'First name is required')
        .max(255, 'First name must not exceed 255 characters')
        .regex(/^[a-zA-Z\s]+$/, 'First name can only contain letters and spaces'),

    middle_name: window.Zod.z.string()
        .max(255, 'Middle name must not exceed 255 characters')
        .regex(/^[a-zA-Z\s.]*$/, 'Middle name can only contain letters, periods and spaces')
        .optional(),

    suffix: window.Zod.z.string()
        .max(255, 'Suffix must not exceed 255 characters')
        .optional(),

    // Address Information
    address: window.Zod.z.string()
        .min(1, 'Address is required')
        .max(500, 'Address must not exceed 500 characters'),

    billing_address: window.Zod.z.string()
        .min(1, 'Billing address is required')
        .max(500, 'Billing address must not exceed 500 characters'),

    // Birth Information
    birth_date: window.Zod.z.string()
        .min(1, 'Date of birth is required')
        .refine((date) => {
            const selectedDate = new Date(date);
            const today = new Date();
            return selectedDate <= today;
        }, 'Date of birth cannot be in the future'),

    age: window.Zod.z.string()
        .min(1, 'Age is required')
        .refine((val) => {
            const num = parseInt(val);
            return !isNaN(num) && num >= 1 && num <= 120;
        }, 'Age must be a number between 1 and 120'),

    birth_place: window.Zod.z.string()
        .min(1, 'Place of birth is required')
        .max(255, 'Place of birth must not exceed 255 characters'),

    // General Information
    sex: window.Zod.z.enum(['M', 'F'], {
        errorMap: () => ({ message: 'Please select a valid sex' })
    }),

    civil_status: window.Zod.z.string()
        .min(1, 'Civil status is required')
        .max(255, 'Civil status must not exceed 255 characters'),

    religion: window.Zod.z.string()
        .min(1, 'Religion is required')
        .max(255, 'Religion must not exceed 255 characters'),

    nationality: window.Zod.z.string()
        .min(1, 'Nationality is required')
        .max(255, 'Nationality must not exceed 255 characters'),

    height: window.Zod.z.string()
        .min(1, 'Height is required')
        .max(255, 'Height must not exceed 255 characters'),

    weight: window.Zod.z.string()
        .min(1, 'Weight is required')
        .refine((val) => {
            const num = parseFloat(val);
            return !isNaN(num) && num >= 1 && num <= 500;
        }, 'Weight must be a number between 1 and 500 kg'),

    // Contact Information
    contact_number: window.Zod.z.string()
        .optional(),

    email: window.Zod.z.string()
        .optional(),

    // Occupation Information
    occupation: window.Zod.z.string()
        .optional(),

    place_of_work: window.Zod.z.string()
        .optional(),

    // Plan Information
    program: window.Zod.z.string()
        .min(1, 'Program selection is required')
        .max(255, 'Program must not exceed 255 characters'),

    plan_value: window.Zod.z.number()
        .min(20000, 'Minimum plan value is 20,000')
        .max(200000, 'Maximum plan value is 200,000'),

    mode_of_payment: window.Zod.z.string()
        .min(1, 'Mode of payment is required')
        .max(255, 'Mode of payment must not exceed 255 characters'),

    years_of_coverage: window.Zod.z.string()
        .optional()
        .refine(val => {
            if (!val) return true;
            const num = parseInt(val);
            return !isNaN(num) && num >= 1 && num <= 5;
        }, 'Years of coverage must be a number between 1 and 5'),

    years_to_pay: window.Zod.z.string()
        .optional()
        .refine(val => {
            if (!val) return true;
            return val.length >= 1;
        }, 'Years to pay is required'),


    aip: window.Zod.z.string()
        .min(1, 'AIP is required')
        .refine((val) => {
            const num = parseFloat(val);
            return !isNaN(num) && num >= 0;
        }, 'AIP must be a valid number'),

    contract_price: window.Zod.z.number()
        .min(0.01, 'Contract price must be at least 0.01'),

    installment_amount: window.Zod.z.number()
        .min(0.01, 'Installment amount must be at least 0.01'),
});

// Export the schema
window.newBusinessSchema = newBusinessSchema;
