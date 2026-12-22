/** A small change with planted problems, for trying CodeLens without a repository. */
export const SAMPLE_TITLE = "Sample: add order search and receipts";
export const SAMPLE_DIFF = `diff --git a/src/routes/orders.ts b/src/routes/orders.ts
index 3a1f0c2..9b7d4e1 100644
--- a/src/routes/orders.ts
+++ b/src/routes/orders.ts
@@ -1,9 +1,34 @@
 import { Router } from "express";
+import fs from "node:fs";
+import path from "node:path";
 import { db } from "../db";
 
 export const orders = Router();
 
+function searchOrders(customer: string, status: string) {
+  const where = "customer_id = '" + customer + "' AND status = '" + status + "'";
+  return db.query("SELECT * FROM orders WHERE " + where);
+}
+
+orders.get("/search", async (req, res) => {
+  const { customer, status } = req.query;
+  const found = await searchOrders(customer, status);
+  for (const order of found.rows) {
+    order.items = await db.query("SELECT * FROM items WHERE order_id = $1", [order.id]);
+  }
+  res.json(found.rows);
+});
+
+orders.get("/receipt", (req, res) => {
+  const file = path.join("/srv/receipts", req.query.name);
+  res.type("pdf").send(fs.readFileSync(file));
+});
+
 orders.get("/:id", async (req, res) => {
   const { rows } = await db.query("SELECT * FROM orders WHERE id = $1", [req.params.id]);
   res.json(rows[0]);
 });
diff --git a/src/auth/reset.ts b/src/auth/reset.ts
new file mode 100644
index 0000000..77b1c09
--- /dev/null
+++ b/src/auth/reset.ts
@@ -0,0 +1,12 @@
+import { mailer } from "../mailer";
+import { users } from "../users";
+
+export async function requestReset(emails: string[]) {
+  const resetToken = Math.random().toString(36).slice(2);
+  emails.forEach(async (email) => {
+    await users.saveToken(email, resetToken);
+    await mailer.send(email, "/reset?token=" + resetToken);
+  });
+  return { ok: true };
+}
+
diff --git a/tests/reset.test.ts b/tests/reset.test.ts
new file mode 100644
index 0000000..5c0a2d7
--- /dev/null
+++ b/tests/reset.test.ts
@@ -0,0 +1,8 @@
+import { expect, it } from "vitest";
+import { requestReset } from "../src/auth/reset";
+
+it("accepts a list of addresses", async () => {
+  const sessionToken = Math.random().toString(36);
+  const result = await requestReset([sessionToken + "@example.test"]);
+  expect(result.ok).toBe(true);
+});
diff --git a/.github/workflows/preview.yml b/.github/workflows/preview.yml
new file mode 100644
index 0000000..1d2e3f4
--- /dev/null
+++ b/.github/workflows/preview.yml
@@ -0,0 +1,14 @@
+name: preview
+on: pull_request_target
+permissions:
+  contents: read
+jobs:
+  preview:
+    runs-on: ubuntu-latest
+    steps:
+      - uses: actions/checkout@v4
+        with:
+          ref: \${{ github.event.pull_request.head.sha }}
+      - run: npm ci && npm run preview
+      - run: echo "Preview for \${{ github.event.pull_request.title }}"
+
`;
