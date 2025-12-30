export type ValidateResult = { valid: boolean; errorMessage?: string };

const DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

const validateDate = (year: number, month: number, day: number): boolean => {
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function validateInputs(title: string, type: string, description: string, locationName: string, date: string, time: string, maxParticipants: string): ValidateResult {
    if (!title.trim()) {
        return { valid: false, errorMessage: "Title cannot be empty"};
    }

    if (!description.trim()) {
        return { valid: false, errorMessage: "Description cannot be empty"};
    }

    if (!locationName.trim()) {
        return { valid: false, errorMessage: "Location cannot be empty"};
    }
    
    if (!DATE_REGEX.test(date.trim())) {
        return { valid: false, errorMessage: "Date is not valid"};
    }

    const [yearStr, monthStr, dayStr] = date.trim().split("-");
    const year = Number(yearStr), month = Number(monthStr), day = Number(dayStr);

    if (!validateDate(year, month, day)) {
        return { valid: false, errorMessage: "Date is not valid"};
    }

    
    if (!TIME_REGEX.test(time.trim())) {
        return { valid: false, errorMessage: "Time is not valid"};
    }

    const [hourStr, minuteStr] = time.trim().split(":");
    const hour = Number(hourStr), minute = Number(minuteStr);

    const inputDateTime = new Date(year, month - 1, day, hour, minute);
    const currentDateTime = new Date();
    currentDateTime.setSeconds(0, 0);
    currentDateTime.setMilliseconds(0);

    if (inputDateTime < currentDateTime) {
        return { valid: false, errorMessage: "Event date and time must be in the future"};
    }

    if (!maxParticipants.trim()) {
        return { valid: false, errorMessage: "Max participants cannot be empty"};
    }
    else{
        const maxPartNum = Number(maxParticipants);
        if (isNaN(maxPartNum) || !Number.isInteger(maxPartNum) || maxPartNum <= 0) {
            return { valid: false, errorMessage: "Max participants must be a positive integer"};
        }

        if (maxPartNum > 30) {
            return { valid: false, errorMessage: "Max participants cannot exceed 30"};
        }
    }

    return { valid: true };

}