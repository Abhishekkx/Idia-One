import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NominationForm } from './NominationForm.jsx';

const awards = [
  {
    _id: 'young',
    title: 'Young Innovator of the Year',
    eligibility: ['Enrolled in school'],
    ageGroups: ['8-17'],
  },
  {
    _id: 'impact',
    title: 'Social Impact Leader',
    eligibility: ['Active for 12 months'],
    ageGroups: ['18-25', '26-40'],
  },
];

const user = { name: 'Riya Menon', email: 'riya@example.com', phone: '9876500011' };

const renderForm = (props = {}) => {
  const onSubmit = vi.fn().mockResolvedValue();
  render(<NominationForm awards={awards} user={user} onSubmit={onSubmit} {...props} />);
  return { onSubmit, ui: userEvent.setup() };
};

describe('NominationForm', () => {
  it('limits age groups to the selected award', async () => {
    const { ui } = renderForm();
    await ui.selectOptions(screen.getByLabelText('Award category'), 'impact');

    const ageSelect = screen.getByLabelText('Age group');
    const options = [...ageSelect.options].map((o) => o.value).filter(Boolean);
    expect(options).toEqual(['18-25', '26-40']);
  });

  it('shows guardian fields only for the 8-17 age group', async () => {
    const { ui } = renderForm({ initialAwardId: 'young' });
    expect(screen.queryByTestId('guardian-section')).not.toBeInTheDocument();

    await ui.selectOptions(screen.getByLabelText('Age group'), '8-17');
    expect(screen.getByTestId('guardian-section')).toBeInTheDocument();
    expect(screen.getByLabelText('Guardian name')).toBeInTheDocument();
  });

  it('prefills nominee details when nominating yourself', async () => {
    const { ui } = renderForm();
    await ui.click(screen.getByRole('radio', { name: 'Myself' }));

    expect(screen.getByLabelText('Full name')).toHaveValue('Riya Menon');
    expect(screen.getByLabelText('Email')).toHaveValue('riya@example.com');
  });

  it('disables categories the user has already nominated in', () => {
    renderForm({ takenAwardIds: ['impact'] });
    expect(screen.getByRole('option', { name: /Social Impact Leader/ })).toBeDisabled();
  });

  it('blocks submission and shows errors when required fields are empty', async () => {
    const { ui, onSubmit } = renderForm();
    await ui.click(screen.getByRole('button', { name: 'Submit nomination' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Choose an award category')).toBeInTheDocument();
  });

  it('submits a clean payload when the form is valid', async () => {
    const { ui, onSubmit } = renderForm({ initialAwardId: 'impact' });
    await ui.selectOptions(screen.getByLabelText('Age group'), '26-40');
    await ui.type(screen.getByLabelText('Full name'), 'Farhan Siddiqui');
    await ui.type(screen.getByLabelText('Email'), 'farhan@example.com');
    await ui.type(screen.getByLabelText('Mobile number'), '98765 12345');
    await ui.type(screen.getByLabelText('Social media profile'), 'https://linkedin.com/in/farhan');
    await ui.type(
      screen.getByLabelText('Introduction'),
      'Farhan set up a free tuition centre that now supports 120 children every evening.',
    );
    await ui.click(screen.getByRole('button', { name: 'Submit nomination' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        awardId: 'impact',
        nominationType: 'other',
        nominee: expect.objectContaining({ mobile: '9876512345', ageGroup: '26-40' }),
      }),
    );
  });
});
