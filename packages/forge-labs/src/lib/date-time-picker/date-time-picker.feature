Feature: Picking a date and time
  People use the date and time picker to choose when something happens, such as a meeting or a booking.
  Each scenario runs with the browser on both sides of UTC, so dates must not shift by a day.

  Background:
    Given today is November 16, 2026

  Rule: Date-only limits include the whole first and last day

    Scenario: The first and last allowed days can be picked
      Given a date and time picker that allows dates from "2026-11-10" to "2026-11-20"
      Then November 10, 2026 and November 20, 2026 can be picked
      And November 9, 2026 and November 21, 2026 cannot be picked

    Scenario: A time on the first allowed day is valid
      Given a date and time picker that allows dates from "2026-11-10" to "2026-11-20"
      When the user picks November 10, 2026 at 9:00 AM
      Then the picker holds November 10, 2026 at 9:00 AM
      And the picker is valid

    Scenario: A time on the last allowed day is valid
      Given a date and time picker that allows dates from "2026-11-10" to "2026-11-20"
      When the user picks November 20, 2026 at 2:00 PM
      Then the picker holds November 20, 2026 at 2:00 PM
      And the picker is valid

  Rule: Forms receive the local date and time the user picked

    Scenario: Submitting a date and time
      Given a date and time picker named "meeting" in a form
      When the user picks November 10, 2026 at 2:00 PM
      Then the form submits "meeting" as "2026-11-10T14:00"

    Scenario: Submitting a date and time range
      Given a date and time range picker named "trip" in a form
      When the app sets the range from November 10, 2026 at 9:00 AM to November 12, 2026 at 5:30 PM
      Then the form submits "trip.from" as "2026-11-10T09:00"
      And the form submits "trip.to" as "2026-11-12T17:30"

  Rule: The quick-range presets and the calendar header can be turned off

    Scenario: Hiding the quick-range presets
      Given a date range picker with the quick ranges turned off
      Then no quick-range presets are shown

    Scenario: Showing the quick-range presets by default
      Given a date range picker
      Then the "Today" quick-range preset is shown

    Scenario: Hiding the calendar header
      Given a date and time picker with the calendar header turned off
      Then the calendar header is not shown

  Rule: Changing what kind of date is picked clears the value

    Scenario: Switching from a single date to a date range
      Given a required date and time picker set to November 10, 2026 at 2:00 PM
      When the app switches the picker to pick a date range
      Then the picker has no value
      And the picker reports that a value is missing

  Rule: People who use a keyboard can reach the days in an inline picker

    Scenario: Tabbing from the calendar header reaches a day
      Given a date and time picker
      When the user tabs forward from the "Previous month" button
      Then a day in the calendar has keyboard focus

  Rule: A read-only picker stays readable with assistive technology

    Scenario: The listed times are not announced as unavailable
      Given a read-only time slot picker set to November 10, 2026 at 2:00 PM
      Then no listed time is announced as unavailable
      And the list of times is announced as read-only

  Rule: A label supplied for the Today button is not replaced

    Scenario: A translated Today button
      Given a date range picker with a Today button labelled "Hoy"
      Then the Today button is named "Hoy"
