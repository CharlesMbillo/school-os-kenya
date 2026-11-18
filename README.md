# SchoolOS Kenya

A working school operations demo for one Kenyan basic-education school. It is built for a founder explaining the product, and for a principal, teacher, bursar, registrar, or ICT lead trying the daily work.

The school in the preview is **Greenfield Demo Academy** in Kiambu. Every learner, guardian, receipt, and ticket is synthetic. Names end in Demo. Nothing here is a real pupil, a live M-Pesa till, or a filing with the Office of the Data Protection Commissioner.

Currency is Kenyan shillings.

## Signing in

Create an account with your email and a password (8 characters or more). Next time, choose **I already have an account**.

## What you can do

Open the school, then use **Acting as** to change role. The same person can look through each desk. The buttons follow the role.

| Area | What it is for |
|---|---|
| Centre | Today’s picture: learners on roll, open exceptions, fees invoiced and collected, service health, and the daily close. |
| Learners | Directory with admission number, class, guardian, and UPI placeholder. The registrar admits a learner. A duplicate admission number is refused. |
| Attendance | Today’s register for Grade 7 East. Statuses stay separate: present, absent, authorised absence, late, or not recorded. Sending the same register again does not create a second mark. |
| Finance | Term invoices, receipts, and a simulated payment. The same provider event is stored once. An unknown admission number stays unallocated and raises an exception. The bursar submits the daily close; the difference is not hidden. |
| Academics | CBC strand levels for Term 1 (exceeding, meeting, approaching, below). A teacher or the principal records them. They do not change fees or rank learners. |
| Timetable | The week for Grade 7 East. The principal can add a lesson. |
| Stores | Textbooks, stationery and uniform, with reorder hints. The bursar or principal receives or issues stock. An issue cannot go below zero. |
| Staff | The staff roll. Not payroll, and no national ID numbers. |
| Notices | In-app notices. An “SMS” notice is queued only. It is not sent to a mobile network. |
| Calendar | Term dates. The principal or registrar can add one. |
| Privacy | A record of what this demo processes. Not an ODPC filing and not legal advice. |
| Desk | Front-office queue. A ticket shows why the visitor came. It does not put results or fee balances on a public board. |

## Who may do what

| Role | May |
|---|---|
| Principal | Review exceptions, take the register, post notices, change the timetable, add staff, and update the privacy register. Cannot post a payment or admit a learner. |
| Teacher | Take the register and record CBC achievement. |
| Bursar | Post a simulated payment, submit the daily close, and move stock. |
| Registrar | Admit a learner, review exceptions, and add a calendar date. |
| ICT support | Move the queue and see the service incident. |

A principal cannot approve their own bursar close. The close waits as pending review, and any open exception stays on the centre.

## Rules this demo keeps

- An exception is a case for a person to review. It is not an accusation against a learner.
- Missing attendance is “not recorded”, not fraud.
- Money that does not match a learner is not forced onto an account.
- Repeating a payment event or an attendance mark does not double it.
- The payment box is a simulated provider. There is no Safaricom connection.
- No biometric attendance, no public league table, and no automatic decision on fees, marks, or discipline.

## Data protection

Kenyan schools process children’s data under the Constitution (Article 31) and the Data Protection Act, 2019. The Office of the Data Protection Commissioner has guidance for the education sector and for children’s data. Education is a purpose that still requires ODPC registration, even for a small school.

This demo is not that registration, not a privacy policy, and not legal advice. It does not collect photographs, health notes, or location. A real deployment needs a school as data controller, a written processor contract, a record of processing, a data-protection impact assessment, guardian consent where the Act requires it, and a decision on where data is hosted before anything leaves Kenya.

## Not in this preview

Payroll, boarding, live M-Pesa, NEMIS write-back, and KNEC submission are out of scope.

## Status

This is a product slice for conversation and demonstration. It is not certified, not audited, and not ready for real learner records.
