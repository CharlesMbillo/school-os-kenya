import { o as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, Y as require_react, x as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { g as addSlot, n as Route$1 } from "./router-BtjVCB6x.mjs";
import { a as useCurrentUserState, i as WorkspaceMissing, n as RedirectToSignIn, r as Shell, t as Card } from "./shell-CblTWXbI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/timetable-BgBhHvAk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DAYS = [
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri"
];
function Timetable() {
	const { isPending, user } = useCurrentUserState();
	const data = Route$1.useLoaderData();
	const router = useRouter();
	const [error, setError] = (0, import_react.useState)("");
	const [form, setForm] = (0, import_react.useState)({
		day: "Mon",
		period: "1",
		grade: "Grade 7",
		stream: "East",
		subject: "",
		teacher: "",
		room: ""
	});
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8",
		children: "Loading…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	if (!data?.school) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceMissing, {});
	const allowed = data.school.active_role === "principal";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
		school: data.school,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-[1fr_300px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				title: "Week — Grade 7 East and any added lessons",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-3 md:grid-cols-2 xl:grid-cols-3",
					children: DAYS.map((day) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-2 font-semibold",
						children: day
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2 text-sm",
						children: data.slots.filter((s) => s.day === day).sort((a, b) => a.period.localeCompare(b.period)).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-xl border border-line p-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-semibold",
								children: [
									"P",
									s.period,
									" · ",
									s.subject
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-muted",
								children: [
									s.grade,
									" ",
									s.stream,
									" · ",
									s.teacher,
									" · ",
									s.room
								]
							})]
						}, s.id))
					})] }, day))
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				title: "Add a lesson",
				children: allowed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-2",
					onSubmit: async (e) => {
						e.preventDefault();
						setError("");
						try {
							await addSlot({ data: form });
							setForm({
								...form,
								subject: "",
								teacher: "",
								room: ""
							});
							await router.invalidate();
						} catch (err) {
							setError(err instanceof Error ? err.message : "Could not add");
						}
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
								value: form.day,
								onChange: (e) => setForm({
									...form,
									day: e.target.value
								}),
								children: DAYS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: d }, d))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
								value: form.period,
								onChange: (e) => setForm({
									...form,
									period: e.target.value
								}),
								children: [
									"1",
									"2",
									"3",
									"4",
									"5"
								].map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: p,
									children: ["Period ", p]
								}, p))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							placeholder: "Subject",
							value: form.subject,
							onChange: (e) => setForm({
								...form,
								subject: e.target.value
							}),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							placeholder: "Teacher",
							value: form.teacher,
							onChange: (e) => setForm({
								...form,
								teacher: e.target.value
							}),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							placeholder: "Room",
							value: form.room,
							onChange: (e) => setForm({
								...form,
								room: e.target.value
							})
						}),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-accent",
							children: error
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink",
							type: "submit",
							children: "Add lesson"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Switch to Principal to change the timetable."
				})
			})]
		})
	});
}
//#endregion
export { Timetable as component };
