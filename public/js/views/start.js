import { h } from '../dom.js';
import { extractSheetId } from '../sheet/source.js';

const FORMAT = [
  ['Organisation', 'Property, Value', 'Rows "Name" and "Initiative".'],
  ['Wait time', 'Step, Working, Waiting, Wait type', 'One row per step, in order. Working and waiting are in days. Wait type is empty, Cadence, Decision gate or Queue.'],
  ['Dependencies', 'Team, Depends on, Type, Frequency, Risk, Note', 'One row per dependency. Type is Technical, Approval or Knowledge. Leave "Depends on" empty for a team without dependencies. The note is optional and explains why the frequency and risk were chosen.'],
  ['Skills (optional)', 'Skill, Team, Current, Needed, People', 'One row per skill and team. Current and needed level from 0 (none) to 4: 1 awareness, 2 practised, 3 independent, 4 mentor. The level of a team is the level of its best person. People is optional: the number of people in the team who have the skill.'],
  ['Cadences (optional)', 'Touchpoint, Format, Interval, Tier, Participants, Purpose, Wait time step', 'One row per touchpoint of the alignment cadence. Format is Written update, Review meeting, Working session or Informal touchpoint. Interval is in days. Tier is empty or from 1 to 3. Wait time step is empty or the name of a step in the tab Wait time that waits for this touchpoint.'],
  ['Decisions (optional)', 'Decision, Domain, Waiting, Approvals, Note', 'One row per decision that one piece of work needs during its lifetime, in order. Domain is the Cynefin domain: Clear, Complicated, Complex, Chaotic or Confused. Waiting is in days and approvals is the number of approval gates. Complex or chaotic decisions with an approval gate are flagged. At most 20 rows.'],
  ['Stakeholders', 'Stakeholder, Decision power, Our need, Support, Contact', 'Decision power, our need and support from 1 to 5, contact from 0 to 3. Decision power is the power over the decision, our need is what the work needs from them, support is their attitude today.'],
];

export function renderStart() {
  const input = h('input', { type: 'text', id: 'sheet', name: 'sheet', placeholder: 'Google Sheet ID or link', autocomplete: 'off', required: true });
  const error = h('p', { class: 'form-error', role: 'alert' });
  const form = h('form', { class: 'start-form' },
    h('label', { for: 'sheet' }, 'Google Sheet'),
    h('div', { class: 'start-row' }, input, h('button', { type: 'submit' }, 'Show assessment')),
    error,
  );
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const id = extractSheetId(input.value);
    if (!id) {
      error.textContent = 'That is not a Google Sheet ID or link.';
      return;
    }
    location.search = `?sheet=${encodeURIComponent(id)}`;
  });

  return h('section', {},
    h('h2', {}, 'Open an assessment'),
    h('p', {}, 'Enter the ID or the link of the Google Sheet that holds the data of an organisation. The sheet must be shared so that anyone with the link can view it.'),
    form,
    h('p', {}, 'New here? ',
      h('a', { href: 'https://docs.google.com/spreadsheets/d/1y4ZO8rCMn4sVBAwh3V2fd3bOOmvhO40Srj0dB7hPP30/copy', target: '_blank', rel: 'noopener' }, 'Make a copy of the template sheet'),
      ', fill it in, share it so that anyone with the link can view it and enter its link above. You can also look at the ',
      h('a', { href: '?organisation=example' }, 'example organisation'), '.'),
    h('h3', { class: 'format-title' }, 'Format of the sheet'),
    h('p', { class: 'muted' }, 'The first row of every tab contains the column names. Capitalisation does not matter, and units in brackets are ignored.'),
    h('table', { class: 'table' },
      h('thead', {}, h('tr', {}, ...['Tab', 'Columns', 'Notes'].map((t) => h('th', {}, t)))),
      h('tbody', {}, ...FORMAT.map(([tab, columns, notes]) => h('tr', {}, h('td', {}, h('strong', {}, tab)), h('td', {}, columns), h('td', {}, notes)))),
    ),
  );
}
