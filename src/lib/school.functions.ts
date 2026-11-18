import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

type Role =
  | "principal"
  | "teacher"
  | "bursar"
  | "registrar"
  | "support";

const ROLES: Role[] = ["principal", "teacher", "bursar", "registrar", "support"];

function can(role: Role, action: string) {
  const map: Record<Role, string[]> = {
    principal: ["read", "attendance", "exceptions", "finance-read", "finance", "queue", "learners-read", "learners", "academics", "staff", "notices", "stores", "calendar", "privacy", "timetable"],
    teacher: ["read", "attendance", "learners-read", "academics"],
    bursar: ["read", "finance", "finance-read", "exceptions", "stores"],
    registrar: ["read", "learners", "learners-read", "exceptions", "calendar"],
    support: ["read", "queue", "incidents"],
  };
  return map[role].includes(action);
}

async function ensure(userId: string) {
  const sql = await getSql();
  const existing = await sql<{ id: string }>`select id from schools where user_id = ${userId}`;
  const sid = (key: string) => `${userId.slice(0, 12)}_${key}`;
  if (!existing.length) {
  const schoolId = sid("school");
  await sql`
    insert into schools (id, user_id, name, county, active_role)
    values (${schoolId}, ${userId}, ${"Greenfield Demo Academy"}, ${"Kiambu"}, ${"principal"})
  `;
  }
  const haveLearners = await sql<{ id: string }>`select id from learners where user_id = ${userId} limit 1`;
  if (!haveLearners.length) {
  const people = [
    ["STU-00421", "Amina Demo", "Grade 7", "East", "Fatuma Demo", "0712000001", "UPI-DEMO-421"],
    ["STU-00422", "Brian Demo", "Grade 7", "East", "Peter Demo", "0712000002", "UPI-DEMO-422"],
    ["STU-00488", "Wanjiku Demo", "Grade 4", "Blue", "Jane Demo", "0712000003", "UPI-DEMO-488"],
    ["STU-00510", "Otieno Demo", "Grade 9", "West", "Mary Demo", "0712000004", "UPI-DEMO-510"],
  ];
  for (const p of people) {
    const id = sid(p[0]);
    await sql`
      insert into learners (id, user_id, admission_no, legal_name, grade, stream, guardian_name, guardian_phone, upi, status)
      values (${id}, ${userId}, ${p[0]}, ${p[1]}, ${p[2]}, ${p[3]}, ${p[4]}, ${p[5]}, ${p[6]}, ${"ACTIVE"})
    `;
  }
  await sql`
    insert into invoices (id, user_id, learner_id, invoice_no, description, amount)
    values
      (${sid("inv_1")}, ${userId}, ${sid("STU-00421")}, ${"INV-DEMO-001"}, ${"Term 1 tuition"}, ${"25000.00"}),
      (${sid("inv_2")}, ${userId}, ${sid("STU-00422")}, ${"INV-DEMO-002"}, ${"Term 1 tuition"}, ${"25000.00"}),
      (${sid("inv_3")}, ${userId}, ${sid("STU-00488")}, ${"INV-DEMO-003"}, ${"Term 1 tuition"}, ${"18000.00"})
  `;
  await sql`
    insert into receipts (id, user_id, learner_id, receipt_no, provider_event_id, amount, allocation_status)
    values (${sid("rcp_1")}, ${userId}, ${sid("STU-00421")}, ${"RCP-DEMO-0042"}, ${"TXN-DEMO-98112"}, ${"12500.00"}, ${"PARTIAL"})
  `;
  await sql`
    insert into exceptions (id, user_id, category, title, detail, status, owner_role)
    values
      (${sid("ex_1")}, ${userId}, ${"ATTENDANCE"}, ${"Missing register — Grade 9 West"}, ${"No attendance submitted for today's session. This is a review case, not a learner accusation."}, ${"OPEN"}, ${"teacher"}),
      (${sid("ex_2")}, ${userId}, ${"FINANCE"}, ${"Unallocated receipt KES 4,200"}, ${"Simulated provider event with an unknown account reference. Funds stay unallocated until a bursar matches them."}, ${"OPEN"}, ${"bursar"})
  `;
  await sql`
    insert into incidents (id, user_id, title, severity, status)
    values (${sid("inc_1")}, ${userId}, ${"SMS gateway delayed — parent notices queued"}, ${"P3"}, ${"OPEN"})
  `;
  await sql`
    insert into queue_tickets (id, user_id, ticket_no, service_point, visitor_label, status)
    values
      (${sid("q_1")}, ${userId}, ${"Q-014"}, ${"Bursar"}, ${"Guardian — fee statement"}, ${"WAITING"}),
      (${sid("q_2")}, ${userId}, ${"Q-015"}, ${"Admissions"}, ${"New family enquiry"}, ${"SERVING"})
  `;
  await sql`
    insert into close_runs (id, user_id, business_date, state, note)
    values (${sid("cl_1")}, ${userId}, current_date, ${"IN_PROGRESS"}, ${"One unallocated item remains. Close cannot hide the difference."})
  `;
  }
  await backfill(userId);
}

