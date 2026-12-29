# Facilitation guide: collecting the data for an organisational assessment

This guide is for facilitators who run an organisational assessment with the ORG app, and for course participants who assess their own organisation. It lists every question that needs to be asked, in the order in which the questions should be asked, and it says exactly how each answer is entered into the Google Sheet. If the questions are asked as written and the answers are entered as described, the sheet is complete and the app shows all six analyses without error messages.

We also offer to support you with this assessment as a service. More information: https://maven.com/desimone-sablowski/o/6d3427

## How to use this guide

Read the preparation chapter before the first session. Then work through chapters 1 to 8 in order. The order matters, because later tabs refer to names that earlier tabs create: the Cadences tab uses the step names of the Wait time tab, the Skills tab uses the team names of the Dependencies tab, and the Decisions tab grows out of the decision gates found in the Wait time tab.

Each chapter has the same structure:

- **Purpose.** What the analysis shows and why the answers matter.
- **Questions.** Numbered questions, to be asked in this order. Follow-up questions are marked with a letter.
- **Enter in the sheet.** The tab, the columns and the permitted values.
- **Watch out for.** Typical mistakes and how to avoid them.

Questions in italics are optional probes. Use them when the first answer is vague.

## The example in this guide

The examples in the chapters, and the example sheet, follow one organisation. Example shop runs a web shop and wants to launch subscription plans: customers can subscribe to a product and pay every month or every year. The piece of work that we follow is one request for a new plan, for example a yearly plan, from the first idea to the release in production. Five teams are involved: Storefront, Auth & Permissions, Billing, Notifications and Data & Reporting.

