import { createContext } from '@lit/context';
import { COMPONENT_NAME_PREFIX } from '../constants.js';
import type { InputSize } from '../input/base/base-input-constants.js';

export const LISTBOX_TAG_NAME: keyof HTMLElementTagNameMap = `${COMPONENT_NAME_PREFIX}listbox`;

/** The sizes of a listbox and its options, which are the same as the sizes of an input. */
export type ListboxSize = InputSize;

/** The block size of an option at each size, which matches the block size of an input. */
export const LISTBOX_OPTION_HEIGHTS: Record<ListboxSize, number> = { 'extra-small': 24, small: 32, medium: 40, large: 48, 'extra-large': 56 };

export const LISTBOX_SIZE = createContext<ListboxSize>('forge-listbox-size');
export const LISTBOX_DRAG_LINK = createContext<boolean>('forge-listbox-drag-link');
export const LISTBOX_REORDERABLE = createContext<boolean>('forge-listbox-reorderable');