async function backfill(userId: string) {
  const sql = await getSql();
  const id = (key: string) => `${userId.slice(0, 10)}_${key}`;
  const subjects = [
    ["math", "MAT", "Mathematics", "Junior school"],
    ["eng", "ENG", "English", "Junior school"],
    ["kis", "KIS", "Kiswahili", "Junior school"],
    ["sci", "ISC", "Integrated Science", "Junior school"],
    ["sst", "SST", "Social Studies", "Junior school"],
    ["agr", "AGR", "Agriculture", "Junior school"],
  ];
  for (const s of subjects) {
    await sql`
      insert into subjects (id, user_id, code, name, grade_band)
      values (${id(s[0])}, ${userId}, ${s[1]}, ${s[2]}, ${s[3]})
      on conflict (id) do nothing
    `;
  }
  const marks = [
    ["m1", "STU-00421", "math", "Numbers", "ME", "Works reliably with fractions."],
    ["m2", "STU-00421", "eng", "Reading", "EE", "Reads beyond the grade text."],
    ["m3", "STU-00422", "math", "Numbers", "AE", "Needs more practice with decimals."],
    ["m4", "STU-00422", "kis", "Kuandika", "ME", "Insha ni wazi."],
    ["m5", "STU-00510", "sci", "Living things", "ME", "Lab notes are complete."],
  ];
  const learnerRows = await sql<{ id: string; admission_no: string }>`
    select id, admission_no from learners where user_id = ${userId}
  `;
  const learnerId = Object.fromEntries(learnerRows.map((row) => [row.admission_no, row.id]));
  for (const m of marks) {
    const learner = learnerId[m[1]];
    if (!learner) continue;
    await sql`
      insert into assessments (id, user_id, learner_id, subject_id, term, strand, level, note)
      values (${id(m[0])}, ${userId}, ${learner}, ${id(m[2])}, ${"Term 1"}, ${m[3]}, ${m[4]}, ${m[5]})
      on conflict (id) do nothing
    `;
  }
  const people = [
    ["T-01", "Grace Demo", "Principal", "Leadership", "0711000001"],
    ["T-02", "David Demo", "Mathematics teacher", "Junior school", "0711000002"],
    ["T-03", "Achieng Demo", "Languages teacher", "Junior school", "0711000003"],
    ["T-04", "Hassan Demo", "Science teacher", "Junior school", "0711000004"],
    ["T-05", "Njeri Demo", "Class teacher, Grade 4", "Upper primary", "0711000005"],
    ["B-01", "Kamau Demo", "Bursar", "Finance", "0711000006"],
    ["R-01", "Atieno Demo", "Registrar", "Admissions", "0711000007"],
    ["S-01", "Mwangi Demo", "Storekeeper", "Stores", "0711000008"],
    ["I-01", "Chebet Demo", "ICT support", "Operations", "0711000009"],
  ];
  for (const p of people) {
    await sql`
      insert into staff (id, user_id, staff_no, full_name, role_title, department, phone, status)
      values (${id(p[0])}, ${userId}, ${p[0]}, ${p[1]}, ${p[2]}, ${p[3]}, ${p[4]}, ${"ACTIVE"})
      on conflict (id) do nothing
    `;
  }
  const slots = [
    ["Mon", "1", "Mathematics", "David Demo", "J-12"],
    ["Mon", "2", "English", "Achieng Demo", "J-12"],
    ["Mon", "3", "Kiswahili", "Achieng Demo", "J-12"],
    ["Mon", "4", "Integrated Science", "Hassan Demo", "Lab"],
    ["Tue", "1", "Social Studies", "Njeri Demo", "J-12"],
    ["Tue", "2", "Mathematics", "David Demo", "J-12"],
    ["Tue", "3", "Agriculture", "Hassan Demo", "Farm"],
    ["Tue", "4", "English", "Achieng Demo", "J-12"],
    ["Wed", "1", "Mathematics", "David Demo", "J-12"],
    ["Wed", "2", "Integrated Science", "Hassan Demo", "Lab"],
    ["Wed", "3", "Kiswahili", "Achieng Demo", "J-12"],
    ["Wed", "4", "Games", "David Demo", "Field"],
    ["Thu", "1", "English", "Achieng Demo", "J-12"],
    ["Thu", "2", "Social Studies", "Njeri Demo", "J-12"],
    ["Thu", "3", "Mathematics", "David Demo", "J-12"],
    ["Thu", "4", "Creative Arts", "Achieng Demo", "Hall"],
    ["Fri", "1", "Kiswahili", "Achieng Demo", "J-12"],
    ["Fri", "2", "Agriculture", "Hassan Demo", "Farm"],
    ["Fri", "3", "Integrated Science", "Hassan Demo", "Lab"],
    ["Fri", "4", "Pastoral programme", "Grace Demo", "Hall"],
  ];
  for (const [i, slot] of slots.entries()) {
    await sql`
      insert into timetable_slots (id, user_id, day, period, grade, stream, subject, teacher, room)
      values (${id(`tt${i}`)}, ${userId}, ${slot[0]}, ${slot[1]}, ${"Grade 7"}, ${"East"}, ${slot[2]}, ${slot[3]}, ${slot[4]})
      on conflict (id) do nothing
    `;
  }
  const notices = [
    ["n1", "Grade 7 guardians", "Parents' afternoon", "Grade 7 East meets class teachers on Thursday at 2:30 pm in the hall. Bring the term fee statement.", "IN_APP", "PUBLISHED"],
    ["n2", "All guardians", "Fee reminder", "Term 1 balances are due before mid-term. This notice is queued only. It is not sent to a mobile network.", "SMS_SIMULATED", "QUEUED"],
  ];
  for (const n of notices) {
    await sql`
      insert into notices (id, user_id, audience, title, body, channel, status)
      values (${id(n[0])}, ${userId}, ${n[1]}, ${n[2]}, ${n[3]}, ${n[4]}, ${n[5]})
      on conflict (id) do nothing
    `;
  }
  const stock = [
    ["bk", "BK-MAT-7", "Grade 7 Mathematics textbook", "Textbooks", 42, 15, "850.00"],
    ["ex", "ST-EX-96", "96-page exercise book", "Stationery", 180, 40, "55.00"],
    ["un", "UN-SHIRT", "School shirt", "Uniform", 12, 10, "750.00"],
    ["ch", "ST-CHALK", "Chalk, box", "Teaching", 8, 6, "120.00"],
  ];
  for (const s of stock) {
    await sql`
      insert into stock_items (id, user_id, sku, name, category, qty, reorder_at, unit_price)
      values (${id(String(s[0]))}, ${userId}, ${String(s[1])}, ${String(s[2])}, ${String(s[3])}, ${Number(s[4])}, ${Number(s[5])}, ${String(s[6])})
      on conflict (id) do nothing
    `;
  }
  await sql`
    insert into stock_moves (id, user_id, item_id, qty, reason)
    values (${id("mv1")}, ${userId}, ${id("bk")}, ${-6}, ${"Issued to Grade 7 East"})
    on conflict (id) do nothing
  `;
  const events = [
    ["c1", "2026-01-06", "Term 1 opens", "TERM"],
    ["c2", "2026-02-13", "Mid-term break", "BREAK"],
    ["c3", "2026-03-06", "Parents' afternoon", "COMMUNITY"],
    ["c4", "2026-03-20", "CBC assessment window", "ACADEMIC"],
    ["c5", "2026-04-02", "Term 1 closes", "TERM"],
  ];
  for (const e of events) {
    await sql`
      insert into calendar_events (id, user_id, event_date, title, kind)
      values (${id(e[0])}, ${userId}, ${e[1]}, ${e[2]}, ${e[3]})
      on conflict (id) do nothing
    `;
  }
  const activities = [
    ["pa1", "Learner enrolment", "Name, admission number, class, guardian phone, UPI", "Legal duty to run the school", "Life of enrolment plus 7 years", "SchoolOS as processor"],
    ["pa2", "Daily attendance", "Presence status for a class session", "Legal duty and legitimate school operations", "Current year plus 3 years", "SchoolOS as processor"],
    ["pa3", "School fees", "Invoice, receipt, allocation status", "Contract with the guardian", "7 years, financial records", "SchoolOS as processor; payments simulated"],
    ["pa4", "CBC assessments", "Subject, strand, achievement level", "Educational task", "While the learner is enrolled, then archive", "SchoolOS as processor"],
    ["pa5", "Photographs and published results", "Not collected in this workspace", "Would need separate guardian consent", "Not applicable", "Not enabled"],
  ];
  for (const a of activities) {
    await sql`
      insert into processing_activities (id, user_id, activity, data_classes, lawful_basis, retention, processor)
      values (${id(a[0])}, ${userId}, ${a[1]}, ${a[2]}, ${a[3]}, ${a[4]}, ${a[5]})
      on conflict (id) do nothing
    `;
  }
  const fees = [
    ["f1", "Grade 4", "Tuition", "18000.00"],
    ["f2", "Grade 4", "Lunch", "4500.00"],
    ["f3", "Grade 7", "Tuition", "25000.00"],
    ["f4", "Grade 7", "Activity", "2500.00"],
    ["f5", "Grade 9", "Tuition", "28000.00"],
    ["f6", "Grade 9", "Laboratory", "3000.00"],
  ];
  for (const f of fees) {
    await sql`
      insert into fee_items (id, user_id, grade, name, amount, term)
      values (${id(f[0])}, ${userId}, ${f[1]}, ${f[2]}, ${f[3]}, ${"Term 1"})
      on conflict (id) do nothing
    `;
  }
}

