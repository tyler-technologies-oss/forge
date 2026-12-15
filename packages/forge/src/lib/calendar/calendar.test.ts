import { describe, it, expect, vi } from 'vitest';
import { render } from 'vitest-browser-lit';
import { html } from 'lit';
import { isSameDate } from '../core/utils/date-utils.js';
import { task } from '../core/utils/utils.js';
import { getDateId } from './calendar-dom-utils.js';
import { CALENDAR_CONSTANTS, CALENDAR_MENU_CONSTANTS, type ICalendarComponent, type ICalendarDateSelectEventData, type ICalendarEvent } from './index.js';

import './calendar.js';

const DAYS_IN_WEEK = 7;

describe('Calendar', () => {
  it('should instatiate component with shadow dom', async () => {
    const harness = await createFixture();
    expect(harness.calendarElement.shadowRoot).not.toBeNull();
  });

  it('should contain the month button', async () => {
    const harness = await createFixture();
    expect(harness.monthButton).toBeTruthy();
  });

  it('should contain the year button', async () => {
    const harness = await createFixture();
    expect(harness.yearButton).toBeTruthy();
  });

  it('should contain the previous button', async () => {
    const harness = await createFixture();
    expect(harness.previousButton).toBeTruthy();
  });

  it('should contain the next button', async () => {
    const harness = await createFixture();
    expect(harness.nextButton).toBeTruthy();
  });

  it('should give every week row a grid cell for each day when the month has empty leading and trailing days', async () => {
    const screen = render(html`<forge-calendar month="1" year="2026"></forge-calendar>`);
    const harness = new CalendarHarness(screen.container.querySelector('forge-calendar') as ICalendarComponent);
    await task();

    const weekRows = Array.from(harness.dateGrid.querySelectorAll('[role="row"]')).filter(row => !row.querySelector('[role="columnheader"]'));
    const cellCounts = weekRows.map(row => row.querySelectorAll(':scope > [role="gridcell"]').length);

    expect(cellCounts.length).toBeGreaterThan(0);
    expect(cellCounts.every(count => count === DAYS_IN_WEEK)).toBe(true);
  });

  it('should show this year by default', async () => {
    const harness = await createFixture();
    expect(harness.calendarElement.year).toBe(new Date().getFullYear());
  });

  it('should show this month by default', async () => {
    const harness = await createFixture();
    expect(harness.calendarElement.month).toBe(new Date().getMonth());
  });

  it('should highlight today by default', async () => {
    const harness = await createFixture();
    expect(harness.calendarElement.showToday).toBe(true);
  });

  it('should open in single mode by default', async () => {
    const harness = await createFixture();
    expect(harness.calendarElement.mode).toBe('single');
  });

  it('should initialize with no dates selected', async () => {
    const harness = await createFixture();
    expect(harness.calendarElement.value).toBeNull();
  });

  it('should initialize with 42 dates in the date view', async () => {
    const harness = await createFixture();
    const dateGrid = harness.dateGrid;
    expect(dateGrid.childElementCount).toBe(6);
    const rows = Array.from(dateGrid.children);
    rows.forEach((row: Element) => {
      expect(row.childElementCount).toBe(7);
    });
  });

  it('should allow value to be set', async () => {
    const harness = await createFixture();
    harness.calendarElement.value = [new Date()];
    expect(harness.calendarElement.value).not.toBeNull();
  });

  it('should allow showToday to be set to false', async () => {
    const harness = await createFixture();
    harness.calendarElement.showToday = false;
    expect(harness.calendarElement.showToday).toBe(false);
  });

  it('should allow showToday to be set to true', async () => {
    const harness = await createFixture();
    harness.calendarElement.showToday = false;
    harness.calendarElement.showToday = true;
    expect(harness.calendarElement.showToday).toBe(true);
  });

  it('should select the correct date when selectDate is called', async () => {
    const harness = await createFixture();
    const date = new Date();
    harness.calendarElement.selectDate(date);
    expect(harness.calendarElement.value).toEqual(date);
  });

  it('should do nothing if selectDate is called with an already selected date', async () => {
    const harness = await createFixture();
    const date = new Date();
    harness.calendarElement.selectDate(date);
    harness.calendarElement.selectDate(date);
    expect((harness.calendarElement.value as Date).toDateString()).toBe(date.toDateString());
  });

  it('should remove the correct date when deselectDate is called', async () => {
    const harness = await createFixture();
    const date = new Date();
    harness.calendarElement.selectDate(date);
    harness.calendarElement.deselectDate(date);
    expect(harness.calendarElement.value).toBeNull();
  });

  it('should select the correct date when toggle date is called with a currently non-selected date', async () => {
    const harness = await createFixture();
    const date = new Date();
    harness.calendarElement.toggleDate(date);
    expect(harness.calendarElement.value).toEqual(date);
  });

  it('should deselect the correct date when toggle date is called with a currently non-selected date', async () => {
    const harness = await createFixture();
    const date = new Date();
    harness.calendarElement.selectDate(date);
    harness.calendarElement.toggleDate(date);
    expect(harness.calendarElement.value).toBeNull();
  });

  it('should allow multiple dates to be selected when mode is multiple', async () => {
    const harness = await createFixture();
    harness.calendarElement.mode = 'multiple';
    const someDates = getTodayAndTomorrow();
    harness.calendarElement.selectDate(someDates[0]);
    harness.calendarElement.selectDate(someDates[1]);

    expect((harness.calendarElement.value as Date[]).length).toBe(2);
  });

  it('should remove a selected date when mode is multiple is enabled and removeDate is called with a selected date', async () => {
    const harness = await createFixture();
    harness.calendarElement.mode = 'multiple';
    const someDates = getTodayAndTomorrow();
    harness.calendarElement.selectDate(someDates[0]);
    harness.calendarElement.deselectDate(someDates[0]);

    expect(harness.calendarElement.value).toEqual([]);
  });

  it('should remove a selected date when mode is multiple is enabled and toggleDate is called with a selected date', async () => {
    const harness = await createFixture();
    harness.calendarElement.mode = 'multiple';
    const someDates = getTodayAndTomorrow();
    harness.calendarElement.selectDate(someDates[0]);
    harness.calendarElement.toggleDate(someDates[0]);

    expect(harness.calendarElement.value).toEqual([]);
  });

  it('should clear selected dates if set to null', async () => {
    const harness = await createFixture();
    harness.calendarElement.value = new Date();
    harness.calendarElement.value = null;

    expect(harness.calendarElement.value).toBeNull();
  });

  it('should set disabled dates when a single date is provided', async () => {
    const harness = await createFixture();
    const date = new Date();
    harness.calendarElement.disabledDates = date;

    expect(harness.calendarElement.disabledDates).toBeTruthy();
  });

  it('should set disabled dates when an array of dates is provided', async () => {
    const harness = await createFixture();
    const dateArray = [new Date('12/31/1999'), new Date('1/1/2000')];
    harness.calendarElement.disabledDates = dateArray;

    expect(harness.calendarElement.disabledDates).toEqual(dateArray);
  });

  it('should clear disabled dates if set to null', async () => {
    const harness = await createFixture();
    harness.calendarElement.disabledDates = new Date();
    harness.calendarElement.disabledDates = null;

    expect(harness.calendarElement.disabledDates).toBeNull();
  });

  it('should disallow a disabled date to be selected through the ui', async () => {
    const harness = await createFixture();
    const date = new Date('12/25/2010');
    harness.calendarElement.disabledDates = new Date('12/25/2010');
    harness.getDateElement(date)?.click();

    expect(harness.calendarElement.value).toBeNull();
  });

  it('should set the month to that of the min date if min date is set later than the current month', async () => {
    const harness = await createFixture();
    harness.calendarElement.month = 1;
    harness.calendarElement.year = 2010;
    harness.calendarElement.min = new Date('3/10/2010');

    expect(harness.calendarElement.month).toBe(2);
  });

  it('should set the year to that of the min date if min date is set later than the current year', async () => {
    const harness = await createFixture();
    harness.calendarElement.month = 2;
    harness.calendarElement.year = 2009;
    harness.calendarElement.min = new Date('3/10/2010');

    expect(harness.calendarElement.year).toBe(2010);
  });

  it('should set the month to that of the max date if max date is set earlier than the current month', async () => {
    const harness = await createFixture();
    harness.calendarElement.month = 5;
    harness.calendarElement.year = 2010;
    harness.calendarElement.max = new Date('3/10/2010');

    expect(harness.calendarElement.month).toBe(2);
  });

  it('should set the year to that of the max date if max date is set earlier than the current year', async () => {
    const harness = await createFixture();
    harness.calendarElement.year = 2009;
    harness.calendarElement.max = new Date('3/10/2008');

    expect(harness.calendarElement.year).toBe(2008);
  });

  it('should show an additional events icon when more than three events are set on a date', async () => {
    const harness = await createFixture();
    const eventsCallback = (date: Date): ICalendarEvent[] => [
      { date, label: 'Test event', color: 'blue' },
      { date, label: 'Test event', color: 'light-green' },
      { date, label: 'Test event', color: 'cyan' },
      { date, label: 'Test event', color: 'teal' }
    ];
    harness.calendarElement.eventBuilder = eventsCallback;
    expect(harness.firstDate.querySelector(`.${CALENDAR_CONSTANTS.classes.EVENT_OVERFLOW}`)).toBeTruthy();
  });

  it('should call dateBuilder when it is set', async () => {
    const harness = await createFixture();
    const dateBuilderSpy = vi.fn();
    harness.calendarElement.dateBuilder = (date, element) => {
      dateBuilderSpy();
      return element;
    };
    expect(dateBuilderSpy).toHaveBeenCalled();
  });

  describe('attributes', () => {
    it('should update to show today when the showToday attribute is set', async () => {
      const harness = await createFixture();
      harness.calendarElement.setAttribute(CALENDAR_CONSTANTS.attributes.SHOW_TODAY, '');
      expect(harness.calendarElement.showToday).toBe(true);
    });

    it('should update to the specified month when the month attribute is set', async () => {
      const harness = await createFixture();
      harness.calendarElement.setAttribute(CALENDAR_CONSTANTS.attributes.MONTH, '6');
      expect(harness.calendarElement.month).toBe(6);
    });

    it('should update to the specified year when the year attribute is set', async () => {
      const harness = await createFixture();
      harness.calendarElement.setAttribute(CALENDAR_CONSTANTS.attributes.YEAR, '1970');
      expect(harness.calendarElement.year).toBe(1970);
    });

    it('should enable multiselect when the mode attribute is set to multiple', async () => {
      const harness = await createFixture();
      harness.calendarElement.setAttribute(CALENDAR_CONSTANTS.attributes.MODE, 'multiple');
      expect(harness.calendarElement.mode).toBe('multiple');
    });

    it('should leave one month selected if multiple months are selected and multiselect is disabled', async () => {
      const harness = await createFixture();
      harness.calendarElement.mode = 'multiple';
      const someDates = getTodayAndTomorrow();
      harness.calendarElement.value = someDates;
      harness.calendarElement.mode = 'single';

      expect(harness.calendarElement.value).not.toBeNull();
    });

    it('should disable the date before the minimum date set', async () => {
      const harness = await createFixture();
      const date = new Date('1/2/2000');
      const previous = new Date(date);
      previous.setDate(previous.getDate() - 1);
      harness.calendarElement.min = date;
      harness.calendarElement.goToDate(date);
      harness.getDateElement(previous)?.click();

      expect(harness.calendarElement.value).toBeNull();
    });

    it('should disable the date after the maximum date set', async () => {
      const harness = await createFixture();
      const date = new Date('1/2/2000');
      const next = new Date(date);
      next.setDate(next.getDate() + 1);
      harness.calendarElement.max = date;
      harness.calendarElement.goToDate(date);
      harness.getDateElement(next)?.click();

      expect(harness.calendarElement.value).toBeNull();
    });

    it('should contain the correct disabled days of the week', async () => {
      const harness = await createFixture();
      const disabledDaysOfWeek = [0, 1];
      harness.calendarElement.disabledDaysOfWeek = disabledDaysOfWeek;
      expect(harness.calendarElement.disabledDaysOfWeek).toEqual(disabledDaysOfWeek);
    });

    it('should disable sundays when disableDayOfWeek is 0', async () => {
      const harness = await createFixture();
      harness.calendarElement.disabledDaysOfWeek = [0];
      const allSundayDates = Array.from(harness.rootElement.querySelectorAll('tbody tr'))
        .map(tr => tr.querySelector('td'))
        .filter(td => td!.hasAttribute('data-date'));
      const thatAllSundaysAreDisabled = allSundayDates.every(d => d!.getAttribute('aria-disabled') === 'true');
      expect(thatAllSundaysAreDisabled).toBe(true);
    });

    it('should enable range selection when the mode attribute is set', async () => {
      const harness = await createFixture();
      harness.calendarElement.setAttribute(CALENDAR_CONSTANTS.attributes.MODE, 'range');
      expect(harness.calendarElement.mode).toBe('range');
    });

    it('should default to show header when the show-header attribute is not set', async () => {
      const harness = await createFixture();
      expect(harness.calendarElement.showHeader).toBe(true);
    });

    it('should disable show header when the show-header attribute is set to false', async () => {
      const harness = await createFixture();
      harness.calendarElement.setAttribute(CALENDAR_CONSTANTS.attributes.SHOW_HEADER, 'false');
      expect(harness.calendarElement.showHeader).toBe(false);
    });

    it('should enable show header when show-header attribute is set to true', async () => {
      const harness = await createFixture();
      harness.calendarElement.showHeader = false;
      harness.calendarElement.setAttribute(CALENDAR_CONSTANTS.attributes.SHOW_HEADER, 'true');
      expect(harness.calendarElement.showHeader).toBe(true);
    });

    it('should default to single mode when the mode attribute is not set', async () => {
      const harness = await createFixture();
      expect(harness.calendarElement.mode).toBe('single');
    });

    it('should enter multiple mode when the mode attribute is set to multiple', async () => {
      const harness = await createFixture();
      harness.calendarElement.setAttribute(CALENDAR_CONSTANTS.attributes.MODE, 'multiple');
      expect(harness.calendarElement.mode).toBe('multiple');
    });

    it('should enter range mode when the mode attribute is set to range', async () => {
      const harness = await createFixture();
      harness.calendarElement.setAttribute(CALENDAR_CONSTANTS.attributes.MODE, 'range');
      expect(harness.calendarElement.mode).toBe('range');
    });

    it('should be readonly when the reaonly attribute is set', async () => {
      const harness = await createFixture();
      harness.calendarElement.setAttribute(CALENDAR_CONSTANTS.attributes.READONLY, '');
      expect(harness.calendarElement.readonly).toBe(true);
    });

    it('should contain the events that are set by array', async () => {
      const harness = await createFixture();
      const events: ICalendarEvent[] = [{ date: new Date(), label: 'Test event', color: 'blue' }];
      harness.calendarElement.events = events;
      expect(harness.calendarElement.events).toEqual(events);
    });

    it('should add events to dates when eventsCallback is set and return a single event', async () => {
      const harness = await createFixture();
      const eventsCallback = (date: Date): ICalendarEvent => ({ date, label: 'Test event', color: 'blue' });
      harness.calendarElement.eventBuilder = eventsCallback;
      expect(harness.firstDate.querySelector(`.${CALENDAR_CONSTANTS.classes.EVENT}`)).toBeTruthy();
    });

    it('should add events to dates when eventsCallback is set and return an array of events', async () => {
      const harness = await createFixture();
      const eventsCallback = (date: Date): ICalendarEvent[] => [{ date, label: 'Test event', color: 'blue' }];
      harness.calendarElement.eventBuilder = eventsCallback;
      expect(harness.firstDate.querySelector(`.${CALENDAR_CONSTANTS.classes.EVENT}`)).toBeTruthy();
    });

    it('should add no events when eventsCallback is set and returns no events', async () => {
      const harness = await createFixture();
      const eventsCallback = (): ICalendarEvent | null => null;
      harness.calendarElement.eventBuilder = eventsCallback;
      expect(harness.firstDate.querySelectorAll(`.${CALENDAR_CONSTANTS.classes.EVENT}`).length).toBe(0);
    });

    it('should set the active date when setActiveDate is called', async () => {
      const harness = await createFixture();
      const today = new Date();
      harness.calendarElement.setActiveDate(today);
      const todayCell = harness.dateGrid.querySelector(`.${CALENDAR_CONSTANTS.classes.DATE_TODAY}`);
      expect(todayCell && todayCell.getAttribute('tabindex')).toBe('0');
    });

    it('should return the active date', async () => {
      const harness = await createFixture();
      const today = new Date();
      harness.calendarElement.setActiveDate(today);
      const activeDate = harness.calendarElement.activeDate;
      expect(isSameDate(today, activeDate)).toBe(true);
    });
  });

  describe('events', () => {
    it('should update selected dates when a date is clicked', async () => {
      const harness = await createFixture();
      harness.firstDate.click();

      await task();
      const firstDate = harness.firstDate;

      expect(harness.calendarElement.value).not.toBeNull();
      expect(firstDate.classList.contains(CALENDAR_CONSTANTS.classes.DATE_SELECTED)).toBe(true);
    });

    it('should add the correct date to selected dates when a date is clicked', async () => {
      const harness = await createFixture();
      const firstDate = harness.firstDate;
      const firstDateValue = firstDate.innerText;
      firstDate.click();

      expect(harness.calendarElement.value instanceof Date).toBe(true);
      expect((harness.calendarElement.value as Date).getDate()).toBe(+firstDateValue);
    });

    it('should remove the correct date from selected dates when a date is clicked', async () => {
      const harness = await createFixture();
      const firstDate = harness.firstDate;
      firstDate.click();
      firstDate.click();

      expect(harness.calendarElement.value).toBeNull();
    });

    it('should remove the correct date from selected dates when a date is clicked and multiselect is enabled', async () => {
      const harness = await createFixture();
      harness.calendarElement.mode = 'multiple';
      const firstDate = harness.firstDate;

      firstDate.click();
      firstDate.click();

      expect(harness.calendarElement.value).toEqual([]);
    });

    it('should select the previous month when the left arrow button is clicked', async () => {
      const harness = await createFixture();
      const startMonth = harness.calendarElement.month;

      harness.previousButton.click();

      expect(harness.calendarElement.month).toBe((startMonth + 12 - 1) % 12);
    });

    it('should select the next month when the right arrow button is clicked', async () => {
      const harness = await createFixture();
      const startMonth = harness.calendarElement.month;

      harness.nextButton.click();

      expect(harness.calendarElement.month).toBe((startMonth + 1) % 12);
    });

    it('should select December if the left arrow button is clicked and January is selected', async () => {
      const harness = await createFixture();
      harness.calendarElement.month = 0;

      harness.previousButton.click();

      expect(harness.calendarElement.month).toBe(11);
    });

    it('should select January if the right arrow button is clicked and December is selected', async () => {
      const harness = await createFixture();
      harness.calendarElement.month = 11;

      harness.nextButton.click();

      expect(harness.calendarElement.month).toBe(0);
    });

    it('should show the month picker when the month button is clicked', async () => {
      const harness = await createFixture();
      harness.monthButton.click();

      expect(harness.menu.hasAttribute('hidden')).toBe(false);
    });

    it('should show the year picker when the year button is clicked', async () => {
      const harness = await createFixture();
      harness.yearButton.click();

      expect(harness.menu.hasAttribute('hidden')).toBe(false);
    });

    it('should show the date view when the menu is closed', async () => {
      const harness = await createFixture();
      const yearButton = harness.yearButton;
      yearButton.click();
      await task();
      yearButton.click();
      await task(300);

      expect(harness.menu.hasAttribute('hidden')).toBe(true);
    });

    it('should keep the menu open when reopened while it is closing', async () => {
      const harness = await createFixture();
      const yearButton = harness.yearButton;
      yearButton.click();
      await task(300);
      yearButton.click();
      await task();
      yearButton.click();
      await task(300);

      const menu = harness.menu.shadowRoot as ShadowRoot;
      expect(harness.menu.hasAttribute('hidden')).toBe(false);
      expect(menu.querySelectorAll(CALENDAR_MENU_CONSTANTS.selectors.ITEM).length).toBeGreaterThan(0);
      expect(menu.querySelectorAll(CALENDAR_MENU_CONSTANTS.selectors.VIEW).length).toBe(1);
    });

    it('should call the dateSelectCallback when a date is selected', async () => {
      const harness = await createFixture();
      const dateSelectSpy = vi.fn();
      harness.calendarElement.dateSelectCallback = dateSelectSpy;

      harness.firstDate.click();

      expect(dateSelectSpy).toHaveBeenCalled();
    });

    it('should allow date selection if dateSelectCallback is set and returns true', async () => {
      const harness = await createFixture();
      harness.calendarElement.dateSelectCallback = () => true;

      harness.firstDate.click();
      await task();

      const firstDate = harness.firstDate;
      expect(firstDate.classList.contains(CALENDAR_CONSTANTS.classes.DATE_SELECTED)).toBe(true);
    });

    it('should cancel date selection if dateSelectCallback is set and returns false', async () => {
      const harness = await createFixture();
      harness.calendarElement.dateSelectCallback = () => false;

      harness.firstDate.click();
      await task();

      expect(harness.calendarElement.value).toBeNull();
    });

    it('should emit an event when a date is selected', async () => {
      const harness = await createFixture();
      const dateEventSpy = vi.fn();
      harness.calendarElement.addEventListener(CALENDAR_CONSTANTS.events.DATE_SELECT, dateEventSpy);

      harness.firstDate.click();

      expect(dateEventSpy).toHaveBeenCalled();
    });

    it('should allow date select events to be cancelled', async () => {
      const harness = await createFixture();
      harness.calendarElement.addEventListener(CALENDAR_CONSTANTS.events.DATE_SELECT, e => {
        e.preventDefault();
      });

      harness.firstDate.click();

      expect(harness.calendarElement.value).toBeNull();
    });

    it('should prevent focus via attribute', async () => {
      const harness = await createFixture();
      harness.calendarElement.setAttribute(CALENDAR_CONSTANTS.attributes.PREVENT_FOCUS, '');

      expect(harness.calendarElement.preventFocus).toBe(true);
    });

    it('should set active day when connecting if prevent focus is used', async () => {
      const screen = render(html`<div></div>`);
      const container = screen.container.firstElementChild as HTMLElement;
      const calendarElement = document.createElement(CALENDAR_CONSTANTS.elementName) as ICalendarComponent;
      calendarElement.preventFocus = true;

      container.appendChild(calendarElement);

      await task();
      const harness = new CalendarHarness(calendarElement);
      const activeDay = harness.activeDay;

      expect(activeDay).not.toBeNull();
    });

    it('should emit event with type date when a date is selected', async () => {
      const harness = await createFixture();
      let eventDetail: ICalendarDateSelectEventData | null = null;
      harness.calendarElement.addEventListener(CALENDAR_CONSTANTS.events.DATE_SELECT, (e: Event) => {
        eventDetail = (e as CustomEvent<ICalendarDateSelectEventData>).detail;
      });
      harness.firstDate.click();

      expect((eventDetail as ICalendarDateSelectEventData | null)?.type).toBe('date');
    });

    it('should emit event with type month when a month is selected', async () => {
      const harness = await createFixture();
      const dateSelectSpy = vi.fn((e: CustomEvent<ICalendarDateSelectEventData>) => {
        expect(e.detail.type).toBe('month');
      });
      harness.calendarElement.addEventListener(CALENDAR_CONSTANTS.events.DATE_SELECT, dateSelectSpy as EventListener);
      harness.monthButton.click();
      await task();
      const menu = harness.menu.shadowRoot as ShadowRoot;
      (menu.querySelector(CALENDAR_MENU_CONSTANTS.selectors.ITEM) as HTMLElement)?.click();
      await task();
    });

    it('should emit event with type year when a year is selected', async () => {
      const harness = await createFixture();
      const dateSelectSpy = vi.fn((e: CustomEvent<ICalendarDateSelectEventData>) => {
        expect(e.detail.type).toBe('year');
      });
      harness.calendarElement.addEventListener(CALENDAR_CONSTANTS.events.DATE_SELECT, dateSelectSpy as EventListener);
      harness.yearButton.click();
      await task();
      const menu = harness.menu.shadowRoot as ShadowRoot;
      (menu.querySelector(CALENDAR_MENU_CONSTANTS.selectors.ITEM) as HTMLElement)?.click();
      await task();
    });

    it('should emit event when active date changes via handling external key events and prevent focus is enabled', async () => {
      const harness = await createFixture();
      const activeChangeSpy = vi.fn();
      harness.calendarElement.addEventListener(CALENDAR_CONSTANTS.events.FOCUS_CHANGE, activeChangeSpy);
      harness.calendarElement.preventFocus = true;
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));

      expect(activeChangeSpy).toHaveBeenCalledTimes(5);
    });

    it('should emit event when active date changes via handling external key events and prevent focus is disabled', async () => {
      const harness = await createFixture();
      const activeChangeSpy = vi.fn();
      harness.calendarElement.addEventListener(CALENDAR_CONSTANTS.events.FOCUS_CHANGE, activeChangeSpy);
      harness.activeDay?.focus();
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));

      expect(activeChangeSpy).toHaveBeenCalledTimes(4);
    });

    it('should set active day to first day of month when pressing home and shift keys', async () => {
      const harness = await createFixture();
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'Home', shiftKey: true }));
      const activeDay = harness.activeDay;

      expect(activeDay).not.toBeNull();
      expect(activeDay!.textContent).toBe('1');
    });

    it('should set active day to last day of month when pressing end and shift keys', async () => {
      const harness = await createFixture();
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'End', shiftKey: true }));
      const activeDay = harness.activeDay;
      const lastDayOfMonth = getLastDayOfMonth();

      expect(activeDay).not.toBeNull();
      expect(activeDay!.textContent).toBe(lastDayOfMonth);
    });

    it('should go to previous month via arrow up key', async () => {
      const harness = await createFixture();
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'Home', shiftKey: true }));
      const previousMonth = harness.calendarElement.month;

      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowUp' }));

      expect(harness.calendarElement.month).not.toBe(previousMonth);

      if (previousMonth === 0) {
        expect(harness.calendarElement.month).toBeGreaterThan(previousMonth);
      } else {
        expect(harness.calendarElement.month).toBeLessThan(previousMonth);
      }
    });

    it('should go to previous month via arrow left key', async () => {
      const harness = await createFixture();
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'Home', shiftKey: true }));
      const previousMonth = harness.calendarElement.month;

      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
      expect(harness.calendarElement.month).toBe((previousMonth + 12 - 1) % 12);
    });

    it('should go to next month via arrow down key', async () => {
      const harness = await createFixture();
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'End', shiftKey: true }));
      const previousMonth = harness.calendarElement.month;
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowDown' }));

      expect(harness.calendarElement.month).toBe((previousMonth + 1) % 12);
    });

    it('should go to next month via arrow right key', async () => {
      const harness = await createFixture();
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'End', shiftKey: true }));
      const previousMonth = harness.calendarElement.month;

      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowRight' }));

      expect(harness.calendarElement.month).toBe((previousMonth + 1) % 12);
    });

    it('should skip over disabled dates to go to next month', async () => {
      const harness = await createFixture();
      const date = new Date('01/01/2020');
      harness.calendarElement.value = date;
      harness.calendarElement.goToDate(date);
      harness.calendarElement.disabledDates = [new Date('01/31/2020')];

      await task();
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'End', shiftKey: true }));
      await task();
      const previousMonth = harness.calendarElement.month;
      await task();
      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
      await task();

      expect(harness.calendarElement.month).toBe((previousMonth + 1) % 12);
    });

    it('should disallow navigating to previous month if disabled', async () => {
      const harness = await createFixture();
      harness.calendarElement.min = new Date();
      const previousMonth = harness.calendarElement.month;

      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));

      expect(harness.calendarElement.month).toBe(previousMonth);
    });

    it('should disallow navigating to next month if disabled', async () => {
      const harness = await createFixture();
      harness.calendarElement.max = new Date();
      const previousMonth = harness.calendarElement.month;

      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'ArrowRight' }));

      expect(harness.calendarElement.month).toBe(previousMonth);
    });

    it('should select currently active date if enter key is pressed', async () => {
      const harness = await createFixture();
      expect(harness.calendarElement.value).toBeNull();

      harness.calendarElement.handleKey(new KeyboardEvent('keydown', { key: 'Enter' }));
      const expectedDate = new Date();
      expect((harness.calendarElement.value as Date).toDateString()).toBe(expectedDate.toDateString());
    });

    it('should update month button text when a new month is selected', async () => {
      const harness = await createFixture();
      harness.monthButton.click();
      const menu = harness.menu.shadowRoot as ShadowRoot;
      (menu.querySelector(CALENDAR_MENU_CONSTANTS.selectors.ITEM) as HTMLElement)?.click();
      expect(harness.monthButton.innerText).toBe('January');
    });

    it('should navigate to the next month when next button is clicked and all future dates are disabled via disabledDateBuilder', async () => {
      const harness = await createFixture();
      const currentMonth = harness.calendarElement.month;
      const currentYear = harness.calendarElement.year;

      // Disable all dates after the end of the current month
      const endOfCurrentMonth = new Date(currentYear, currentMonth + 1, 0);
      endOfCurrentMonth.setHours(23, 59, 59, 999);
      harness.calendarElement.disabledDateBuilder = (date: Date) => date > endOfCurrentMonth;

      harness.nextButton.click();

      expect(harness.calendarElement.month).toBe((currentMonth + 1) % 12);
    });

    it('should navigate to the previous month when previous button is clicked and all past dates are disabled via disabledDateBuilder', async () => {
      const harness = await createFixture();
      const currentMonth = harness.calendarElement.month;
      const currentYear = harness.calendarElement.year;

      // Disable all dates before the start of the current month
      const startOfCurrentMonth = new Date(currentYear, currentMonth, 1);
      startOfCurrentMonth.setHours(0, 0, 0, 0);
      harness.calendarElement.disabledDateBuilder = (date: Date) => date < startOfCurrentMonth;

      harness.previousButton.click();

      expect(harness.calendarElement.month).toBe((currentMonth + 12 - 1) % 12);
    });
  });

  describe('year selection constraint', () => {
    it('should navigate to the max month when a year at the max boundary is selected and the current month exceeds the max month', async () => {
      const harness = await createFixture();
      harness.calendarElement.month = 11;
      harness.calendarElement.year = 2023;
      harness.calendarElement.max = new Date('3/31/2024');

      harness.yearButton.click();
      await task();

      const menu = harness.menu.shadowRoot as ShadowRoot;
      const yearOption = menu.querySelector(`[${CALENDAR_MENU_CONSTANTS.attributes.DATA_VALUE}="2024"]`) as HTMLElement;
      yearOption?.click();
      await task();

      expect(harness.calendarElement.year).toBe(2024);
      expect(harness.calendarElement.month).toBe(2);
    });

    it('should navigate to the min month when a year at the min boundary is selected and the current month is before the min month', async () => {
      const harness = await createFixture();
      harness.calendarElement.month = 0;
      harness.calendarElement.year = 2025;
      harness.calendarElement.min = new Date('3/1/2024');

      harness.yearButton.click();
      await task();

      const menu = harness.menu.shadowRoot as ShadowRoot;
      const yearOption = menu.querySelector(`[${CALENDAR_MENU_CONSTANTS.attributes.DATA_VALUE}="2024"]`) as HTMLElement;
      yearOption?.click();
      await task();

      expect(harness.calendarElement.year).toBe(2024);
      expect(harness.calendarElement.month).toBe(2);
    });
  });
});

