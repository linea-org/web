const PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Whether this looks like one email address. Only sending to it can tell whether it exists. */
export const isEmail = (text: string): boolean => text.length <= 320 && PATTERN.test(text.trim());