export const loadWorkspace = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { requireUserId } = await import("@/lib/auth/verify.server");
    const userId = await requireUserId();
    await ensure(userId);
    return await loadFor(userId);
  } catch (err) {
    if (err instanceof Error && err.message === "Unauthorized") return null;
    throw err;
  }
});

async function loadFor(userId: string) {
  const sql = await getSql();
  const [school] = await sql<{
    name: string;
    county: string;
    active_role: Role;
  }>`select name, county, active_role from schools where user_id = ${userId}`;
  const learners = await sql<{
    id: string;
    admission_no: string;
    legal_name: string;
    grade: string;
    stream: string;
    guardian_name: string;
    status: string;
    upi: string;
  }>`select id, admission_no, legal_name, grade, stream, guardian_name, status, upi
     from learners where user_id = ${userId} order by grade, legal_name`;
  const invoices = await sql<{
    id: string;
    learner_id: string;
    invoice_no: string;
    description: string;
    amount: string;
  }>`select id, learner_id, invoice_no, description, amount::text as amount from invoices where user_id = ${userId}`;
  const receipts = await sql<{
    id: string;
    learner_id: string | null;
    receipt_no: string;
    amount: string;
    allocation_status: string;
    provider_event_id: string;
  }>`select id, learner_id, receipt_no, amount::text as amount, allocation_status, provider_event_id
     from receipts where user_id = ${userId} order by created_at desc`;
  const exceptions = await sql<{
    id: string;
    category: string;
    title: string;
    detail: string;
    status: string;
    owner_role: string;
  }>`select id, category, title, detail, status, owner_role from exceptions where user_id = ${userId} order by created_at desc`;
  const tickets = await sql<{
    id: string;
    ticket_no: string;
    service_point: string;
    visitor_label: string;
    status: string;
  }>`select id, ticket_no, service_point, visitor_label, status from queue_tickets where user_id = ${userId}`;
  const incidents = await sql<{
    id: string;
    title: string;
    severity: string;
    status: string;
  }>`select id, title, severity, status from incidents where user_id = ${userId}`;
  const [close] = await sql<{ state: string; note: string; business_date: string }>`
    select state, note, business_date::text as business_date from close_runs where user_id = ${userId} order by business_date desc limit 1
  `;
  const sessions = await sql<{ id: string; grade: string; stream: string; session_date: string; submitted: boolean }>`
    select id, grade, stream, session_date::text as session_date, submitted
    from class_sessions where user_id = ${userId} order by session_date desc
  `;
  const events = await sql<{ learner_id: string; status: string; session_id: string }>`
    select learner_id, status, session_id from attendance_events where user_id = ${userId}
  `;
  const subjects = await sql<{ id: string; code: string; name: string; grade_band: string }>`
    select id, code, name, grade_band from subjects where user_id = ${userId} order by name
  `;
  const assessments = await sql<{
    id: string; learner_id: string; subject_id: string; term: string; strand: string; level: string; note: string;
  }>`select id, learner_id, subject_id, term, strand, level, note from assessments where user_id = ${userId}`;
  const staff = await sql<{
    id: string; staff_no: string; full_name: string; role_title: string; department: string; phone: string; status: string;
  }>`select id, staff_no, full_name, role_title, department, phone, status from staff where user_id = ${userId} order by staff_no`;
  const slots = await sql<{
    id: string; day: string; period: string; grade: string; stream: string; subject: string; teacher: string; room: string;
  }>`select id, day, period, grade, stream, subject, teacher, room from timetable_slots where user_id = ${userId}`;
  const notices = await sql<{
    id: string; audience: string; title: string; body: string; channel: string; status: string;
  }>`select id, audience, title, body, channel, status from notices where user_id = ${userId} order by created_at desc`;
  const stock = await sql<{
    id: string; sku: string; name: string; category: string; qty: number; reorder_at: number; unit_price: string;
  }>`select id, sku, name, category, qty, reorder_at, unit_price::text as unit_price from stock_items where user_id = ${userId} order by name`;
  const moves = await sql<{ id: string; item_id: string; qty: number; reason: string }>`
    select id, item_id, qty, reason from stock_moves where user_id = ${userId} order by created_at desc limit 12
  `;
  const calendar = await sql<{ id: string; event_date: string; title: string; kind: string }>`
    select id, event_date::text as event_date, title, kind from calendar_events where user_id = ${userId} order by event_date
  `;
  const activities = await sql<{
    id: string; activity: string; data_classes: string; lawful_basis: string; retention: string; processor: string;
  }>`select id, activity, data_classes, lawful_basis, retention, processor from processing_activities where user_id = ${userId}`;
  const fees = await sql<{ id: string; grade: string; name: string; amount: string; term: string }>`
    select id, grade, name, amount::text as amount, term from fee_items where user_id = ${userId} order by grade, name
  `;
  return {
    school, learners, invoices, receipts, exceptions, tickets, incidents, close, sessions, events,
    subjects, assessments, staff, slots, notices, stock, moves, calendar, activities, fees,
  };
}

