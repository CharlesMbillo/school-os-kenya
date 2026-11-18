import { o as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, Y as require_react, x as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { T as saveAssessment, f as Route$12 } from "./router-BtjVCB6x.mjs";
import { a as useCurrentUserState, i as WorkspaceMissing, n as RedirectToSignIn, r as Shell, t as Card } from "./shell-CblTWXbI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/academics-B104CyWD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var LEVELS = [
	["EE", "Exceeding"],
	["ME", "Meeting"],
	["AE", "Approaching"],
	["BE", "Below"]
];
function Academics() {
	const { isPending, user } = useCurrentUserState();
	const data = Route$12.useLoaderData();
	const router = useRouter();
	const [error, setError] = (0, import_react.useState)("");
	const [form, setForm] = (0, import_react.useState)({
		learnerId: "",
		subjectId: "",
		strand: "",
		level: "ME",
		note: ""
	});
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8",
		children: "Loading…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	if (!data?.school) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceMissing, {});
	const allowed = data.school.active_role === "teacher" || data.school.active_role === "principal";
	const learnerName = Object.fromEntries(data.learners.map((l) => [l.id, `${l.legal_name} · ${l.grade}`]));
	const subjectName = Object.fromEntries(data.subjects.map((s) => [s.id, s.name]));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
		school: data.school,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-[1fr_320px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				title: "CBC achievement — Term 1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: "Levels describe the strand. They are not a ranked list, and nothing here changes a fee or a place."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "space-y-2 text-sm",
					children: [data.assessments.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-line p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: learnerName[a.learner_id] ?? a.learner_id
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								subjectName[a.subject_id] ?? "Subject",
								" · ",
								a.strand
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-muted",
								children: [
									a.level,
									" · ",
									a.note
								]
							})
						]
					}, a.id)), data.assessments.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-muted",
						children: "No strands recorded yet."
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				title: "Record a strand",
				children: allowed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-2",
					onSubmit: async (e) => {
						e.preventDefault();
						setError("");
						try {
							await saveAssessment({ data: form });
							setForm({
								...form,
								strand: "",
								note: ""
							});
							await router.invalidate();
						} catch (err) {
							setError(err instanceof Error ? err.message : "Could not save");
						}
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							value: form.learnerId,
							onChange: (e) => setForm({
								...form,
								learnerId: e.target.value
							}),
							required: true,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Learner"
							}), data.learners.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: l.id,
								children: l.legal_name
							}, l.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							value: form.subjectId,
							onChange: (e) => setForm({
								...form,
								subjectId: e.target.value
							}),
							required: true,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Subject"
							}), data.subjects.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s.id,
								children: s.name
							}, s.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							placeholder: "Strand",
							value: form.strand,
							onChange: (e) => setForm({
								...form,
								strand: e.target.value
							}),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							value: form.level,
							onChange: (e) => setForm({
								...form,
								level: e.target.value
							}),
							children: LEVELS.map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value,
								children: [
									value,
									" — ",
									label
								]
							}, value))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							placeholder: "Short note",
							value: form.note,
							onChange: (e) => setForm({
								...form,
								note: e.target.value
							})
						}),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-accent",
							children: error
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink",
							type: "submit",
							children: "Save achievement"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Switch to Teacher or Principal to record achievement."
				})
			})]
		})
	});
}
//#endregion
export { Academics as component };
