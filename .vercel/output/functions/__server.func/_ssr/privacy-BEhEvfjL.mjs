import { o as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, Y as require_react, x as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { h as addProcessingActivity, o as Route$5 } from "./router-BtjVCB6x.mjs";
import { a as useCurrentUserState, i as WorkspaceMissing, n as RedirectToSignIn, r as Shell, t as Card } from "./shell-CblTWXbI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/privacy-BEhEvfjL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Privacy() {
	const { isPending, user } = useCurrentUserState();
	const data = Route$5.useLoaderData();
	const router = useRouter();
	const [error, setError] = (0, import_react.useState)("");
	const [form, setForm] = (0, import_react.useState)({
		activity: "",
		dataClasses: "",
		lawfulBasis: "",
		retention: ""
	});
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8",
		children: "Loading…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	if (!data?.school) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceMissing, {});
	const allowed = data.school.active_role === "principal";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		school: data.school,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-4 max-w-3xl text-sm text-muted",
			children: "A working record of what this demo school processes. It is not an ODPC registration, not a privacy policy, and not legal advice. Photographs, health notes and location are not collected here."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-[1fr_320px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				title: "Processing register",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-3",
					children: data.activities.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-line p-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: a.activity
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1",
								children: a.data_classes
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted",
								children: a.lawful_basis
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-muted",
								children: [
									"Keep: ",
									a.retention,
									". ",
									a.processor,
									"."
								]
							})
						]
					}, a.id))
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				title: "Add an activity",
				children: allowed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-2",
					onSubmit: async (e) => {
						e.preventDefault();
						setError("");
						try {
							await addProcessingActivity({ data: form });
							setForm({
								activity: "",
								dataClasses: "",
								lawfulBasis: "",
								retention: ""
							});
							await router.invalidate();
						} catch (err) {
							setError(err instanceof Error ? err.message : "Could not add");
						}
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							placeholder: "Activity",
							value: form.activity,
							onChange: (e) => setForm({
								...form,
								activity: e.target.value
							}),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							placeholder: "Data involved",
							value: form.dataClasses,
							onChange: (e) => setForm({
								...form,
								dataClasses: e.target.value
							}),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							placeholder: "Why the school holds it",
							value: form.lawfulBasis,
							onChange: (e) => setForm({
								...form,
								lawfulBasis: e.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							placeholder: "How long it is kept",
							value: form.retention,
							onChange: (e) => setForm({
								...form,
								retention: e.target.value
							})
						}),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-accent",
							children: error
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink",
							type: "submit",
							children: "Add to the register"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Switch to Principal to update the register."
				})
			})]
		})]
	});
}
//#endregion
export { Privacy as component };