export const setRole = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { role: Role }) => data)
  .handler(async ({ context, data }) => {
    if (!ROLES.includes(data.role)) throw new Error("Unknown role");
    const sql = await getSql();
    await sql`update schools set active_role = ${data.role} where user_id = ${context.userId}`;
    return { ok: true };
  });

export const admitLearner = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { name: string; admissionNo: string; grade: string; stream: string; guardian: string }) => data)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const [school] = await sql<{ active_role: Role }>`select active_role from schools where user_id = ${context.userId}`;
    if (!school || !can(school.active_role, "learners")) throw new Error("Registrar role required to admit learners.");
    const admission = data.admissionNo.trim().toUpperCase();
    if (!admission || !data.name.trim()) throw new Error("Name and admission number are required.");
    const id = `lrn_${context.userId.slice(0, 12)}_${admission}`;
    try {
      await sql`
        insert into learners (id, user_id, admission_no, legal_name, grade, stream, guardian_name, guardian_phone, upi, status)
        values (${id}, ${context.userId}, ${admission}, ${data.name.trim()}, ${data.grade}, ${data.stream}, ${data.guardian || "Guardian pending"}, ${"0700000000"}, ${"UPI-PENDING"}, ${"ACTIVE"})
      `;
    } catch {
      throw new Error("Admission number already exists in this school.");
    }
    return { ok: true };
  });

