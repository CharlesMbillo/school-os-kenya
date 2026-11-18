import { o as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, Y as require_react, x as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as Route$2, x as moveStock } from "./router-BtjVCB6x.mjs";
import { a as useCurrentUserState, i as WorkspaceMissing, n as RedirectToSignIn, r as Shell, t as Card } from "./shell-CblTWXbI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/stores-Ct3Q_hoE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Stores() {
	const { isPending, user } = useCurrentUserState();
	const data = Route$2.useLoaderData();
	const router = useRouter();
	const [error, setError] = (0, import_react.useState)("");
	const [itemId, setItemId] = (0, import_react.useState)("");
	const [qty, setQty] = (0, import_react.useState)("-1");
	const [reason, setReason] = (0, import_react.useState)("");
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8",
		children: "Loading…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	if (!data?.school) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkspaceMissing, {});
	const allowed = data.school.active_role === "bursar" || data.school.active_role === "principal";
	const names = Object.fromEntries(data.stock.map((s) => [s.id, s.name]));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
		school: data.school,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 lg:grid-cols-[1fr_320px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					title: "School store",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-3 text-sm text-muted",
						children: "Textbooks, stationery and uniform. An issue cannot take the quantity below zero."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2 text-sm",
						children: data.stock.map((s) => {
							const low = Number(s.qty) <= Number(s.reorder_at);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: `flex items-center justify-between gap-3 rounded-xl border border-line p-3 ${low ? "bg-warn-bg text-warn" : ""}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: s.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block text-sm opacity-80",
									children: [
										s.sku,
										" · ",
										s.category,
										" · KES ",
										Number(s.unit_price).toLocaleString()
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold",
									children: [s.qty, low ? " · reorder" : ""]
								})]
							}, s.id);
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					title: "Recent movements",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2 text-sm",
						children: data.moves.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between gap-3 border-b border-line py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								names[m.item_id] ?? "Item",
								" · ",
								m.reason
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold",
								children: m.qty > 0 ? `+${m.qty}` : m.qty
							})]
						}, m.id))
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				title: "Receive or issue",
				children: allowed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "space-y-2",
					onSubmit: async (e) => {
						e.preventDefault();
						setError("");
						try {
							await moveStock({ data: {
								itemId,
								qty: Number(qty),
								reason
							} });
							setReason("");
							await router.invalidate();
						} catch (err) {
							setError(err instanceof Error ? err.message : "Could not update stock");
						}
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							value: itemId,
							onChange: (e) => setItemId(e.target.value),
							required: true,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Item"
							}), data.stock.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s.id,
								children: s.name
							}, s.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							value: qty,
							onChange: (e) => setQty(e.target.value),
							placeholder: "Quantity, negative to issue"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded-lg border border-line bg-bg px-3 py-2",
							value: reason,
							onChange: (e) => setReason(e.target.value),
							placeholder: "Reason"
						}),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-accent",
							children: error
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "w-full rounded-xl bg-primary px-4 py-3 font-semibold text-primary-ink",
							type: "submit",
							children: "Post movement"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Switch to Bursar or Principal to move stock."
				})
			})]
		})
	});
}
//#endregion
export { Stores as component };
