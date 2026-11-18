import { o as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, Y as require_react, x as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as recordAttendance, d as Route$11 } from "./router-BtjVCB6x.mjs";
import { a as useCurrentUserState, i as WorkspaceMissing, n as RedirectToSignIn, r as Shell, t as Card } from "./shell-CblTWXbI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/attendance-uNYs-rmX.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STATUSES = [
	"PRESENT",
	"ABSENT",
	"AUTHORISED_ABSENCE",
	"LATE",
	"NOT_RECORDED"
];
function Attendance() {
	const { isPending, user } = useCurrentUserState();
	const data = Route$11.useLoaderData();
	const router = useRouter();
	const [message, setMessage] = (0, import_react.useState)("");
	const roster = (0, import_react.useMemo)(() => (data?.learners ?? []).filter((l) => l.grade === "Grade 7" && l.stream === "East"), [data]);
	const [marks, setMarks] = (0, import_react.useState)({});
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8",
		children: "Loading…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	if (!data?.school) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceMissing, {});
	const allowed = data.school.active_role === "teacher" || data.school.active_role === "principal";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
		school: data.school,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			title: "Grade 7 East — today's register",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: "Statuses stay distinct. Missing data is NOT_RECORDED, never treated as fraud. Re-submitting the same learner does not duplicate the event."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-3",
					children: roster.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-2 border-t border-line py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: l.legal_name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: l.admission_no
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "rounded-lg border border-line bg-bg px-3 py-2",
							value: marks[l.id] ?? "PRESENT",
							onChange: (e) => setMarks({
								...marks,
								[l.id]: e.target.value
							}),
							children: STATUSES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: s }, s))
						})]
					}, l.id))
				}),
				allowed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "mt-4 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink",
					onClick: async () => {
						await recordAttendance({ data: {
							grade: "Grade 7",
							stream: "East",
							marks: roster.map((l) => ({
								learnerId: l.id,
								status: marks[l.id] ?? "PRESENT",
								clientEventId: `g7e-${l.id}`
							}))
						} });
						setMessage("Register saved. A second save of the same events is ignored.");
						await router.invalidate();
					},
					children: "Submit register"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted",
					children: "Switch to Teacher or Principal to submit this register."
				}),
				message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-primary",
					children: message
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm text-muted",
					children: ["Saved events this school: ", data.events.length]
				})
			]
		})
	});
}
//#endregion
export { Attendance as component };