export const recordAttendance = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { grade: string; stream: string; marks: { learnerId: string; status: string; clientEventId: string }[] }) => data)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const [school] = await sql<{ active_role: Role }>`select active_role from schools where user_id = ${context.userId}`;
    if (!school || !can(school.active_role, "attendance")) throw new Error("Teacher or principal role required.");
    const sessionId = `ses_${data.grade}_${data.stream}`.replace(/\s+/g, "");
    await sql`
      insert into class_sessions (id, user_id, grade, stream, session_date, submitted)
      values (${sessionId}, ${context.userId}, ${data.grade}, ${data.stream}, current_date, true)
      on conflict (user_id, grade, stream, session_date) do update set submitted = true
    `;
    for (const mark of data.marks) {
      const allowed = ["PRESENT", "ABSENT", "AUTHORISED_ABSENCE", "LATE", "NOT_RECORDED"];
      if (!allowed.includes(mark.status)) continue;
      await sql`
        insert into attendance_events (id, user_id, session_id, learner_id, status, client_event_id)
        values (${`att_${mark.clientEventId}`}, ${context.userId}, ${sessionId}, ${mark.learnerId}, ${mark.status}, ${mark.clientEventId})
        on conflict (user_id, client_event_id) do nothing
      `;
    }
    return { ok: true, sessionId };
  });

