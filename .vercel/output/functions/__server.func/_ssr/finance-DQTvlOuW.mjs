import { o as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, Y as require_react, x as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { D as submitClose, b as ingestPayment, l as Route$9 } from "./router-BtjVCB6x.mjs";
import { a as useCurrentUserState, i as WorkspaceMissing, n as RedirectToSignIn, r as Shell, t as Card } from "./shell-CblTWXbI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/finance-DQTvlOuW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Finance() {
	const { isPending, user } = useCurrentUserState();
	const data = Route$9.useLoaderData();
	const router = useRouter();
	const [eventId, setEventId] = (0, import_react.useState)("TXN-DEMO-20001");
	const [account, setAccount] = (0, import_react.useState)("STU-00422");
	const [amount, setAmount] = (0, import_react.useState)("8000.00");
	const [note, setNote] = (0, import_react.useState)("");
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8",
		children: "Loading…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	if (!data?.school) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceMissing, {});
	const bursar = data.school.active_role === "bursar";
	const names = Object.fromEntries(data.learners.map((l) => [l.id, l.legal_name]));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
		school: data.school,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					title: "Invoices",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2 text-sm",
						children: data.invoices.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between border-b border-line py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								i.invoice_no,
								" · ",
								names[i.learner_id] ?? i.learner_id,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted",
									children: i.description
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-semibold",
								children: ["KES ", Number(i.amount).toLocaleString()]
							})]
						}, i.id))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					title: "Receipts",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2 text-sm",
						children: data.receipts.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-xl border border-line p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-semibold",
								children: [
									r.receipt_no,
									" · KES ",
									Number(r.amount).toLocaleString()
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-muted",
								children: [
									r.provider_event_id,
									" · ",
									r.allocation_status,
									r.learner_id ? ` · ${names[r.learner_id] ?? ""}` : " · no learner match"
								]
							})]
						}, r.id))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					title: "Simulated provider event",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 text-sm text-muted",
							children: "Same event id twice creates one receipt. An unknown admission number stays unallocated."
						}),
						bursar ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "space-y-2",
							onSubmit: async (e) => {
								e.preventDefault();
								const res = await ingestPayment({ data: {
									providerEventId: eventId,
									accountRef: account,
									amount
								} });
								setNote(res.duplicate ? "Duplicate ignored. One receipt only." : res.matched ? "Matched and allocated." : "Stored as unallocated.");
								await router.invalidate();
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
									value: eventId,
									onChange: (e) => setEventId(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
									value: account,
									onChange: (e) => setAccount(e.target.value),
									placeholder: "Admission number"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
									value: amount,
									onChange: (e) => setAmount(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink",
									type: "submit",
									children: "Ingest payment"
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Switch to Bursar to post payments."
						}),
						note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-primary",
							children: note
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					title: "Term 1 fee structure",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2 text-sm",
						children: data.fees.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between gap-3 border-b border-line py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								f.grade,
								" · ",
								f.name
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-semibold",
								children: ["KES ", Number(f.amount).toLocaleString()]
							})]
						}, f.id))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					title: "Daily close",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: ["State: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: data.close?.state })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: data.close?.note
						}),
						bursar && data.close?.state !== "PENDING_REVIEW" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "mt-3 rounded-xl border border-line px-4 py-3 font-semibold",
							onClick: async () => {
								await submitClose();
								await router.invalidate();
							},
							children: "Submit for checker review"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-muted",
							children: "A principal cannot self-approve a bursar's close in this slice. The residual exception stays on the operations centre."
						})
					]
				})
			]
		})
	});
}
//#endregion
export { Finance as component };
