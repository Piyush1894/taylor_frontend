export const emailValidator = (_, value) => {
    if (!value) return Promise.reject('Email is required');
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(value) ? Promise.resolve() : Promise.reject('Please enter a valid email');
};

export const phoneValidator = (_, value) => {
    if (!value) return Promise.reject('Phone number is required');
    return /^[6-9]\d{9}$/.test(value)
        ? Promise.resolve()
        : Promise.reject('Enter a valid 10-digit Indian mobile number');
};

export const passwordValidator = (_, value) => {
    if (!value) return Promise.reject('Password is required');
    if (value.length < 6) return Promise.reject('Password must be at least 6 characters');
    return Promise.resolve();
};

export const confirmPasswordValidator = (getFieldValue) => ({
    validator(_, value) {
        if (!value || getFieldValue('password') === value) return Promise.resolve();
        return Promise.reject('Passwords do not match!');
    },
});

export const requiredValidator = (fieldName) => ({
    required: true,
    message: `${fieldName} is required`,
});