export const ingestPayment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { providerEventId: string; accountRef: string; amount: string }) => data)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const [school] = await sql<{ active_role: Role }>`select active_role from schools where user_id = ${context.userId}`;
    if (!school || !can(school.active_role, "finance")) throw new Error("Bursar role required.");
    const eventId = data.providerEventId.trim();
    if (!eventId) throw new Error("Provider event id required.");
    const dup = await sql<{ id: string }>`select id from receipts where user_id = ${context.userId} and provider_event_id = ${eventId}`;
    if (dup.length) return { ok: true, duplicate: true };
    const learners = await sql<{ id: string; admission_no: string }>`
      select id, admission_no from learners where user_id = ${context.userId} and admission_no = ${data.accountRef.trim().toUpperCase()}
    `;
    const learner = learners[0];
    const receiptNo = `RCP-${eventId.slice(-6)}`;
    await sql`
      insert into receipts (id, user_id, learner_id, receipt_no, provider_event_id, amount, allocation_status)
      values (${`rcp_${eventId}`}, ${context.userId}, ${learner?.id ?? null}, ${receiptNo}, ${eventId}, ${data.amount}, ${learner ? "ALLOCATED" : "UNALLOCATED"})
    `;
    if (!learner) {
      await sql`
        insert into exceptions (id, user_id, category, title, detail, status, owner_role)
        values (${`ex_${eventId}`}, ${context.userId}, ${"FINANCE"}, ${`Unallocated ${eventId}`}, ${"Valid payment with no matching admission number. Not force-allocated."}, ${"OPEN"}, ${"bursar"})
      `;
    }
    return { ok: true, duplicate: false, matched: Boolean(learner) };
  });

export const resolveException = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string }) => data)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const [school] = await sql<{ active_role: Role }>`select active_role from schools where user_id = ${context.userId}`;
    if (!school || !can(school.active_role, "exceptions")) throw new Error("This role cannot close exceptions.");
    await sql`update exceptions set status = ${"REVIEWED"} where id = ${data.id} and user_id = ${context.userId}`;
    return { ok: true };
  });

