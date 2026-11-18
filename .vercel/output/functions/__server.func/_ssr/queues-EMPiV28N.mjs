import { S as require_jsx_runtime, x as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Route$4, y as advanceTicket } from "./router-BtjVCB6x.mjs";
import { a as useCurrentUserState, i as WorkspaceMissing, n as RedirectToSignIn, r as Shell, t as Card } from "./shell-CblTWXbI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/queues-EMPiV28N.js
var import_jsx_runtime = require_jsx_runtime();
function Queues() {
	const { isPending, user } = useCurrentUserState();
	const data = Route$4.useLoaderData();
	const router = useRouter();
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8",
		children: "Loading…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	if (!data?.school) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceMissing, {});
	const allowed = data.school.active_role === "support" || data.school.active_role === "principal";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
		school: data.school,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			title: "Service desk",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-3 text-sm text-muted",
					children: "Tickets show the reason for the visit, not learner results or fee balances on a public board."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-3",
					children: data.tickets.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-semibold",
							children: [
								t.ticket_no,
								" · ",
								t.service_point
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: t.visitor_label
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-semibold text-primary",
								children: t.status
							}), allowed && t.status !== "DONE" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-ink",
								onClick: async () => {
									await advanceTicket({ data: { id: t.id } });
									await router.invalidate();
								},
								children: "Advance"
							})]
						})]
					}, t.id))
				}),
				!allowed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted",
					children: "Switch to ICT support or Principal to move the queue."
				})
			]
		})
	});
}
//#endregion
export { Queues as component };
