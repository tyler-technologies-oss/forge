import type { AiFieldChange } from '@tylertech/forge-ai/ai-field-changes';

export const fieldChanges: AiFieldChange[] = [
  { id: 'first-name', label: 'First name', section: 'Applicant', before: 'Jon', after: 'Jonathan' },
  { id: 'date-of-birth', label: 'Date of birth', section: 'Applicant', before: '03/14/1985', after: '03/14/1986' },
  { id: 'preferred-contact', label: 'Preferred contact', section: 'Applicant', before: 'Email', after: 'Phone' },
  { id: 'street', label: 'Street', section: 'Mailing address', before: '123 Main St', after: '456 Oak Ave, Apt 2B' },
  { id: 'city', label: 'City', section: 'Mailing address', before: 'Springfield', after: 'Shelbyville' },
  { id: 'zip', label: 'ZIP code', section: 'Mailing address', before: '62701', after: '62565' },
  { id: 'same-address', label: 'Same as residential address', section: 'Mailing address', before: true, after: false },
  { id: 'employer', label: 'Employer', section: 'Employment', before: null, after: 'Acme Corporation' },
  { id: 'income', label: 'Annual income', section: 'Employment', before: '$48,000.00', after: '$52,500.00' },
  {
    id: 'notes',
    label: 'Notes',
    section: 'Review',
    before: 'Waiting on proof of address.',
    after: 'Proof of address received.\nIncome verified against the latest pay stub.'
  }
];