export const advanceTicket = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { id: string }) => data)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const [school] = await sql<{ active_role: Role }>`select active_role from schools where user_id = ${context.userId}`;
    if (!school || !can(school.active_role, "queue")) throw new Error("Queue desk is for support or principal.");
    const rows = await sql<{ status: string }>`select status from queue_tickets where id = ${data.id} and user_id = ${context.userId}`;
    const next = rows[0]?.status === "WAITING" ? "SERVING" : rows[0]?.status === "SERVING" ? "DONE" : "DONE";
    await sql`update queue_tickets set status = ${next} where id = ${data.id} and user_id = ${context.userId}`;
    return { ok: true };
  });

export const submitClose = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const [school] = await sql<{ active_role: Role }>`select active_role from schools where user_id = ${context.userId}`;
    if (!school || school.active_role !== "bursar") throw new Error("Only the bursar can submit the daily close.");
    await sql`
      update close_runs set state = ${"PENDING_REVIEW"}, note = ${"Submitted with open exceptions still visible. Checker must accept residual risk."}, updated_at = now()
      where user_id = ${context.userId}
    `;
    return { ok: true };
  });

const LEVELS = ["EE", "ME", "AE", "BE"];

async function actingRole(userId: string) {
  const sql = await getSql();
  const [school] = await sql<{ active_role: Role }>`select active_role from schools where user_id = ${userId}`;
  return school?.active_role;
}

export const saveAssessment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { learnerId: string; subjectId: string; strand: string; level: string; note: string }) => data)
  .handler(async ({ context, data }) => {
    const role = await actingRole(context.userId);
    if (!role || !can(role, "academics")) throw new Error("Teacher or principal role required.");
    if (!LEVELS.includes(data.level)) throw new Error("Use EE, ME, AE or BE.");
    const strand = data.strand.trim();
    if (!strand) throw new Error("Name the strand.");
    const rowId = `as_${context.userId.slice(0, 8)}_${data.learnerId}_${data.subjectId}_${strand}`.replace(/\s+/g, "");
    await getSql().then((sql) => sql`
      insert into assessments (id, user_id, learner_id, subject_id, term, strand, level, note)
      values (${rowId}, ${context.userId}, ${data.learnerId}, ${data.subjectId}, ${"Term 1"}, ${strand}, ${data.level}, ${data.note.trim()})
      on conflict (user_id, learner_id, subject_id, term, strand)
      do update set level = ${data.level}, note = ${data.note.trim()}
    `);
    return { ok: true };
  });

export const addStaffMember = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { staffNo: string; fullName: string; roleTitle: string; department: string; phone: string }) => data)
  .handler(async ({ context, data }) => {
    const role = await actingRole(context.userId);
    if (!role || !can(role, "staff")) throw new Error("Principal role required to add staff.");
    const staffNo = data.staffNo.trim().toUpperCase();
    if (!staffNo || !data.fullName.trim()) throw new Error("Staff number and name are required.");
    const sql = await getSql();
    try {
      await sql`
        insert into staff (id, user_id, staff_no, full_name, role_title, department, phone, status)
        values (${`stf_${context.userId.slice(0, 8)}_${staffNo}`}, ${context.userId}, ${staffNo}, ${data.fullName.trim()}, ${data.roleTitle.trim() || "Teacher"}, ${data.department.trim() || "General"}, ${data.phone.trim() || "0700000000"}, ${"ACTIVE"})
      `;
    } catch {
      throw new Error("That staff number is already on the roll.");
    }
    return { ok: true };
  });

export const addSlot = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { day: string; period: string; grade: string; stream: string; subject: string; teacher: string; room: string }) => data)
  .handler(async ({ context, data }) => {
    const role = await actingRole(context.userId);
    if (!role || !can(role, "timetable")) throw new Error("Principal role required to change the timetable.");
    if (!data.subject.trim() || !data.teacher.trim()) throw new Error("Subject and teacher are required.");
    const sql = await getSql();
    await sql`
      insert into timetable_slots (id, user_id, day, period, grade, stream, subject, teacher, room)
      values (${`tt_${Date.now()}`}, ${context.userId}, ${data.day}, ${data.period}, ${data.grade}, ${data.stream}, ${data.subject.trim()}, ${data.teacher.trim()}, ${data.room.trim() || "TBC"})
    `;
    return { ok: true };
  });

