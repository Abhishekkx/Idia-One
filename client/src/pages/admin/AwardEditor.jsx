import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/index.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Drawer } from '../../components/ui/Drawer.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ErrorNotice } from '../../components/ui/Feedback.jsx';
import { SelectField, TextAreaField, TextField } from '../../components/ui/Field.jsx';
import { AGE_GROUPS, TRACKS, ageLabel } from '../../lib/constants.js';
import { fieldErrorsFromApi } from '../../lib/validation.js';

const blank = { title: '', track: TRACKS[0], description: '', eligibility: [''], ageGroups: [], isActive: true };

const validate = (form) => {
  const errors = {};
  if (form.title.trim().length < 3) errors.title = 'Use at least 3 characters';
  if (form.description.trim().length < 20) errors.description = 'Use at least 20 characters';
  const rules = form.eligibility.map((r) => r.trim()).filter(Boolean);
  if (!rules.length) errors.eligibility = 'Add at least one eligibility criterion';
  else if (rules.some((r) => r.length < 3)) errors.eligibility = 'Each criterion needs at least 3 characters';
  if (!form.ageGroups.length) errors.ageGroups = 'Select at least one age group';
  return errors;
};

export function AwardEditor({ award, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(
    award
      ? { ...blank, ...award, eligibility: award.eligibility.length ? award.eligibility : [''] }
      : blank,
  );
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [busy, setBusy] = useState(false);

  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.value }));

  const setRule = (index, value) =>
    setForm((f) => ({ ...f, eligibility: f.eligibility.map((r, i) => (i === index ? value : r)) }));

  const toggleAge = (group) =>
    setForm((f) => ({
      ...f,
      ageGroups: f.ageGroups.includes(group)
        ? f.ageGroups.filter((g) => g !== group)
        : AGE_GROUPS.filter((g) => g === group || f.ageGroups.includes(g)),
    }));

  const save = async (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    const body = {
      title: form.title.trim(),
      track: form.track,
      description: form.description.trim(),
      eligibility: form.eligibility.map((r) => r.trim()).filter(Boolean),
      ageGroups: form.ageGroups,
      isActive: form.isActive,
    };

    setBusy(true);
    setSubmitError(null);
    try {
      if (award) await adminApi.updateAward(award._id, body);
      else await adminApi.createAward(body);
      toast.success(award ? 'Award category updated' : 'Award category created');
      onSaved();
    } catch (error) {
      setErrors(fieldErrorsFromApi(error.details));
      setSubmitError(error);
      setBusy(false);
    }
  };

  return (
    <Drawer
      open
      title={award ? 'Edit award category' : 'New award category'}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="award-form" loading={busy}>
            {award ? 'Save changes' : 'Create category'}
          </Button>
        </>
      }
    >
      <form id="award-form" className="form" onSubmit={save} noValidate>
        <ErrorNotice error={submitError} />
        <TextField label="Title" value={form.title} onChange={set('title')} error={errors.title} />
        <SelectField label="Track" value={form.track} onChange={set('track')}>
          {TRACKS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </SelectField>
        <TextAreaField label="Description" rows={4} maxLength={600} value={form.description} onChange={set('description')} error={errors.description} />

        <fieldset className="form__section form__section--flat">
          <legend className="field__label">Eligibility criteria</legend>
          {form.eligibility.map((rule, index) => (
            <div key={index} className="rule-input">
              <input
                className="input"
                value={rule}
                onChange={(e) => setRule(index, e.target.value)}
                aria-label={`Criterion ${index + 1}`}
                placeholder="Nominee must..."
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setForm((f) => ({ ...f, eligibility: f.eligibility.filter((_, i) => i !== index) }))}
                disabled={form.eligibility.length === 1}
                aria-label={`Remove criterion ${index + 1}`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          {errors.eligibility && <p className="field__error">{errors.eligibility}</p>}
          {form.eligibility.length < 10 && (
            <button type="button" className="link-button" onClick={() => setForm((f) => ({ ...f, eligibility: [...f.eligibility, ''] }))}>
              <Plus size={16} /> Add criterion
            </button>
          )}
        </fieldset>

        <fieldset className="form__section form__section--flat">
          <legend className="field__label">Eligible age groups</legend>
          <div className="check-grid">
            {AGE_GROUPS.map((group) => (
              <label key={group} className="check">
                <input type="checkbox" checked={form.ageGroups.includes(group)} onChange={() => toggleAge(group)} />
                <span>{ageLabel(group)}</span>
              </label>
            ))}
          </div>
          {errors.ageGroups && <p className="field__error">{errors.ageGroups}</p>}
        </fieldset>

        <label className="switch">
          <input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />
          <span className="switch__track" aria-hidden="true" />
          <span>Accepting nominations</span>
        </label>
      </form>
    </Drawer>
  );
}