Every chapter shows the rows of this example after the entering instructions. The complete example sheet can be opened [as a sheet](https://docs.google.com/spreadsheets/d/1QShFMolz5jfmaJ2Teu7zY2l0k2-etZLCS5HnhdR5fN8/edit) or [in the app](https://simonsablowski.github.io/org-assessment/?organisation=example). The questions also give examples from other kinds of organisations, such as an insurance company or a hospital. These do not have to fit the example initiative. Use the ones that are close to the work of your client.

## Preparation

### Before the first session

1. Make a copy of the template sheet: https://docs.google.com/spreadsheets/d/1y4ZO8rCMn4sVBAwh3V2fd3bOOmvhO40Srj0dB7hPP30/copy
2. Name the copy after the client, for example "ORG Acme". Keep one sheet per organisation or per participant.
3. Share the sheet with "Anyone with the link" and the role Viewer. The app can only read a sheet that anyone with the link can view. Because of this, do not enter personal data that should stay private. Use role names such as "Finance controller" instead of personal names.
4. Open the app with the link of the sheet to check that the example rows load: https://simonsablowski.github.io/org-assessment/
5. Agree with the client on one concrete **initiative** to assess, for example "Subscription plans", "Claims processing" or "Branch opening". All questions in this guide refer to one piece of work flowing through the organisation. An assessment of "the whole company" produces answers that are too vague to analyse.

### Who should be in the room

The answers are only as good as the people who give them. Invite the following people, and ask for one person per role to take part in the whole session:

- Someone who does the work and knows the steps in detail, for example a team lead or a senior engineer.
- Someone who plans or prioritises the work, for example a product owner or a project manager.
- Someone who knows the stakeholders and the decisions, for example the sponsor or a programme lead.
- For the dependency questions, one person from every team that is named. If this is not possible, mark the answers of the missing teams as "to be confirmed" in a separate notes document.

A group of three to eight people works best. Reserve one full day. The chapters take between four and five and a half hours in total, and the rest of the day is needed for breaks, for longer discussions and for corrections to the data. The guide can also be split into two half-day sessions: chapters 1 to 4 in the first session, chapters 5 to 8 in the second.

### Materials

- A shared screen showing the sheet, so that everyone sees what is written down.
- A board or whiteboard for drawing the steps of the work (chapter 2) and the teams (chapter 4).
- Recent examples of real work items, such as three tickets, projects or orders that were completed in the last months. Real examples are more reliable than memory of "how it normally works".

### Ground rules to read out

- We describe how the work really flows today, not how it should flow.
- We estimate. A rough number that everyone agrees on is better than an exact number that takes an hour to find.
- Nobody is being judged. The numbers describe the system, not the people.
- Nobody outside this room will see the names.
- When the group disagrees, write down the more pessimistic value and note the disagreement. The disagreement is often the most interesting finding.

### Rules for entering data

- Do not rename tabs or columns. The app finds the data by these names.
- Use the exact spelling of the permitted values (for example "Decision gate", "Review meeting", "Complicated").
- Use whole numbers or numbers with a decimal point, for example 0.5. Do not add units to the cells. The units are in the column headers.
- One row per fact. Do not merge cells and do not leave empty rows between data rows.
- The limits of the sheet are 20 steps, 40 dependency rows, 16 teams, 20 stakeholders, 150 skill rows (20 skills and 12 teams), 30 touchpoints and 20 decisions. Group things if there are more.

## Chapter 1: Organisation

**Tab:** Organisation. **Time:** 5 minutes.

### Purpose

The name is shown in the header of the app. The initiative is shown in the centre of the stakeholder analysis.

### Questions

1. What is the name of the organisation, or of the part of the organisation, that we assess? (Use the name that the people in the room use every day.)
2. Which initiative, product or type of work do we follow through the organisation? Describe it in two or three short words. (For example: "Subscription plans", "Enterprise onboarding", "Claims processing", "Planned surgery".)
   a. *Is this the work that matters most to the business at the moment?*
   b. *Would everyone in this room recognise it by this name?*

### Enter in the sheet

| Property | Value |
| --- | --- |
| Name | Answer to question 1 |
| Initiative | Answer to question 2 |

### Example

| Property | Value |
| --- | --- |
| Name | Example shop |
| Initiative | Subscription plans |

### Watch out for

A long initiative name does not fit in the stakeholder chart, where it is shown in two short lines. Keep it to two or three short words, for example "Subscription plans" and not "Launch the new subscription plans for all customers".

## Chapter 2: Wait time

**Tab:** Wait time. **Time:** 45 to 60 minutes.

### Purpose

The wait time analysis is based on value stream mapping. It shows how much of the total lead time a piece of work spends being worked on and how much it spends waiting, and why it waits. In most organisations the waiting time is several times longer than the working time.

### Part A: the steps

Ask these questions first and draw the answers as boxes in a row on the board, before any numbers are discussed.

1. Where does the work start? What is the first event that makes the organisation aware of the request? (For example: a customer writes a ticket, a manager asks for a feature, a regulator publishes a rule.)
2. What happens next, and who does it?
3. And after that? (Repeat until the work is finished.)
4. Where does the work end? What is the last thing that must happen before we can say "the customer or user has it"? (For example: released to production, delivered, invoiced.)
5. Does everyone agree that this is how a typical work item flows? Is there a common variation, such as urgent work or work that is sent back?
   a. *Is there a step that happens only for some items? If yes, include it if it happens in more than a quarter of the cases.*
   b. *Is there a step in which the work item goes back to an earlier step? Draw it as a separate step with its own times, because rework takes time too.*
6. Give every step a short name of one to three words, starting with a verb or a noun that everyone uses. (For example: Triage, Prioritise, Refine, Build, Code review, Testing, Finance sign-off, Release. In an insurance company the steps could be Register claim, Check coverage, Assess damage, Approve payment and Pay out.)

Optional steps and rework steps are entered like all other steps, with the times that an item needs when it passes through them. The app counts every step once for every work item, so the lead time describes an item that takes all of these steps. This is a deliberate simplification: the result is a cautious estimate and is slightly longer than the average item.

Aim for 6 to 12 steps. With fewer than 5 steps, the picture is too coarse to show where the waiting is. With more than 20 steps, the picture is too detailed and exceeds the limit of the sheet; combine neighbouring steps that are done by the same people.

### Part B: working time

Ask this question for every step, in the order of the flow.

7. For a typical work item, how many days of actual work does this step take? Count only the time in which somebody is actively working on it, not the time between starting and finishing.
   a. *If a person worked on it without interruption, how long would it take?*
   b. *Think of the last three items that went through this step. What was the typical value?*

Express the answer in days. Half days are allowed (0.5). One day means one person-day of focused work. If the step is done by several people at the same time, count the elapsed working days, not the sum of all people.

### Part C: waiting time

Ask these questions for every step, again in order.

8. After the previous step is finished, how many days does the work item typically wait before somebody starts this step?
   a. *Look at the last three items. When did the previous step finish and when did this step start?*
   b. *Include weekends and holidays. We measure calendar days of waiting, because the customer waits for those days too.*
9. For the first step: how long does a request typically sit before somebody starts working on it?
10. Why does the work wait here? Choose the best fit (see Part D).

### Part D: the wait type

Ask for every step that has a waiting time greater than zero.

11. What is the work item waiting for?
    - If it waits **for the next meeting, sprint, release, review slot or other scheduled event**, the type is **Cadence**.
    - If it waits **for a person or a group to make a decision or to approve**, the type is **Decision gate**.
    - If it waits **because the people who could do the next step are busy with other work**, the type is **Queue**.
    - If none of these fits, leave the type empty and note the reason in a separate document.
12. If the group is unsure between two types, ask: "If we removed the meeting, would the item move at once?" If yes, it is Cadence. "If we had the decision maker in the room, would the item move at once?" If yes, it is Decision gate. "If we had more people available, would the item move at once?" If yes, it is Queue.

### Enter in the sheet

Tab **Wait time**, one row per step, in the order of the flow.

| Column | What to enter |
| --- | --- |
| Step | The short name from question 6 |
| Working (days) | The answer to question 7, as a number (0.5, 1, 2, ...) |
| Waiting (days) | The answer to question 8 (or 9 for the first step), as a number. Use 0 if there is no wait |
| Wait type | Cadence, Decision gate or Queue. Leave empty for no wait or an unclear type |

### Example

The work item is one request for a new subscription plan.

| Step | Working (days) | Waiting (days) | Wait type |
| --- | --- | --- | --- |
| Triage | 0.5 | 4 | Cadence |
| Prioritise | 0.5 | 8 | Decision gate |
| Refine | 0.5 | 3 | Cadence |
| Build | 2 | 5 | Cadence |
| Code review | 0.5 | 3 | Queue |
| Testing | 1 | 4 | Cadence |
| Finance sign-off | 0.5 | 6 | Decision gate |
| Release | 0.5 | 5 | Cadence |

### Watch out for

- People often name the elapsed time ("it takes two weeks") when they mean the working time. Ask again: "How many of these days is somebody actually working on it?"
- The waiting time before a step belongs to that step. Do not enter it in the previous row.
- Optional steps and rework steps make the lead time longer than that of an average item, because the app does not weigh a step by how often it happens. Include such a step only if it happens in more than a quarter of the cases, and say so when you present the result.
- Do not average very different cases. If urgent work takes two days and normal work takes twenty, assess the normal work and mention the urgent path in your notes.
- Check the result in the app. The flow efficiency (working time divided by lead time) is typically below 20 percent. A value above 50 percent usually means that waiting time has been underestimated.

## Chapter 3: Decisions

**Tab:** Decisions (optional, but recommended). **Time:** 30 to 40 minutes.

### Purpose

The decision analysis shows every decision that one piece of work needs during its lifetime, how long it waits for it, how many approval gates it passes, and which Cynefin domain the decision belongs to. Decisions in the complex or chaotic domain that must pass an approval gate are flagged, because analysis and sign-off do not work there. Complex decisions need safe-to-fail experiments, and chaotic decisions need decisive action first.

### Questions

1. Look at the steps in chapter 2 that you marked as Decision gate. What is the decision at each of these gates? Phrase each one as an action: "Approve the revenue recognition rules", "Choose the technical design for recurring billing", "Approve the loan application".
2. Are there other decisions that the work needs, which do not appear as a waiting step? (For example: which customer segment to serve, which technology to use, whether to start at all.)
   a. *Which decisions come at the beginning, before the work is accepted?*
   b. *Which decisions come in the middle, when the first results are known?*
   c. *Which decisions come at the end, before the release?*
3. Put the decisions in the order in which they occur during the lifetime of one work item.
4. For each decision: how many days does the work typically wait for it? (If the decision is a decision gate in the Wait time tab, use the same number.)
5. For each decision: how many approval gates does it pass? An approval gate is a person or a group that must say yes before the work can continue, besides the person who makes the decision. Count 0 if the team decides on its own.
6. For each decision: which Cynefin domain does it belong to? Ask the following questions in this order and stop at the first "yes".
   - **Clear.** Is the right answer obvious, and does an established rule or checklist exist for it? (Examples: approve a code change that follows the review checklist, approve an expense below a fixed limit.)
   - **Complicated.** Can experts analyse the options and find the best answer, even if this takes effort? (Examples: choose between two technical designs, decide how to calculate a tax rate.)
   - **Complex.** Can nobody know the right answer beforehand, and will it only become clear after trying something and watching what happens? (Examples: decide how valuable a new feature is, decide which price customers will accept.)
   - **Chaotic.** Is there an acute crisis in which no cause and effect can be seen and action is needed at once? (Examples: a production outage with unknown cause, a data breach that is still in progress.)
   - **Confused.** Does the group disagree about which of the four applies? Then enter Confused and discuss it in the review.
7. Is there anything that someone must know about this decision? (A one-sentence note, for example why it takes so long or who decides.)

### Enter in the sheet

Tab **Decisions**, one row per decision, in order, at most 20 rows.

| Column | What to enter |
| --- | --- |
| Decision | The action phrase from question 1 or 2 |
| Domain | Clear, Complicated, Complex, Chaotic or Confused |
| Waiting (days) | The answer to question 4 |
| Approvals | The answer to question 5, a whole number |
| Note | The answer to question 7 (optional) |

### Example

The waiting times of the two decision gates, Prioritise and Finance sign-off, are the same as in the Wait time tab.

| Decision | Domain | Waiting (days) | Approvals | Note |
| --- | --- | --- | --- | --- |
| Accept the plan request into the backlog | Complicated | 4 | 0 | Product and engineering analyse the request. |
| Prioritise against other work | Complex | 8 | 1 | The value of a new plan is only known after launch. |
| Agree which plans and prices to offer | Complex | 3 | 0 | Plans, prices and billing periods change with every conversation. |
| Choose the technical design for recurring billing | Complicated | 5 | 0 | Engineers analyse how renewals and invoices fit the existing system. |
| Approve the revenue recognition rules | Clear | 6 | 1 | Finance follows fixed accounting rules. |
| Approve the code change | Clear | 3 | 1 | Established review checklist. |
| Release to production | Clear | 5 | 1 | Standard release procedure. |

"Prioritise against other work" is flagged in the app: it is a complex decision that passes an approval gate.

### Watch out for

- Groups tend to call everything "complicated" because it sounds professional. Ask for the evidence: "Could two experts agree on the answer by analysis alone?" If not, it is complex.
- Do not list every small choice. List the decisions that make the work wait or that need approval.

## Chapter 4: Dependencies

**Tab:** Dependencies. **Time:** 45 to 60 minutes.

### Purpose

The dependency analysis estimates the coordination cost between teams. Every dependency gets a cost that equals its frequency multiplied by its risk. The sum is the total coordination cost of the organisation for this initiative.

### Part A: the teams

1. Which teams or groups are involved in delivering this initiative? Name every team that does part of the work, approves it or provides something that the work needs. (For example: a web team, a billing team, a security team, a data platform team, customer support, a regional sales office or an external supplier.)
   a. *Which team writes the code, and which teams provide platforms, tools or data?*
   b. *Which teams provide approvals, such as security, legal, finance or architecture?*
   c. *Are there teams in other locations or in other companies?*
2. Does every team have a name that everyone in the room recognises? Use the official name, and write it the same way every time. The app treats "Data and Reporting" and "Data & Reporting" as different teams.
3. Are two of the named teams really one team in practice (same people, same backlog)? If yes, use one name. Are there groups in the list that are not teams, for example a single person? Remove them or merge them into a role.

Keep the number of teams at 16 or fewer. If more teams exist, group the small ones by capability.

### Part B: the dependencies

Go through the teams one by one. Ask every question for each team.

4. What does this team need from other teams to complete its part of the work? Name the team it waits for, one at a time.
   a. *Where did this team wait for another team in the last three work items?*
   b. *Whom did this team have to ask, or from whom did it need a result, a decision or a permission?*
5. For every dependency you hear: what kind of dependency is it?
   - **Technical.** The team needs a service, a component, an interface, an environment or a deliverable from the other team. (For example: the checkout needs the payment interface of the billing team.)
   - **Approval.** The team needs a decision or permission from the other team before it can go on. (For example: a change needs the approval of the security team.)
   - **Knowledge.** The team needs information, an explanation, or advice that only the other team has. (For example: the reporting team needs to know how the checkout records orders.)
   If one pair of teams has several kinds of dependency, create one row for each kind.
6. How often does the team depend on the other team for this work? Use the scale in Part C.
7. How risky is the dependency? How likely is it to cause delay, rework or conflict? Use the scale in Part C.
8. Does this team have no dependencies at all for this initiative? If yes, it still needs a row. Enter the team name and leave "Depends on" empty.

### Part C: the scales

Both scales run from 1 to 3. Read the anchors out loud before the first estimate so that everybody uses the same meaning.

| Value | Frequency | Risk |
| --- | --- | --- |
| 1 | Rarely: a few times in a quarter or less | Low: the other team usually delivers on time and as expected |
| 2 | Regularly: about once per sprint or once per month | Medium: the other team sometimes delivers late or something needs to be redone |
| 3 | Constantly: weekly or more often | High: the other team often delays the work, or the work is blocked until it delivers |

9. For the first dependency: what is the frequency on this scale? What is the risk on this scale?
10. For the next ones: is this more or less frequent or risky than the first one? (Comparing is easier than judging in isolation.)
11. Do both teams agree on the values? If the two sides disagree, enter the higher value and note the difference.
12. What is the reason for this frequency and this risk? Write it as one sentence that somebody who was not in the room can understand, in the same way as the notes of the decisions. (For example: "The checkout calls the billing interface to create and renew subscriptions.")
    a. *What happened the last time? Which delay or rework do the values come from?*

### Enter in the sheet

Tab **Dependencies**, one row per dependency, at most 40 rows.

| Column | What to enter |
| --- | --- |
| Team | The team that depends (the team that waits) |
| Depends on | The team it depends on. Leave empty for a team without dependencies |
| Type | Technical, Approval or Knowledge |
| Frequency | 1, 2 or 3 |
| Risk | 1, 2 or 3 |
| Note | The answer to question 12 (optional) |

### Example

| Team | Depends on | Type | Frequency | Risk | Note |
| --- | --- | --- | --- | --- | --- |
| Storefront | Auth & Permissions | Approval | 2 | 3 | Every new account flow needs a sign-off from the security owners of Auth & Permissions. |
| Storefront | Auth & Permissions | Technical | 2 | 3 | Subscribers must sign in, so the checkout uses the login and token service. |
| Storefront | Billing | Technical | 2 | 2 | The checkout calls the billing interface to create and renew subscriptions. |
| Data & Reporting | Storefront | Knowledge | 3 | 3 | Reports need the exact meaning of plan and order events, which only Storefront knows. |
| Notifications | Data & Reporting | Technical | 2 | 2 | Renewal reminders go to the customer lists that Data & Reporting prepares. |
| Data & Reporting | Notifications | Knowledge | 2 | 3 | Reporting needs to know which messages were sent and when, to explain cancellations. |
| Notifications | Billing | Approval | 1 | 3 | Billing must approve every invoice and payment email before it is sent. |

Storefront depends on Auth & Permissions in two ways, so it has two rows. Data & Reporting and Notifications depend on each other, which the diagram shows as two arrows.

### Watch out for

- Direction matters. The team in the first column is the one that waits. "Storefront depends on Billing" is a different statement from "Billing depends on Storefront".
- Mutual dependencies (A depends on B and B depends on A) are findings, not mistakes. Enter both rows. The diagram shows them as two arrows between the same teams.
- If every dependency has the same values, the team probably did not discriminate. Ask for at least one example of a 1 and a 3.
- Team names must be spelled identically in every row and in the Skills tab.

## Chapter 5: Skills

**Tab:** Skills (optional, recommended). **Time:** 30 to 45 minutes.

### Purpose

The skills analysis compares the skill level that every team has today with the level that it needs. It shows the largest gaps and the skills that only a few people have (single points of failure).

### The scale

Read the scale out loud and show it on the screen.

| Level | Label | Meaning |
| --- | --- | --- |
| 0 | None | Nobody in the team has this skill. |
| 1 | Awareness | At least one person understands the basics but has not applied them in this team's work. |
| 2 | Practised | At least one person has applied it in real work, with support from others. |
| 3 | Independent | At least one person can do it alone and to the standard the work needs. |
| 4 | Mentor | At least one person can also teach it to others and review their work. |

The level of a team is the level of its best person. How many people have the skill is entered separately in the People column.

### Questions

1. Which skills does this initiative need? Name between 3 and 20 skills in total. Use the skill names that people use in job descriptions and planning, for example "Cloud operations", "Security engineering", "Accessibility" or "Payments integration". In other organisations the skills could be "Contract negotiation", "Clinical coding" or "Data protection".
   a. *What caused the delays or the rework in the past?*
   b. *Which skills are mentioned in the dependencies of chapter 4 as knowledge dependencies?*
2. For each skill, which of the teams from chapter 4 need it? (A skill does not have to be assigned to every team.)
3. For each skill and team: what is the level that the best person in the team needs to have, so that the team can deliver this initiative without waiting for others?
4. For each skill and team: what is the level that the team has today? Use the level of the best person in the team.
   a. *If you needed this today, could that person do it without help from outside?*
   b. *If the team cannot agree between two levels, enter the lower one.*
5. For each skill and team: how many people in the team have this skill at level 2 or higher? (If this is not known, leave the answer empty.)
   a. *A value of 1 means that the team depends on one person. Note it. The app marks such cases as a single point of failure.*

### Enter in the sheet

Tab **Skills**, one row per skill and team, at most 150 rows (20 skills, 12 teams).

| Column | What to enter |
| --- | --- |
| Skill | The skill name, spelled the same way in every row |
| Team | The team name, spelled exactly as in the Dependencies tab |
| Current | 0 to 4 |
| Needed | 0 to 4 |
| People | A whole number, or empty |

### Example

The example sheet has 17 rows. These are six of them.

| Skill | Team | Current | Needed | People |
| --- | --- | --- | --- | --- |
| Cloud operations | Storefront | 1 | 2 | 2 |
| Security engineering | Auth & Permissions | 3 | 4 | 2 |
| Security engineering | Storefront | 1 | 3 | 2 |
| Accessibility | Notifications | 0 | 2 | 0 |
| Payments integration | Billing | 3 | 3 | 1 |
| Incident response | Billing | 1 | 3 | 2 |

### Watch out for

- Needed should not be lower than Current. If a team has a higher level than it needs, enter the same number in both columns, because the gap is zero.
- Do not enter a needed level of 4 everywhere. Level 4 means that someone in the team can teach the skill to others, which is rarely required.
- The skills analysis uses the team names to build a matrix. A misspelled team name creates a new team in the matrix.

## Chapter 6: Stakeholders

**Tab:** Stakeholders. **Time:** 30 to 40 minutes.

### Purpose

The stakeholder analysis assigns every stakeholder to tier 1, 2 or 3. The tier follows from the score, which is decision power plus our need plus resistance. Tier 1 stakeholders need the most attention.

### Part A: the list

1. Who has a say in whether this initiative succeeds? Name every person or group.
   a. *Who pays for it, who sponsors it, and who can stop it?*
   b. *Who uses the result, and who has to change how they work because of it?*
   c. *Who gives approvals, such as legal, security, finance, the works council or a regulator?*
   d. *Who is affected, but is not asked at the moment?*
2. Give every stakeholder a role name instead of a personal name where possible ("Sponsor", "Finance controller", "Marketing lead", "Works council", "Data protection officer", "Key partner"). The sheet is shared by link, and role names keep it free of personal data.
3. Are two of the stakeholders so similar that they can be combined into one? Keep the list at 20 entries or fewer, and ideally between 6 and 12.

### Part B: the four scores

Decision power, our need and support are three different things. Show the table below before the first question, and ask the test question when the group is unsure which score to give.

| Aspect | What it measures | Test |
| --- | --- | --- |
| Decision power | Their power over the decision. It does not matter whether we need anything from them. | Could they stop or change the initiative if they wanted to? |
| Our need | What we need from them to do the work: input, time, access or a task only they can do. | Does our work wait if they are unavailable? |
| Support | Their attitude today, based on what they said or did. | Would they speak for or against the initiative? |

The three scores can differ a lot. In the example, the Finance controller has high decision power and low need, because they can stop the plans but the team can work for weeks without them. The Support lead has low decision power and high need, because they cannot decide anything but the launch cannot happen without the support scripts they write. The Sponsor is high on both, because they decide and also provide the budget and the access to leadership.

Ask the questions below for every stakeholder. Read the scales out loud for the first stakeholder and keep them on the screen.

4. **Decision power (1 to 5).** How much power does this stakeholder have over the decision about this initiative?
   - 1: None. They have no say in the decision.
   - 2: Small. They are consulted, but their view rarely changes the outcome.
   - 3: Medium. They shape the decision with their advice, but others take it.
   - 4: High. They can change the plans or the scope.
   - 5: Decisive. They can approve or stop the initiative.
5. **Our need (1 to 5).** How much do we need this stakeholder to do the work?
   - 1: Not at all. We could continue without them.
   - 2: A little. We need them for small things.
   - 3: Moderately. We need their input or support regularly.
   - 4: Strongly. Important parts of the work wait for them.
   - 5: Completely. Nothing works without them.
6. **Support (1 to 5).** How much does this stakeholder support the initiative today?
   - 1: Opposed. They actively work against it.
   - 2: Sceptical. They have serious concerns.
   - 3: Neutral or undecided.
   - 4: Supportive.
   - 5: Committed. They actively promote it.
   a. *What did they say or do in the last month that makes you think so?*
7. **Contact (0 to 3).** How much are we in contact with this stakeholder today?
   - 0: Not at all.
   - 1: Occasionally, when something comes up.
   - 2: Regularly, on a fixed rhythm.
   - 3: Intensively, with direct involvement in the work.

Support is entered as it is, and the app turns it into resistance (6 minus support). Low support therefore produces a high score. Make sure the group understands this: 5 means "strong support".

### Enter in the sheet

Tab **Stakeholders**, one row per stakeholder, at most 20 rows.

| Column | What to enter |
| --- | --- |
| Stakeholder | The role name or the name of the group |
| Power | 1 to 5 (decision power) |
| Our need | 1 to 5 |
| Support | 1 to 5 |
| Contact | 0 to 3 |

### How the tier is calculated

The score is decision power plus our need plus resistance. Tier 1 starts at a score of 11, tier 2 at a score of 8, and tier 3 is below that. Do not show the score thresholds before the scores are given, because people then give numbers that produce the tier they expect.

### Example

| Stakeholder | Power | Our need | Support | Contact |
| --- | --- | --- | --- | --- |
| Sponsor | 5 | 5 | 4 | 3 |
| Platform lead | 4 | 4 | 3 | 2 |
| Finance controller | 4 | 3 | 2 | 1 |
| Legal counsel | 3 | 2 | 2 | 1 |
| Support lead | 2 | 3 | 5 | 2 |
| Marketing lead | 3 | 3 | 4 | 2 |

### Watch out for

- Support is the most sensitive value. Ask for evidence, not opinions.
- If a stakeholder gets the same value for decision power and need, ask one extra question: Is that because they decide, or because we need something from them?
- A stakeholder with high decision power and little contact is the most important finding of this chapter. Note it.
- People often give everybody a 5. Ask for the one stakeholder who has the most decision power, give that stakeholder a 5, and rate the others relative to that one.

## Chapter 7: Cadences

**Tab:** Cadences (optional, recommended). **Time:** 30 to 45 minutes.

### Purpose

The cadence analysis lists every recurring touchpoint between the team and its stakeholders, shows the rhythm, shows which stakeholder tier is contacted how often, and compares the rhythm with the waiting times in the Wait time tab. A step that waits longer than the cycle of its touchpoint is flagged.

### Questions

1. Which regular touchpoints exist today in which people involved in the initiative meet or inform each other? Include every format: steering meetings, reviews, planning sessions, status reports, newsletters, dashboards, standing calls and informal coffee chats.
   a. *Which touchpoints are in your calendar every week or every month?*
   b. *Which touchpoints are with the sponsor, finance, legal, security, the works council or other tier 1 and tier 2 stakeholders from chapter 6?*
   c. *Which touchpoints do the teams from chapter 4 have among themselves?*
2. Give each touchpoint a short name that people recognise ("Sponsor steering review", "Weekly status note", "Release train", "Legal coffee chat", "Daily code review slot").
3. What format is it?
   - **Written update.** Informs people without needing everybody at the same time.
   - **Review meeting.** A meeting in which people look at work in progress or decide something.
   - **Working session.** A session in which people shape the work together.
   - **Informal touchpoint.** A short conversation next to other meetings that gives early signals.
4. How often does it take place? Give the number of days between two occurrences: 1 for daily, 7 for weekly, 14 for every two weeks, 28 or 30 for monthly. For irregular events, use the average.
5. Which stakeholder tier does it serve? Use the tier from chapter 6 (1, 2 or 3). If the touchpoint serves the delivery teams and no stakeholder in particular, leave the tier empty.
6. Who takes part? Name the roles, not individual people.
7. What is the purpose? Describe it in one sentence (what is decided, shared or discussed?).
8. Is there a step from chapter 2 that waits for this touchpoint? (For example, the step "Prioritise" waits for the sponsor steering review.) Enter the exact name of the step.
   a. *Look at all steps with wait type Cadence in chapter 2. Which touchpoint is each of them waiting for? A step that is marked as Cadence but has no touchpoint is a finding: the wait has no fixed rhythm.*
9. *Are there stakeholders from chapter 6 who are not in any touchpoint? Is there a tier 1 stakeholder that only receives written updates?*

### Enter in the sheet

Tab **Cadences**, one row per touchpoint, at most 30 rows.

| Column | What to enter |
| --- | --- |
| Touchpoint | The name from question 2 |
| Format | Written update, Review meeting, Working session or Informal touchpoint |
| Interval (days) | The number from question 4 |
| Tier | 1, 2 or 3, or empty |
| Participants | The roles from question 6 |
| Purpose | One sentence from question 7 |
| Wait time step | The exact step name from the Wait time tab, or empty |

### Example

The columns Participants and Purpose are left out here.

| Touchpoint | Format | Interval (days) | Tier | Wait time step |
| --- | --- | --- | --- | --- |
| Sponsor steering review | Review meeting | 28 | 1 | Prioritise |
| Finance working session | Working session | 14 | 1 | Finance sign-off |
| Weekly status note | Written update | 7 | 2 | |
| Sprint review | Review meeting | 14 | 2 | Refine |
| Release train | Review meeting | 14 | 2 | Release |
| Legal coffee chat | Informal touchpoint | 14 | 2 | |
| Monthly summary | Written update | 30 | 3 | |
| Backlog triage | Review meeting | 7 | | Triage |
| Daily code review slot | Working session | 1 | | Code review |

The step "Code review" waits 3 days for a touchpoint that takes place every day, so the app flags it.

### Watch out for

- The step name must match the Wait time tab character by character, otherwise the link between the cycle and the wait is not made.
- Do not enter touchpoints that are only planned. Only the existing rhythm gives a reliable comparison.
- Several touchpoints can wait for the same step. Use one row for each touchpoint.

## Chapter 8: Review and checks

**Time:** 30 minutes.

### Purpose

The facilitator opens the app with the link of the sheet and goes through the six analyses with the group. This is the first moment in which the group sees the picture, and it is the moment in which wrong entries become visible.

### Checks before the discussion

Open the app with `?sheet=<ID or link>` and click through every page. Any problem with the data is shown as a message that names the tab and the row.

1. Do all six analyses appear? If one is missing, the optional tab is empty or the headers are changed.
2. Is there an error message? Read it, open the tab and row that it names, and correct the entry.
3. Do all team names in the Dependencies and Skills pages look right? A team that appears twice with slightly different spelling is a typing mistake.
4. Does the Cadences page show the steps from the Wait time tab? If not, the step names differ.
5. Is the sheet still shared with "Anyone with the link"? The app cannot read a restricted sheet.

### Questions for the discussion

Ask these questions page by page and write the answers in a separate notes document.

**Wait time.**
1. Does the lead time match the group's experience of the real lead time?
2. Which step has the longest wait? Why does it wait there?
3. Which type of wait is the largest, Cadence, Decision gate or Queue? What would change if this type were halved?

**Decisions.**
4. Which decisions are flagged as not fitting? What would an experiment (complex) or a decisive action (chaotic) look like instead of an approval?
5. How much of the waiting time is waiting for decisions?

**Dependencies.**
6. Which team has the highest total cost? Is it a surprise?
7. Which pairs of teams depend on each other? Why?
8. Could two teams with a large mutual cost be merged, or could the dependency be removed by changing the interface?

**Skills.**
9. Where are the largest gaps? Are they in the teams with a high coordination cost?
10. Which single points of failure worry the group the most?

**Stakeholders.**
11. Is any tier 1 stakeholder low on support? What do we do about it?
12. Is any tier 1 stakeholder missing from the communication rhythm?

**Cadences.**
13. Which waits are longer than the cycle of the touchpoint that they wait for?
14. Which tier is contacted least often compared with its importance?

**Overall.**
15. If you could change only one thing in the next quarter, what would it be?
16. Who will take the first step, and by when?

### After the session

1. Check the sheet one more time and correct any entries that the group changed.
2. Save the charts with "Save chart as PNG" on every page. The images have a white background and can be placed in slides without further work.
3. Send the client the link of the sheet and the notes document, after you have checked that the sheet contains no personal data.
4. Agree on a date to repeat the assessment, usually after three to six months. The sheet can be copied and the values updated, so that the two pictures can be compared.

## Appendix: question checklist per tab

| Tab | Number of questions | Questions to ask in this order |
| --- | --- | --- |
| Organisation | 2 | Name, initiative |
| Wait time | 12 | Start and end, steps, names, working time, waiting time, wait type |
| Decisions | 7 | Decisions, order, waiting, approvals, domain, note |
| Dependencies | 12 | Teams, names, dependencies, type, frequency, risk, agreement, note |
| Skills | 5 | Skills, teams, needed level, current level, people |
| Stakeholders | 7 | List, role names, decision power, need, support, contact |
| Cadences | 9 | Touchpoints, names, format, interval, tier, participants, purpose, step |

## Appendix: quick reference of permitted values

| Tab and column | Permitted values |
| --- | --- |
| Wait time, Wait type | Cadence, Decision gate, Queue, or empty |
| Dependencies, Type | Technical, Approval, Knowledge |
| Dependencies, Frequency and Risk | 1, 2, 3 |
| Skills, Current and Needed | 0, 1, 2, 3, 4 |
| Decisions, Domain | Clear, Complicated, Complex, Chaotic, Confused |
| Stakeholders, Power, Our need, Support | 1, 2, 3, 4, 5 |
| Stakeholders, Contact | 0, 1, 2, 3 |
| Cadences, Format | Written update, Review meeting, Working session, Informal touchpoint |
| Cadences, Tier | 1, 2, 3, or empty |
