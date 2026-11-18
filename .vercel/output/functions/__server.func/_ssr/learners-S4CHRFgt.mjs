import { o as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, Y as require_react, x as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as Route$8, v as admitLearner } from "./router-BtjVCB6x.mjs";
import { a as useCurrentUserState, i as WorkspaceMissing, n as RedirectToSignIn, r as Shell, t as Card } from "./shell-CblTWXbI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/learners-S4CHRFgt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Learners() {
	const { isPending, user } = useCurrentUserState();
	const data = Route$8.useLoaderData();
	const router = useRouter();
	const [error, setError] = (0, import_react.useState)("");
	const [form, setForm] = (0, import_react.useState)({
		name: "",
		admissionNo: "",
		grade: "Grade 7",
		stream: "East",
		guardian: ""
	});
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8",
		children: "Loading…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	if (!data?.school) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceMissing, {});
	const allowed = data.school.active_role === "registrar";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
		school: data.school,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-[1fr_320px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				title: "Learner directory",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "text-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2",
									children: "Admission"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Name" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Class" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Guardian" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "UPI" })
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data.learners.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-line",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 font-semibold",
									children: l.admission_no
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: l.legal_name }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
									l.grade,
									" ",
									l.stream
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: l.guardian_name }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "text-muted",
									children: l.upi
								})
							]
						}, l.id)) })]
					})
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				title: "Admit learner",
				children: allowed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-2",
					onSubmit: async (e) => {
						e.preventDefault();
						setError("");
						try {
							await admitLearner({ data: form });
							setForm({
								...form,
								name: "",
								admissionNo: "",
								guardian: ""
							});
							await router.invalidate();
						} catch (err) {
							setError(err instanceof Error ? err.message : "Could not admit");
						}
					},
					children: [
						[
							"name",
							"admissionNo",
							"guardian"
						].map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							required: key !== "guardian",
							placeholder: key === "admissionNo" ? "Admission number" : key === "guardian" ? "Guardian name" : "Legal name",
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							value: form[key],
							onChange: (e) => setForm({
								...form,
								[key]: e.target.value
							})
						}, key)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
								value: form.grade,
								onChange: (e) => setForm({
									...form,
									grade: e.target.value
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
								value: form.stream,
								onChange: (e) => setForm({
									...form,
									stream: e.target.value
								})
							})]
						}),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-accent",
							children: error
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "w-full rounded-xl bg-primary py-3 font-semibold text-primary-ink",
							type: "submit",
							children: "Save learner"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Switch the role to Registrar to admit a learner. Other roles can read the directory."
				})
			})]
		})
	});
}
//#endregion
export { Learners as component };