export const postNotice = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { audience: string; title: string; body: string; channel: string }) => data)
  .handler(async ({ context, data }) => {
    const role = await actingRole(context.userId);
    if (!role || !can(role, "notices")) throw new Error("Principal role required to post a notice.");
    if (!data.title.trim() || !data.body.trim()) throw new Error("Title and message are required.");
    const channel = data.channel === "SMS_SIMULATED" ? "SMS_SIMULATED" : "IN_APP";
    const status = channel === "SMS_SIMULATED" ? "QUEUED" : "PUBLISHED";
    const sql = await getSql();
    await sql`
      insert into notices (id, user_id, audience, title, body, channel, status)
      values (${`nt_${Date.now()}`}, ${context.userId}, ${data.audience.trim() || "All guardians"}, ${data.title.trim()}, ${data.body.trim()}, ${channel}, ${status})
    `;
    return { ok: true, status };
  });

export const moveStock = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { itemId: string; qty: number; reason: string }) => data)
  .handler(async ({ context, data }) => {
    const role = await actingRole(context.userId);
    if (!role || !can(role, "stores")) throw new Error("Bursar or principal role required for stores.");
    const qty = Math.trunc(Number(data.qty));
    if (!qty) throw new Error("Enter a quantity. Use a negative number to issue stock.");
    const sql = await getSql();
    const rows = await sql<{ qty: number }>`select qty from stock_items where id = ${data.itemId} and user_id = ${context.userId}`;
    if (!rows.length) throw new Error("Item not found.");
    const next = Number(rows[0].qty) + qty;
    if (next < 0) throw new Error("That issue is larger than the quantity on hand.");
    await sql`update stock_items set qty = ${next} where id = ${data.itemId} and user_id = ${context.userId}`;
    await sql`
      insert into stock_moves (id, user_id, item_id, qty, reason)
      values (${`mv_${Date.now()}`}, ${context.userId}, ${data.itemId}, ${qty}, ${data.reason.trim() || "Adjustment"})
    `;
    return { ok: true };
  });

export const addCalendarEvent = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { eventDate: string; title: string; kind: string }) => data)
  .handler(async ({ context, data }) => {
    const role = await actingRole(context.userId);
    if (!role || !can(role, "calendar")) throw new Error("Principal or registrar role required.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.eventDate) || !data.title.trim()) throw new Error("Use a date and a title.");
    const kinds = ["TERM", "BREAK", "ACADEMIC", "COMMUNITY", "OTHER"];
    const kind = kinds.includes(data.kind) ? data.kind : "OTHER";
    const sql = await getSql();
    await sql`
      insert into calendar_events (id, user_id, event_date, title, kind)
      values (${`cal_${Date.now()}`}, ${context.userId}, ${data.eventDate}, ${data.title.trim()}, ${kind})
    `;
    return { ok: true };
  });

export const addProcessingActivity = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((data: { activity: string; dataClasses: string; lawfulBasis: string; retention: string }) => data)
  .handler(async ({ context, data }) => {
    const role = await actingRole(context.userId);
    if (!role || !can(role, "privacy")) throw new Error("Principal role required to update the register.");
    if (!data.activity.trim() || !data.dataClasses.trim()) throw new Error("Name the activity and the data involved.");
    const sql = await getSql();
    await sql`
      insert into processing_activities (id, user_id, activity, data_classes, lawful_basis, retention, processor)
      values (${`pa_${Date.now()}`}, ${context.userId}, ${data.activity.trim()}, ${data.dataClasses.trim()}, ${data.lawfulBasis.trim() || "To be confirmed"}, ${data.retention.trim() || "Review annually"}, ${"SchoolOS as processor"})
    `;
    return { ok: true };
  });

