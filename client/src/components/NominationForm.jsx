import { useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { SelectField, TextAreaField, TextField } from './ui/Field.jsx';
import { Button } from './ui/Button.jsx';
import { ErrorNotice } from './ui/Feedback.jsx';
import { MINOR_AGE_GROUP, ageLabel } from '../lib/constants.js';
import {
  BIO_MAX,
  buildNominationPayload,
  fieldErrorsFromApi,
  validateNomination,
} from '../lib/validation.js';

const emptyNominee = { name: '', email: '', mobile: '', ageGroup: '', socialUrl: '', bio: '' };
const emptyGuardian = { name: '', relation: '', mobile: '', email: '' };

export function NominationForm({ awards, user, takenAwardIds = [], initialAwardId = '', onSubmit }) {
  const [awardId, setAwardId] = useState(initialAwardId);
  const [nominationType, setNominationType] = useState('other');
  const [nominee, setNominee] = useState(emptyNominee);
  const [guardian, setGuardian] = useState(emptyGuardian);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [busy, setBusy] = useState(false);

  const award = useMemo(() => awards.find((a) => a._id === awardId), [awards, awardId]);
  const ageOptions = award?.ageGroups ?? [];
  const isMinor = nominee.ageGroup === MINOR_AGE_GROUP;

  const setN = (key) => (event) => setNominee((n) => ({ ...n, [key]: event.target.value }));
  const setG = (key) => (event) => setGuardian((g) => ({ ...g, [key]: event.target.value }));

  const chooseAward = (event) => {
    const next = awards.find((a) => a._id === event.target.value);
    setAwardId(event.target.value);
    if (next && nominee.ageGroup && !next.ageGroups.includes(nominee.ageGroup)) {
      setNominee((n) => ({ ...n, ageGroup: '' }));
    }
  };

  const chooseType = (type) => {
    setNominationType(type);
    if (type === 'self' && user) {
      setNominee((n) => ({
        ...n,
        name: n.name || user.name,
        email: n.email || user.email,
        mobile: n.mobile || user.phone || '',
      }));
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const form = { awardId, nominationType, nominee, guardian };
    const found = validateNomination(form);
    setErrors(found);
    setSubmitError(null);
    if (Object.keys(found).length) {
      document.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    setBusy(true);
    try {
      await onSubmit(buildNominationPayload(form));
    } catch (error) {
      setErrors(fieldErrorsFromApi(error.details));
      setSubmitError(error);
      setBusy(false);
    }
  };

  const who = nominationType === 'self' ? 'your' : 'the nominee’s';

  return (
    <form className="form nomination-form" onSubmit={submit} noValidate>
      <ErrorNotice error={submitError} />

      <fieldset className="form__section">
        <legend className="form__legend">Category</legend>
        <div className="segmented" role="radiogroup" aria-label="Who are you nominating">
          {[
            ['other', 'Someone else'],
            ['self', 'Myself'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={nominationType === value}
              className={`segmented__option ${nominationType === value ? 'is-active' : ''}`}
              onClick={() => chooseType(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="form__row">
          <SelectField label="Award category" value={awardId} onChange={chooseAward} error={errors.awardId}>
            <option value="">Choose a category</option>
            {awards.map((a) => (
              <option key={a._id} value={a._id} disabled={takenAwardIds.includes(a._id)}>
                {a.title}
                {takenAwardIds.includes(a._id) ? ' (already nominated)' : ''}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Age group"
            value={nominee.ageGroup}
            onChange={setN('ageGroup')}
            error={errors['nominee.ageGroup']}
            disabled={!award}
            hint={award ? undefined : 'Choose a category first'}
          >
            <option value="">Choose an age group</option>
            {ageOptions.map((group) => (
              <option key={group} value={group}>
                {ageLabel(group)}
              </option>
            ))}
          </SelectField>
        </div>
        {award && (
          <ul className="rule-list" aria-label="Eligibility criteria">
            {award.eligibility.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        )}
      </fieldset>

      <fieldset className="form__section">
        <legend className="form__legend">Nominee</legend>
        <TextField label="Full name" value={nominee.name} onChange={setN('name')} error={errors['nominee.name']} autoComplete="off" />
        <div className="form__row">
          <TextField label="Email" type="email" value={nominee.email} onChange={setN('email')} error={errors['nominee.email']} />
          <TextField label="Mobile number" type="tel" value={nominee.mobile} onChange={setN('mobile')} error={errors['nominee.mobile']} />
        </div>
        <TextField
          label="Social media profile"
          type="url"
          placeholder="https://www.linkedin.com/in/..."
          hint={`A public link that shows ${who} work, such as LinkedIn, Instagram or a portfolio`}
          value={nominee.socialUrl}
          onChange={setN('socialUrl')}
          error={errors['nominee.socialUrl']}
        />
        <TextAreaField
          label="Introduction"
          rows={6}
          maxLength={BIO_MAX}
          hint={`${nominee.bio.trim().length} of ${BIO_MAX} characters. Say what they did, for whom, and what changed.`}
          value={nominee.bio}
          onChange={setN('bio')}
          error={errors['nominee.bio']}
        />
      </fieldset>

      {isMinor && (
        <fieldset className="form__section form__section--guardian" data-testid="guardian-section">
          <legend className="form__legend">
            <ShieldCheck size={18} aria-hidden="true" /> Parent or guardian
          </legend>
          <p className="form__note">Nominees aged 8 to 17 need a parent or legal guardian we can contact.</p>
          <div className="form__row">
            <TextField label="Guardian name" value={guardian.name} onChange={setG('name')} error={errors['guardian.name']} />
            <TextField
              label="Relationship"
              placeholder="Mother, father, legal guardian"
              value={guardian.relation}
              onChange={setG('relation')}
              error={errors['guardian.relation']}
            />
          </div>
          <div className="form__row">
            <TextField label="Guardian mobile" type="tel" value={guardian.mobile} onChange={setG('mobile')} error={errors['guardian.mobile']} />
            <TextField
              label="Guardian email"
              type="email"
              optional
              value={guardian.email}
              onChange={setG('email')}
              error={errors['guardian.email']}
            />
          </div>
        </fieldset>
      )}

      <div className="form__actions">
        <Button type="submit" size="lg" loading={busy}>
          Submit nomination
        </Button>
      </div>
    </form>
  );
}
