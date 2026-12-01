Feature: Typing a date and time into a field linked to a picker
  The date and time field is where people type a date and time. It is linked to a picker they can open instead.
  The field and the picker always agree on the value.

  Rule: The field shows the linked picker's value, however it changed

    Scenario: The app sets the picker's value
      Given a date and time field linked to a picker
      When the app sets the picker's value to November 10, 2026 at 2:00 PM
      Then the field shows "11/10/2026 02:00 PM"
      And the field does not report a change

  Rule: A field keeps its picker when it moves

    Scenario: Moving a field linked by element reference
      Given a date and time field linked to a picker by element reference
      When the field is moved to another part of the page
      Then the field is still linked to the picker

  Rule: Opening the picker from the keyboard moves focus into it

    Scenario: Pressing Enter on the toggle button
      Given a date and time field linked to a picker
      When the user presses Enter on the "Toggle date and time picker" button
      Then keyboard focus is inside the picker

  Rule: A field gives back the toggle button a developer supplied

    Scenario: Unlinking the picker from a field that has the developer's own toggle button
      Given a date and time field linked to a picker by element reference, with a developer's "Menu" button that opens a menu
      When the app unlinks the picker from the field
      Then the "Menu" button opens a menu again

  Rule: A validation error is announced without moving focus

    Scenario: Checking a required field that is empty
      Given a required date and time field linked to a picker
      When the app checks the field for errors
      Then an alert says "Please select a date and time."

  Rule: Closing the picker from the keyboard returns focus to the field

    Scenario: Pressing Escape inside the picker
      Given a date and time field linked to a picker
      When the user opens the picker with the Down Arrow key
      And the user presses Escape
      Then keyboard focus is in the field's input

  Rule: A read-only field does not offer a toggle that does nothing

    Scenario: The toggle button of a read-only field
      Given a read-only date and time field linked to a picker
      Then the "Toggle date and time picker" button is disabled
