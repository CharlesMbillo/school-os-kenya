import { i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { i as getSql, t as authMiddleware } from "./middleware-DGMijebu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/school.functions-DKU4ynv-.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var ROLES = [
	"principal",
	"teacher",
	"bursar",
	"registrar",
	"support"
];
function can(role, action) {
	return {
		principal: [
			"read",
			"attendance",
			"exceptions",
			"finance-read",
			"finance",
			"queue",
			"learners-read",
			"learners",
			"academics",
			"staff",
			"notices",
			"stores",
			"calendar",
			"privacy",
			"timetable"
		],
		teacher: [
			"read",
			"attendance",
			"learners-read",
			"academics"
		],
		bursar: [
			"read",
			"finance",
			"finance-read",
			"exceptions",
			"stores"
		],
		registrar: [
			"read",
			"learners",
			"learners-read",
			"exceptions",
			"calendar"
		],
		support: [
			"read",
			"queue",
			"incidents"
		]
	}[role].includes(action);
}
async function ensure(userId) {
	const sql = await getSql();
	const existing = await sql`select id from schools where user_id = ${userId}`;
	const sid = (key) => `${userId.slice(0, 12)}_${key}`;
	if (!existing.length) await sql`
    insert into schools (id, user_id, name, county, active_role)
    values (${sid("school")}, ${userId}, ${"Greenfield Demo Academy"}, ${"Kiambu"}, ${"principal"})
  `;
	if (!(await sql`select id from learners where user_id = ${userId} limit 1`).length) {
		for (const p of [
			[
				"STU-00421",
				"Amina Demo",
				"Grade 7",
				"East",
				"Fatuma Demo",
				"0712000001",
				"UPI-DEMO-421"
			],
			[
				"STU-00422",
				"Brian Demo",
				"Grade 7",
				"East",
				"Peter Demo",
				"0712000002",
				"UPI-DEMO-422"
			],
			[
				"STU-00488",
				"Wanjiku Demo",
				"Grade 4",
				"Blue",
				"Jane Demo",
				"0712000003",
				"UPI-DEMO-488"
			],
			[
				"STU-00510",
				"Otieno Demo",
				"Grade 9",
				"West",
				"Mary Demo",
				"0712000004",
				"UPI-DEMO-510"
			]
		]) await sql`
      insert into learners (id, user_id, admission_no, legal_name, grade, stream, guardian_name, guardian_phone, upi, status)
      values (${sid(p[0])}, ${userId}, ${p[0]}, ${p[1]}, ${p[2]}, ${p[3]}, ${p[4]}, ${p[5]}, ${p[6]}, ${"ACTIVE"})
    `;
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
async function backfill(userId) {
	const sql = await getSql();
	const id = (key) => `${userId.slice(0, 10)}_${key}`;
	for (const s of [
		[
			"math",
			"MAT",
			"Mathematics",
			"Junior school"
		],
		[
			"eng",
			"ENG",
			"English",
			"Junior school"
		],
		[
			"kis",
			"KIS",
			"Kiswahili",
			"Junior school"
		],
		[
			"sci",
			"ISC",
			"Integrated Science",
			"Junior school"
		],
		[
			"sst",
			"SST",
			"Social Studies",
			"Junior school"
		],
		[
			"agr",
			"AGR",
			"Agriculture",
			"Junior school"
		]
	]) await sql`
      insert into subjects (id, user_id, code, name, grade_band)
      values (${id(s[0])}, ${userId}, ${s[1]}, ${s[2]}, ${s[3]})
      on conflict (id) do nothing
    `;
	const marks = [
		[
			"m1",
			"STU-00421",
			"math",
			"Numbers",
			"ME",
			"Works reliably with fractions."
		],
		[
			"m2",
			"STU-00421",
			"eng",
			"Reading",
			"EE",
			"Reads beyond the grade text."
		],
		[
			"m3",
			"STU-00422",
			"math",
			"Numbers",
			"AE",
			"Needs more practice with decimals."
		],
		[
			"m4",
			"STU-00422",
			"kis",
			"Kuandika",
			"ME",
			"Insha ni wazi."
		],
		[
			"m5",
			"STU-00510",
			"sci",
			"Living things",
			"ME",
			"Lab notes are complete."
		]
	];
	const learnerRows = await sql`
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
	for (const p of [
		[
			"T-01",
			"Grace Demo",
			"Principal",
			"Leadership",
			"0711000001"
		],
		[
			"T-02",
			"David Demo",
			"Mathematics teacher",
			"Junior school",
			"0711000002"
		],
		[
			"T-03",
			"Achieng Demo",
			"Languages teacher",
			"Junior school",
			"0711000003"
		],
		[
			"T-04",
			"Hassan Demo",
			"Science teacher",
			"Junior school",
			"0711000004"
		],
		[
			"T-05",
			"Njeri Demo",
			"Class teacher, Grade 4",
			"Upper primary",
			"0711000005"
		],
		[
			"B-01",
			"Kamau Demo",
			"Bursar",
			"Finance",
			"0711000006"
		],
		[
			"R-01",
			"Atieno Demo",
			"Registrar",
			"Admissions",
			"0711000007"
		],
		[
			"S-01",
			"Mwangi Demo",
			"Storekeeper",
			"Stores",
			"0711000008"
		],
		[
			"I-01",
			"Chebet Demo",
			"ICT support",
			"Operations",
			"0711000009"
		]
	]) await sql`
      insert into staff (id, user_id, staff_no, full_name, role_title, department, phone, status)
      values (${id(p[0])}, ${userId}, ${p[0]}, ${p[1]}, ${p[2]}, ${p[3]}, ${p[4]}, ${"ACTIVE"})
      on conflict (id) do nothing
    `;
	for (const [i, slot] of [
		[
			"Mon",
			"1",
			"Mathematics",
			"David Demo",
			"J-12"
		],
		[
			"Mon",
			"2",
			"English",
			"Achieng Demo",
			"J-12"
		],
		[
			"Mon",
			"3",
			"Kiswahili",
			"Achieng Demo",
			"J-12"
		],
		[
			"Mon",
			"4",
			"Integrated Science",
			"Hassan Demo",
			"Lab"
		],
		[
			"Tue",
			"1",
			"Social Studies",
			"Njeri Demo",
			"J-12"
		],
		[
			"Tue",
			"2",
			"Mathematics",
			"David Demo",
			"J-12"
		],
		[
			"Tue",
			"3",
			"Agriculture",
			"Hassan Demo",
			"Farm"
		],
		[
			"Tue",
			"4",
			"English",
			"Achieng Demo",
			"J-12"
		],
		[
			"Wed",
			"1",
			"Mathematics",
			"David Demo",
			"J-12"
		],
		[
			"Wed",
			"2",
			"Integrated Science",
			"Hassan Demo",
			"Lab"
		],
		[
			"Wed",
			"3",
			"Kiswahili",
			"Achieng Demo",
			"J-12"
		],
		[
			"Wed",
			"4",
			"Games",
			"David Demo",
			"Field"
		],
		[
			"Thu",
			"1",
			"English",
			"Achieng Demo",
			"J-12"
		],
		[
			"Thu",
			"2",
			"Social Studies",
			"Njeri Demo",
			"J-12"
		],
		[
			"Thu",
			"3",
			"Mathematics",
			"David Demo",
			"J-12"
		],
		[
			"Thu",
			"4",
			"Creative Arts",
			"Achieng Demo",
			"Hall"
		],
		[
			"Fri",
			"1",
			"Kiswahili",
			"Achieng Demo",
			"J-12"
		],
		[
			"Fri",
			"2",
			"Agriculture",
			"Hassan Demo",
			"Farm"
		],
		[
			"Fri",
			"3",
			"Integrated Science",
			"Hassan Demo",
			"Lab"
		],
		[
			"Fri",
			"4",
			"Pastoral programme",
			"Grace Demo",
			"Hall"
		]
	].entries()) await sql`
      insert into timetable_slots (id, user_id, day, period, grade, stream, subject, teacher, room)
      values (${id(`tt${i}`)}, ${userId}, ${slot[0]}, ${slot[1]}, ${"Grade 7"}, ${"East"}, ${slot[2]}, ${slot[3]}, ${slot[4]})
      on conflict (id) do nothing
    `;
	for (const n of [[
		"n1",
		"Grade 7 guardians",
		"Parents' afternoon",
		"Grade 7 East meets class teachers on Thursday at 2:30 pm in the hall. Bring the term fee statement.",
		"IN_APP",
		"PUBLISHED"
	], [
		"n2",
		"All guardians",
		"Fee reminder",
		"Term 1 balances are due before mid-term. This notice is queued only. It is not sent to a mobile network.",
		"SMS_SIMULATED",
		"QUEUED"
	]]) await sql`
      insert into notices (id, user_id, audience, title, body, channel, status)
      values (${id(n[0])}, ${userId}, ${n[1]}, ${n[2]}, ${n[3]}, ${n[4]}, ${n[5]})
      on conflict (id) do nothing
    `;
	for (const s of [
		[
			"bk",
			"BK-MAT-7",
			"Grade 7 Mathematics textbook",
			"Textbooks",
			42,
			15,
			"850.00"
		],
		[
			"ex",
			"ST-EX-96",
			"96-page exercise book",
			"Stationery",
			180,
			40,
			"55.00"
		],
		[
			"un",
			"UN-SHIRT",
			"School shirt",
			"Uniform",
			12,
			10,
			"750.00"
		],
		[
			"ch",
			"ST-CHALK",
			"Chalk, box",
			"Teaching",
			8,
			6,
			"120.00"
		]
	]) await sql`
      insert into stock_items (id, user_id, sku, name, category, qty, reorder_at, unit_price)
      values (${id(String(s[0]))}, ${userId}, ${String(s[1])}, ${String(s[2])}, ${String(s[3])}, ${Number(s[4])}, ${Number(s[5])}, ${String(s[6])})
      on conflict (id) do nothing
    `;
	await sql`
    insert into stock_moves (id, user_id, item_id, qty, reason)
    values (${id("mv1")}, ${userId}, ${id("bk")}, ${-6}, ${"Issued to Grade 7 East"})
    on conflict (id) do nothing
  `;
	for (const e of [
		[
			"c1",
			"2026-01-06",
			"Term 1 opens",
			"TERM"
		],
		[
			"c2",
			"2026-02-13",
			"Mid-term break",
			"BREAK"
		],
		[
			"c3",
			"2026-03-06",
			"Parents' afternoon",
			"COMMUNITY"
		],
		[
			"c4",
			"2026-03-20",
			"CBC assessment window",
			"ACADEMIC"
		],
		[
			"c5",
			"2026-04-02",
			"Term 1 closes",
			"TERM"
		]
	]) await sql`
      insert into calendar_events (id, user_id, event_date, title, kind)
      values (${id(e[0])}, ${userId}, ${e[1]}, ${e[2]}, ${e[3]})
      on conflict (id) do nothing
    `;
	for (const a of [
		[
			"pa1",
			"Learner enrolment",
			"Name, admission number, class, guardian phone, UPI",
			"Legal duty to run the school",
			"Life of enrolment plus 7 years",
			"SchoolOS as processor"
		],
		[
			"pa2",
			"Daily attendance",
			"Presence status for a class session",
			"Legal duty and legitimate school operations",
			"Current year plus 3 years",
			"SchoolOS as processor"
		],
		[
			"pa3",
			"School fees",
			"Invoice, receipt, allocation status",
			"Contract with the guardian",
			"7 years, financial records",
			"SchoolOS as processor; payments simulated"
		],
		[
			"pa4",
			"CBC assessments",
			"Subject, strand, achievement level",
			"Educational task",
			"While the learner is enrolled, then archive",
			"SchoolOS as processor"
		],
		[
			"pa5",
			"Photographs and published results",
			"Not collected in this workspace",
			"Would need separate guardian consent",
			"Not applicable",
			"Not enabled"
		]
	]) await sql`
      insert into processing_activities (id, user_id, activity, data_classes, lawful_basis, retention, processor)
      values (${id(a[0])}, ${userId}, ${a[1]}, ${a[2]}, ${a[3]}, ${a[4]}, ${a[5]})
      on conflict (id) do nothing
    `;
	for (const f of [
		[
			"f1",
			"Grade 4",
			"Tuition",
			"18000.00"
		],
		[
			"f2",
			"Grade 4",
			"Lunch",
			"4500.00"
		],
		[
			"f3",
			"Grade 7",
			"Tuition",
			"25000.00"
		],
		[
			"f4",
			"Grade 7",
			"Activity",
			"2500.00"
		],
		[
			"f5",
			"Grade 9",
			"Tuition",
			"28000.00"
		],
		[
			"f6",
			"Grade 9",
			"Laboratory",
			"3000.00"
		]
	]) await sql`
      insert into fee_items (id, user_id, grade, name, amount, term)
      values (${id(f[0])}, ${userId}, ${f[1]}, ${f[2]}, ${f[3]}, ${"Term 1"})
      on conflict (id) do nothing
    `;
}
var loadWorkspace_createServerFn_handler = createServerRpc({
	id: "b22ce55a1a0fc428b1eeb3e5c81147fc95104577ee8bbaca71f4bb3760d485f6",
	name: "loadWorkspace",
	filename: "src/lib/school.functions.ts"
}, (opts) => loadWorkspace.__executeServer(opts));
var loadWorkspace = createServerFn({ method: "GET" }).handler(loadWorkspace_createServerFn_handler, async () => {
	try {
		const { requireUserId } = await import("./verify.server-Ck_JBngY.mjs");
		const userId = await requireUserId();
		await ensure(userId);
		return await loadFor(userId);
	} catch (err) {
		if (err instanceof Error && err.message === "Unauthorized") return null;
		throw err;
	}
});
async function loadFor(userId) {
	const sql = await getSql();
	const [school] = await sql`select name, county, active_role from schools where user_id = ${userId}`;
	const learners = await sql`select id, admission_no, legal_name, grade, stream, guardian_name, status, upi
     from learners where user_id = ${userId} order by grade, legal_name`;
	const invoices = await sql`select id, learner_id, invoice_no, description, amount::text as amount from invoices where user_id = ${userId}`;
	const receipts = await sql`select id, learner_id, receipt_no, amount::text as amount, allocation_status, provider_event_id
     from receipts where user_id = ${userId} order by created_at desc`;
	const exceptions = await sql`select id, category, title, detail, status, owner_role from exceptions where user_id = ${userId} order by created_at desc`;
	const tickets = await sql`select id, ticket_no, service_point, visitor_label, status from queue_tickets where user_id = ${userId}`;
	const incidents = await sql`select id, title, severity, status from incidents where user_id = ${userId}`;
	const [close] = await sql`
    select state, note, business_date::text as business_date from close_runs where user_id = ${userId} order by business_date desc limit 1
  `;
	return {
		school,
		learners,
		invoices,
		receipts,
		exceptions,
		tickets,
		incidents,
		close,
		sessions: await sql`
    select id, grade, stream, session_date::text as session_date, submitted
    from class_sessions where user_id = ${userId} order by session_date desc
  `,
		events: await sql`
    select learner_id, status, session_id from attendance_events where user_id = ${userId}
  `,
		subjects: await sql`
    select id, code, name, grade_band from subjects where user_id = ${userId} order by name
  `,
		assessments: await sql`select id, learner_id, subject_id, term, strand, level, note from assessments where user_id = ${userId}`,
		staff: await sql`select id, staff_no, full_name, role_title, department, phone, status from staff where user_id = ${userId} order by staff_no`,
		slots: await sql`select id, day, period, grade, stream, subject, teacher, room from timetable_slots where user_id = ${userId}`,
		notices: await sql`select id, audience, title, body, channel, status from notices where user_id = ${userId} order by created_at desc`,
		stock: await sql`select id, sku, name, category, qty, reorder_at, unit_price::text as unit_price from stock_items where user_id = ${userId} order by name`,
		moves: await sql`
    select id, item_id, qty, reason from stock_moves where user_id = ${userId} order by created_at desc limit 12
  `,
		calendar: await sql`
    select id, event_date::text as event_date, title, kind from calendar_events where user_id = ${userId} order by event_date
  `,
		activities: await sql`select id, activity, data_classes, lawful_basis, retention, processor from processing_activities where user_id = ${userId}`,
		fees: await sql`
    select id, grade, name, amount::text as amount, term from fee_items where user_id = ${userId} order by grade, name
  `
	};
}
var setRole_createServerFn_handler = createServerRpc({
	id: "53b1a8c79eded5f7c84e8c6172e9a9c13b11d1630199be3ed5ee7cc30571612b",
	name: "setRole",
	filename: "src/lib/school.functions.ts"
}, (opts) => setRole.__executeServer(opts));
var setRole = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(setRole_createServerFn_handler, async ({ context, data }) => {
	if (!ROLES.includes(data.role)) throw new Error("Unknown role");
	await (await getSql())`update schools set active_role = ${data.role} where user_id = ${context.userId}`;
	return { ok: true };
});
var admitLearner_createServerFn_handler = createServerRpc({
	id: "bcce0288dafb63e80668d2f3fd4cc2948698a93caee834ffd28f44c71643dca7",
	name: "admitLearner",
	filename: "src/lib/school.functions.ts"
}, (opts) => admitLearner.__executeServer(opts));
var admitLearner = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(admitLearner_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const [school] = await sql`select active_role from schools where user_id = ${context.userId}`;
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
var recordAttendance_createServerFn_handler = createServerRpc({
	id: "39f3b2f7d3036c0338fb38054204d2cc3ade1a0a83a4f007ee3860dfc53090a0",
	name: "recordAttendance",
	filename: "src/lib/school.functions.ts"
}, (opts) => recordAttendance.__executeServer(opts));
var recordAttendance = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(recordAttendance_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const [school] = await sql`select active_role from schools where user_id = ${context.userId}`;
	if (!school || !can(school.active_role, "attendance")) throw new Error("Teacher or principal role required.");
	const sessionId = `ses_${data.grade}_${data.stream}`.replace(/\s+/g, "");
	await sql`
      insert into class_sessions (id, user_id, grade, stream, session_date, submitted)
      values (${sessionId}, ${context.userId}, ${data.grade}, ${data.stream}, current_date, true)
      on conflict (user_id, grade, stream, session_date) do update set submitted = true
    `;
	for (const mark of data.marks) {
		if (![
			"PRESENT",
			"ABSENT",
			"AUTHORISED_ABSENCE",
			"LATE",
			"NOT_RECORDED"
		].includes(mark.status)) continue;
		await sql`
        insert into attendance_events (id, user_id, session_id, learner_id, status, client_event_id)
        values (${`att_${mark.clientEventId}`}, ${context.userId}, ${sessionId}, ${mark.learnerId}, ${mark.status}, ${mark.clientEventId})
        on conflict (user_id, client_event_id) do nothing
      `;
	}
	return {
		ok: true,
		sessionId
	};
});
var ingestPayment_createServerFn_handler = createServerRpc({
	id: "9337b737f02a09fe6a839e5e30d899081687eb125de7ead56274e009c4edf221",
	name: "ingestPayment",
	filename: "src/lib/school.functions.ts"
}, (opts) => ingestPayment.__executeServer(opts));
var ingestPayment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(ingestPayment_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const [school] = await sql`select active_role from schools where user_id = ${context.userId}`;
	if (!school || !can(school.active_role, "finance")) throw new Error("Bursar role required.");
	const eventId = data.providerEventId.trim();
	if (!eventId) throw new Error("Provider event id required.");
	if ((await sql`select id from receipts where user_id = ${context.userId} and provider_event_id = ${eventId}`).length) return {
		ok: true,
		duplicate: true
	};
	const learner = (await sql`
      select id, admission_no from learners where user_id = ${context.userId} and admission_no = ${data.accountRef.trim().toUpperCase()}
    `)[0];
	const receiptNo = `RCP-${eventId.slice(-6)}`;
	await sql`
      insert into receipts (id, user_id, learner_id, receipt_no, provider_event_id, amount, allocation_status)
      values (${`rcp_${eventId}`}, ${context.userId}, ${learner?.id ?? null}, ${receiptNo}, ${eventId}, ${data.amount}, ${learner ? "ALLOCATED" : "UNALLOCATED"})
    `;
	if (!learner) await sql`
        insert into exceptions (id, user_id, category, title, detail, status, owner_role)
        values (${`ex_${eventId}`}, ${context.userId}, ${"FINANCE"}, ${`Unallocated ${eventId}`}, ${"Valid payment with no matching admission number. Not force-allocated."}, ${"OPEN"}, ${"bursar"})
      `;
	return {
		ok: true,
		duplicate: false,
		matched: Boolean(learner)
	};
});
var resolveException_createServerFn_handler = createServerRpc({
	id: "479128e782df19ef2059d82d0f19281f17f91bf3bcf076321545b8ffab084ea6",
	name: "resolveException",
	filename: "src/lib/school.functions.ts"
}, (opts) => resolveException.__executeServer(opts));
var resolveException = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(resolveException_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const [school] = await sql`select active_role from schools where user_id = ${context.userId}`;
	if (!school || !can(school.active_role, "exceptions")) throw new Error("This role cannot close exceptions.");
	await sql`update exceptions set status = ${"REVIEWED"} where id = ${data.id} and user_id = ${context.userId}`;
	return { ok: true };
});
var advanceTicket_createServerFn_handler = createServerRpc({
	id: "cb2570d5944fe164a7a833bdbcf21281c84685e8b8dbf58419f4673128a05a4d",
	name: "advanceTicket",
	filename: "src/lib/school.functions.ts"
}, (opts) => advanceTicket.__executeServer(opts));
var advanceTicket = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(advanceTicket_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const [school] = await sql`select active_role from schools where user_id = ${context.userId}`;
	if (!school || !can(school.active_role, "queue")) throw new Error("Queue desk is for support or principal.");
	const rows = await sql`select status from queue_tickets where id = ${data.id} and user_id = ${context.userId}`;
	await sql`update queue_tickets set status = ${rows[0]?.status === "WAITING" ? "SERVING" : rows[0]?.status === "SERVING" ? "DONE" : "DONE"} where id = ${data.id} and user_id = ${context.userId}`;
	return { ok: true };
});
var submitClose_createServerFn_handler = createServerRpc({
	id: "6ab48c23234cc987b9ab6b7898b16a888ec2a661961cdd97a35b03733f990b7c",
	name: "submitClose",
	filename: "src/lib/school.functions.ts"
}, (opts) => submitClose.__executeServer(opts));
var submitClose = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(submitClose_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	const [school] = await sql`select active_role from schools where user_id = ${context.userId}`;
	if (!school || school.active_role !== "bursar") throw new Error("Only the bursar can submit the daily close.");
	await sql`
      update close_runs set state = ${"PENDING_REVIEW"}, note = ${"Submitted with open exceptions still visible. Checker must accept residual risk."}, updated_at = now()
      where user_id = ${context.userId}
    `;
	return { ok: true };
});
var LEVELS = [
	"EE",
	"ME",
	"AE",
	"BE"
];
async function actingRole(userId) {
	const [school] = await (await getSql())`select active_role from schools where user_id = ${userId}`;
	return school?.active_role;
}
var saveAssessment_createServerFn_handler = createServerRpc({
	id: "14886fbc9b913b7847f76e80212f54e13b5258751cf922cd805ab082ec68d685",
	name: "saveAssessment",
	filename: "src/lib/school.functions.ts"
}, (opts) => saveAssessment.__executeServer(opts));
var saveAssessment = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(saveAssessment_createServerFn_handler, async ({ context, data }) => {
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
var addStaffMember_createServerFn_handler = createServerRpc({
	id: "2c87a4c914630bef63a579a31bc378b2063641445442b4f7ef9e18813cc1cf33",
	name: "addStaffMember",
	filename: "src/lib/school.functions.ts"
}, (opts) => addStaffMember.__executeServer(opts));
var addStaffMember = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(addStaffMember_createServerFn_handler, async ({ context, data }) => {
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
var addSlot_createServerFn_handler = createServerRpc({
	id: "c8d271ec2778cb2c01fc504c9b631a5ac2efc11df523cdc384f4c05a3564ac1b",
	name: "addSlot",
	filename: "src/lib/school.functions.ts"
}, (opts) => addSlot.__executeServer(opts));
var addSlot = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(addSlot_createServerFn_handler, async ({ context, data }) => {
	const role = await actingRole(context.userId);
	if (!role || !can(role, "timetable")) throw new Error("Principal role required to change the timetable.");
	if (!data.subject.trim() || !data.teacher.trim()) throw new Error("Subject and teacher are required.");
	await (await getSql())`
      insert into timetable_slots (id, user_id, day, period, grade, stream, subject, teacher, room)
      values (${`tt_${Date.now()}`}, ${context.userId}, ${data.day}, ${data.period}, ${data.grade}, ${data.stream}, ${data.subject.trim()}, ${data.teacher.trim()}, ${data.room.trim() || "TBC"})
    `;
	return { ok: true };
});
var postNotice_createServerFn_handler = createServerRpc({
	id: "9046f528b0e120eb6a481bf95ef835fdc2be1d960eb4189e2c12ec03eea41b6e",
	name: "postNotice",
	filename: "src/lib/school.functions.ts"
}, (opts) => postNotice.__executeServer(opts));
var postNotice = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(postNotice_createServerFn_handler, async ({ context, data }) => {
	const role = await actingRole(context.userId);
	if (!role || !can(role, "notices")) throw new Error("Principal role required to post a notice.");
	if (!data.title.trim() || !data.body.trim()) throw new Error("Title and message are required.");
	const channel = data.channel === "SMS_SIMULATED" ? "SMS_SIMULATED" : "IN_APP";
	const status = channel === "SMS_SIMULATED" ? "QUEUED" : "PUBLISHED";
	await (await getSql())`
      insert into notices (id, user_id, audience, title, body, channel, status)
      values (${`nt_${Date.now()}`}, ${context.userId}, ${data.audience.trim() || "All guardians"}, ${data.title.trim()}, ${data.body.trim()}, ${channel}, ${status})
    `;
	return {
		ok: true,
		status
	};
});
var moveStock_createServerFn_handler = createServerRpc({
	id: "25a26b6dad91e914b9c357dbb876d0d8954624c24788f4bc897ea63aef6b9c2c",
	name: "moveStock",
	filename: "src/lib/school.functions.ts"
}, (opts) => moveStock.__executeServer(opts));
var moveStock = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(moveStock_createServerFn_handler, async ({ context, data }) => {
	const role = await actingRole(context.userId);
	if (!role || !can(role, "stores")) throw new Error("Bursar or principal role required for stores.");
	const qty = Math.trunc(Number(data.qty));
	if (!qty) throw new Error("Enter a quantity. Use a negative number to issue stock.");
	const sql = await getSql();
	const rows = await sql`select qty from stock_items where id = ${data.itemId} and user_id = ${context.userId}`;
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
var addCalendarEvent_createServerFn_handler = createServerRpc({
	id: "48f8f4df98570be8ac088e8722c31ef32ef17923d89f769c6286ef70196609b0",
	name: "addCalendarEvent",
	filename: "src/lib/school.functions.ts"
}, (opts) => addCalendarEvent.__executeServer(opts));
var addCalendarEvent = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(addCalendarEvent_createServerFn_handler, async ({ context, data }) => {
	const role = await actingRole(context.userId);
	if (!role || !can(role, "calendar")) throw new Error("Principal or registrar role required.");
	if (!/^\d{4}-\d{2}-\d{2}$/.test(data.eventDate) || !data.title.trim()) throw new Error("Use a date and a title.");
	const kind = [
		"TERM",
		"BREAK",
		"ACADEMIC",
		"COMMUNITY",
		"OTHER"
	].includes(data.kind) ? data.kind : "OTHER";
	await (await getSql())`
      insert into calendar_events (id, user_id, event_date, title, kind)
      values (${`cal_${Date.now()}`}, ${context.userId}, ${data.eventDate}, ${data.title.trim()}, ${kind})
    `;
	return { ok: true };
});
var addProcessingActivity_createServerFn_handler = createServerRpc({
	id: "2de8873f09f2da2223df2a2dc42a47522c15e075a709e939492af3eb0df38576",
	name: "addProcessingActivity",
	filename: "src/lib/school.functions.ts"
}, (opts) => addProcessingActivity.__executeServer(opts));
var addProcessingActivity = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(addProcessingActivity_createServerFn_handler, async ({ context, data }) => {
	const role = await actingRole(context.userId);
	if (!role || !can(role, "privacy")) throw new Error("Principal role required to update the register.");
	if (!data.activity.trim() || !data.dataClasses.trim()) throw new Error("Name the activity and the data involved.");
	await (await getSql())`
      insert into processing_activities (id, user_id, activity, data_classes, lawful_basis, retention, processor)
      values (${`pa_${Date.now()}`}, ${context.userId}, ${data.activity.trim()}, ${data.dataClasses.trim()}, ${data.lawfulBasis.trim() || "To be confirmed"}, ${data.retention.trim() || "Review annually"}, ${"SchoolOS as processor"})
    `;
	return { ok: true };
});
//#endregion
export { addCalendarEvent_createServerFn_handler, addProcessingActivity_createServerFn_handler, addSlot_createServerFn_handler, addStaffMember_createServerFn_handler, admitLearner_createServerFn_handler, advanceTicket_createServerFn_handler, ingestPayment_createServerFn_handler, loadWorkspace_createServerFn_handler, moveStock_createServerFn_handler, postNotice_createServerFn_handler, recordAttendance_createServerFn_handler, resolveException_createServerFn_handler, saveAssessment_createServerFn_handler, setRole_createServerFn_handler, submitClose_createServerFn_handler };
