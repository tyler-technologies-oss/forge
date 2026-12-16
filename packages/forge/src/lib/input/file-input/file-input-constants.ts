export const FILE_INPUT_TAG_NAME: keyof HTMLElementTagNameMap = 'forge-file-input';

/** Which camera or microphone a mobile browser should use to capture a file: the one that faces the user, or the one that faces away. */
export type FileInputCapture = '' | 'user' | 'environment';
