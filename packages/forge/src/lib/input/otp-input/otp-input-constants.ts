export const OTP_INPUT_TAG_NAME: keyof HTMLElementTagNameMap = 'forge-otp-input';

export const OTP_INPUT_DEFAULT_LENGTH = 4;

/** The characters that an OTP input accepts. */
export type OtpInputType = 'numeric' | 'alphanumeric' | 'text';