class CalendarHarness {
  constructor(public calendarElement: ICalendarComponent) {}

  public get rootElement(): HTMLElement {
    return this.calendarElement.shadowRoot?.querySelector(CALENDAR_CONSTANTS.selectors.CALENDAR) as HTMLElement;
  }

  public get monthButton(): HTMLButtonElement {
    return this.rootElement.querySelector(CALENDAR_CONSTANTS.selectors.MONTH_BUTTON) as HTMLButtonElement;
  }

  public get yearButton(): HTMLButtonElement {
    return this.rootElement.querySelector(CALENDAR_CONSTANTS.selectors.YEAR_BUTTON) as HTMLButtonElement;
  }

  public get previousButton(): HTMLButtonElement {
    return this.rootElement.querySelector(CALENDAR_CONSTANTS.selectors.PREVIOUS_BUTTON) as HTMLButtonElement;
  }

  public get nextButton(): HTMLButtonElement {
    return this.rootElement.querySelector(CALENDAR_CONSTANTS.selectors.NEXT_BUTTON) as HTMLButtonElement;
  }

  public get dateGrid(): HTMLElement {
    return this.rootElement.querySelector(CALENDAR_CONSTANTS.selectors.DATE_GRID) as HTMLElement;
  }

  public get menu(): HTMLElement {
    return this.rootElement.querySelector(CALENDAR_MENU_CONSTANTS.elementName) as HTMLElement;
  }

  public get firstDate(): HTMLElement {
    const dates = this.dateGrid;
    return dates.firstElementChild!.children[6] as HTMLElement;
  }

  public get activeDay(): HTMLElement | null {
    return this.dateGrid.querySelector('[tabindex="0"]') ?? this.dateGrid.querySelector('.forge-calendar__date:has(forge-focus-indicator[active])');
  }

  public getDateElement(date: Date): HTMLElement | null {
    return this.dateGrid.querySelector(`#${getDateId(date)}`);
  }
}

async function createFixture(): Promise<CalendarHarness> {
  const screen = render(html`<forge-calendar></forge-calendar>`);
  const calendarElement = screen.container.querySelector('forge-calendar') as ICalendarComponent;
  return new CalendarHarness(calendarElement);
}

function getTodayAndTomorrow(): Date[] {
  const someDates = [new Date(), new Date()];
  someDates[1].setDate(someDates[0].getDate() + 1);
  return someDates;
}

function getLastDayOfMonth(): string {
  const currentDate = new Date();
  return new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate().toString();
}
