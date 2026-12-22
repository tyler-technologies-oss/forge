# Common Messages

How to display and word deletes, empty states, errors, onboarding, success messages, and unsaved changes.

This guide helps you write consistent copy for the messages product teams need most, within Tyler's [voice and tone](./voice-and-tone.md). Each message type has its own place on the [tone map](./voice-and-tone.md#tone-map).

## Deleting records

### How to display

When users delete a record, tell them what will happen with a [confirmation dialog](../../components/confirmation-dialog.md).

Don't use inline messages, banners, or toasts to tell users about deleting records.

### Guidelines

**Do**

- Let the user know what will happen if they delete.
- Ask for confirmation of the action.
- Use sentence case and punctuation.
- Balance a formal and serious tone.

**Don't**

- Don't use multiple questions in the copy.
- Don't use all caps or leave off punctuation.
- Don't forget to confirm the delete action with the user.
- Don't use a casual or lighthearted tone.

### Examples

**Do**

- Once deleted, you will no longer have access to this record. Delete this record?
- Deleting this document will remove it from all linked accounts. Are you sure you want to delete?
- Deleting this record will permanently remove it from all associated accounts. Do you want to delete?

**Don't**

- Delete file? Are you sure you want to delete this file?
- PLEASE CONFIRM. Do you want to delete?
- Ooops! Do you really want to delete this? There's no going back.

## Empty states

### How to display

Empty states follow the [page state](../../components/page-state.md) guidance. Review its examples before you write one.

### Guidelines

**Do**

- Tell the user what is missing, using "you."
- Tell the user how to move forward.
- Use sentence case and punctuation for body copy.
- Whenever possible, use one verb for your button label.
- Balance a serious and lighthearted tone.

**Don't**

- Don't use all caps or leave off punctuation.
- Don't use "click" or "click here" for a button label.
- Don't leave the user unsure how to move forward.
- Don't be too formal in tone.

### Examples

**Do**

- You haven't created any proposals. Click the button below to begin. (Create)
- You don't have any invoices. You can create or import invoices. (Create) (Import)
- You haven't entered a due date. Select or enter one for each proposal stage. (Select date)

**Don't**

- NO PROPOSALS EXIST! (Click here.)
- There are no invoices in the system. (Click)
- You did not enter a due date. We recommend that you enter one now. (PLEASE ENTER DUE DATE)

## Error messages

### How to display

Use [inline messages](../../components/inline-message.md), [dialogs](../../components/dialog.md), or [banners](../../components/banner.md) for error messages. Review each component's guidance to decide which fits your use case best.

**Don't use toasts for errors.**

**Consider the severity**

Critical errors or system failures may need a prominent display, like a dialog. Banners and inline messages suit issues that need little user interaction.

### Guidelines

**Do**

- Tell the user what caused the error.
- Tell the user how to fix the error or what to do next.
- Use sentence case and punctuation.
- Balance a formal and serious tone.

**Don't**

- Don't use all caps or leave off punctuation.
- Whenever possible, don't tell the user to contact software support. Give them actionable next steps instead.
- Don't use a casual or lighthearted tone.

### Examples

**Do**

- There was an error loading invoice data. Please refresh the page to try again.
- Sorry! There's a problem on our end. The process you requested will take longer than usual. You can work in other programs while it finishes.
- Due to inactivity, we've signed you out. Please sign in to get back to your work.

**Don't**

- ERROR! You can't perform this action.
- Error w780-r5.
- Ooops! Something's wrong. Please contact support.

## Onboarding

### Guidelines

**Do**

- Use one to three words to greet the user.
- Let the user know an action is in progress or complete.
- Let the user know what they can do next.
- Balance a casual and lighthearted tone.
- Use sentence case and punctuation.

**Don't**

- Don't use all caps or leave off punctuation.
- Don't forget to let the user know when a process is complete and what they can do next.
- Don't use a serious or formal tone.

### Examples

**Do**

- Welcome. We're building your experience... You're all set!
- Welcome to Hub! Let's start making Hub yours. Select the areas you work in. Here's the content you selected. Please choose a page as your home page. Nice work! Let's see your new home page.
- Welcome to the ACA Command Center. This program organizes the steps for 1094/1095 reporting in compliance with the Affordable Care Act.

**Don't**

- HEY! Hang tight while we work...DONE! See your work.
- Yo. You can chill for a minute.
- Hi...almost there...one more sec...all done. Take a look.

## Success messages

### How to display

Use [toasts](../../components/toast.md), [banners](../../components/banner.md), or [inline messages](../../components/inline-message.md) for success messages.

Don't use dialogs to tell users about a success.

**Start with a toast**

Toasts meet most success message use cases. Review each component's guidance to see which works best for your use case.

### Guidelines

**Do**

- Use one to three words in an exclamatory sentence with punctuation.
- Let the user know an action is in progress or complete.
- Let the user know what they can do next.
- Balance a casual and lighthearted tone.
- Use sentence case and punctuation.

**Don't**

- Don't use all caps or leave off punctuation.
- Don't use lengthy sentences, questions, or two exclamatory sentences.
- Don't use a serious or formal tone.

### Examples

**Do**

- Way to go! Make edits to your profile anytime by clicking on your name.
- Nice work! Drag and drop modules to continue building your teams.
- Great! You created your first journal entry.

**Don't**

- SWEET! You did it!
- Well done! You're on your way!
- Waaay to go.

## Unsaved changes

### How to display

Warn users about unsaved changes with a [confirmation dialog](../../components/confirmation-dialog.md). It's important to stop users from losing their changes, so always use a dialog.

Don't use inline messages, banners, or toasts to tell users about unsaved changes.

### Guidelines

**Do**

- Use one to three words in an exclamatory sentence with punctuation.
- Let the user know what they can do next.
- Balance a casual and serious tone.
- Use sentence case and punctuation.

**Don't**

- Don't use all caps or leave off punctuation.
- Don't use lengthy sentences, questions, or two exclamatory sentences.
- Don't use a lighthearted tone.

### Examples

**Do**

- Hold on! Save changes before you go?
- Wait! Do you want to save your changes?
- Stop! Please save your changes.

**Don't**

- Hold Up! Do you want to save your changes?
- YIKES! Your changes will not be saved if you go.
- Unsaved changes!
