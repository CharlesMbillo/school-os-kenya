import { S as require_jsx_runtime, x as useRouter, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { p as Route$13, w as resolveException } from "./router-BtjVCB6x.mjs";
import { a as useCurrentUserState, i as WorkspaceMissing, n as RedirectToSignIn, r as Shell, t as Card } from "./shell-CblTWXbI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CVrgsShB.js
var import_jsx_runtime = require_jsx_runtime();
function Home() {
	const { isPending, user } = useCurrentUserState();
	const data = Route$13.useLoaderData();
	const router = useRouter();
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8 text-muted",
		children: "Opening school workspace…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	if (!data?.school) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceMissing, {});
	const open = data.exceptions.filter((e) => e.status === "OPEN");
	const invoiced = data.invoices.reduce((s, i) => s + Number(i.amount), 0);
	const collected = data.receipts.reduce((s, r) => s + Number(r.amount), 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, {
		school: data.school,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-4 max-w-3xl text-muted",
				children: "Operations centre for today. Exceptions stay visible until a person reviews them. AI is not deciding fees, attendance or discipline."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 md:grid-cols-4",
				children: [
					["Learners", String(data.learners.length)],
					["Open exceptions", String(open.length)],
					["Invoiced", `KES ${invoiced.toLocaleString()}`],
					["Collected", `KES ${collected.toLocaleString()}`]
				].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-line bg-surface p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: k
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-2xl",
						children: v
					})]
				}, k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					[
						"/academics",
						"Academics",
						`${data.assessments.length} strand records`
					],
					[
						"/timetable",
						"Timetable",
						`${data.slots.length} lessons`
					],
					[
						"/staff",
						"Staff",
						`${data.staff.length} people`
					],
					[
						"/stores",
						"Stores",
						`${data.stock.filter((s) => Number(s.qty) <= Number(s.reorder_at)).length} to reorder`
					],
					[
						"/notices",
						"Notices",
						`${data.notices.length} posted`
					],
					[
						"/calendar",
						"Calendar",
						`${data.calendar.length} dates`
					],
					[
						"/privacy",
						"Privacy",
						`${data.activities.length} activities`
					],
					[
						"/finance",
						"Fees",
						`${data.fees.length} fee lines`
					]
				].map(([to, label, detail]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to,
					className: "rounded-2xl border border-line bg-surface p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: detail
					})]
				}, to))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					title: "Exceptions",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-3",
						children: data.exceptions.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-xl border border-line p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-semibold uppercase tracking-wide text-accent",
									children: [
										e.category,
										" · ",
										e.status
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: e.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted",
									children: e.detail
								}),
								e.status === "OPEN" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "mt-2 rounded-lg border border-line px-3 py-2 text-sm font-semibold",
									onClick: async () => {
										await resolveException({ data: { id: e.id } });
										await router.invalidate();
									},
									children: "Mark reviewed"
								})
							]
						}, e.id))
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					title: "Service health",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "space-y-2 text-sm",
						children: [
							data.incidents.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex justify-between gap-3 rounded-xl bg-warn-bg px-3 py-2 text-warn",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: i.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: i.severity
								})]
							}, i.id)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "rounded-xl border border-line px-3 py-2",
								children: [
									"Daily close: ",
									data.close?.state ?? "NOT_STARTED",
									" — ",
									data.close?.note
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "rounded-xl border border-line px-3 py-2",
								children: "Payment adapter: simulated provider only. No live M-Pesa connection."
							})
						]
					})
				})]
			})
		]
	});
}
//#endregion
export { Home as component };
