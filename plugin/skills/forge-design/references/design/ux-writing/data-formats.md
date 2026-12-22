# Data Formats

How to format addresses, phone numbers, email addresses, lists, redacted data, and URLs in Tyler application copy.

## Contact info

### Addresses

- When a state name is used alone, without a city, spell it out.
- Use "ZIP code" instead of the more informal "Zip Code."
- Use two-letter Postal Service abbreviations in tables, lists, mailing addresses, and displayed quote attributions.

Format a full address like this:

```text
Mike Johnson
6230 Sackett Ave
Portland, ME 04102
```

If the town and city are implied, format a street address like this:

```text
Mike Johnson
6230 Sackett Ave
```

In a form, split an address into Address line 1, Address line 2, City, State, and ZIP code fields.

### Phone numbers

Format US phone numbers as (207) 123-4567.

**Do**

- (207) 123-4567

**Don't**

- 207.123.4567

### Email addresses

Format standard email addresses as [firstname.lastname@tylertech.com](mailto:firstname.lastname@tylertech.com).

## Bulleted and numbered lists

End a list item that's a full sentence with a period. Leave the period off a list item that's a fragment.

**Do**

- List one
- The first step is to start the process.

**Don't**

- List one.
- The first step is to start the process

## Redaction

Midline ellipses (• • •) are bullet characters that partially hide sensitive data. They show that a number, such as a credit card or Social Security number, isn't entirely visible.

### Three midline ellipses

Redact most numbers, like Social Security numbers, with three midline ellipses: SSN • • • 5678. This format works across typefaces and platforms:

1. Place two regular spaces before the first midline ellipsis.
2. Add a thin space between each midline ellipsis and after the last one.

Or use the Unicode characters instead: `U+0020 U+0020 U+2022 U+2006 U+2022 U+2006 U+2022 U+2006`.

### Four midline ellipses

Credit and debit card data must be redacted with four midline ellipses: Visa • • • • 1234.

In Unicode: `U+0020 U+0020 U+2022 U+2006 U+2022 U+2006 U+2022 U+2006 U+2022 U+2006`.

## URLs

- If a URL can be found without its prefix, drop the prefix.
- Don't write about how to interact with a link, so don't use "click on" or "click." Link a natural phrase in the sentence, or an entire short phrase, instead. For example, in "Show all open jobs at Tyler Tech," link "open jobs."

**Do**

- Show additional jobs at Tyler Tech, with "additional jobs" as the link.
- Show jobs, with the whole phrase as the link.

**Don't**

- Click https\://www\.tylertech.com/careers/job-openings to view all open jobs at Tyler Tech.
