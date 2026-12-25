"use strict";
const $ = (s) => document.querySelector(s),
  form = $("form"),
  modal = $("dialog"),
  key = "railDesk.v1";
const fields = [...new FormData(form).keys()];
let edit = null,
  snapshot = localStorage.getItem(key),
  rows = JSON.parse(snapshot || "[]");
$("#filter").append(
  ...[...form.elements.status.options].map((o) => o.cloneNode(true)),
);
function valid(r) {
  return (
    r &&
    checkHistory(r) &&
    typeof r.id === "string" &&
    /^[a-f0-9-]{36}$/.test(r.id) &&
    fields.every((k) => {
      const el = form.elements[k].cloneNode(true);
      el.value = r[k];
      return (
        typeof r[k] === "string" &&
        el.value === r[k] &&
        el.checkValidity() &&
        (!el.required || r[k].trim())
      );
    }) &&
    r.origin.toLowerCase() !== r.dest.toLowerCase()
  );
}
function save(next) {
  if (localStorage.getItem(key) !== snapshot) {
    alert("অন্য ট্যাবে তথ্য বদলেছে। রিলোড করুন।");
    return false;
  }
  const json = JSON.stringify(next);
  try {
    localStorage.setItem(key, json);
  } catch {
    alert("সেভ হয়নি। স্টোরেজ পরীক্ষা করুন।");
    return false;
  }
  rows = next;
  snapshot = json;
  render();
  return true;
}
function clearFilters() {
  $("#from").value = $("#to").value = "";
  $("#filter").value = $("#query").value = "";
}
form.onreset = () => {
  edit = null;
  $("#heading").textContent = "নতুন যাত্রা";
};
form.onsubmit = (e) => {
  e.preventDefault();
  const r = { id: edit || crypto.randomUUID() };
  for (const [k, v] of new FormData(form)) r[k] = v.trim();
  if (!valid(r)) return alert("তথ্য যাচাই করুন। দুই স্টেশন আলাদা হতে হবে।");
  clearFilters();
  r.history = historyOf(rows.find((x) => x.id === edit) || {});
  if (r.history.at(-1)?.status !== r.status)
    r.history.push({ time: new Date().toISOString(), status: r.status });
  if (save([r, ...rows.filter((x) => x.id !== r.id)])) form.reset();
};
function node(tag, txt) {
  const el = document.createElement(tag);
  el.textContent = txt;
  return el;
}
function button(label, fn) {
  const el = node("button", label);
  el.onclick = fn;
  return el;
}
function render() {
  const word = $("#query").value.toLowerCase().trim(),
    status = $("#filter").value;
  passengers();
  const start = $("#from").value,
    end = $("#to").value;
  const visible = rows.filter(
    (r) =>
      (!start || r.day >= start) &&
      (!end || r.day <= end) &&
      (!status || status === r.status) &&
      fields.some((k) => r[k].toLowerCase().includes(word)),
  );
  const fare =
    visible
      .filter((r) => r.status !== "বাতিল")
      .reduce((sum, r) => sum + Math.round(Number(r.fare) * 100), 0) / 100;
  $("#summary").textContent =
    start && end && start > end
      ? "তারিখের ক্রম ঠিক করুন।"
      : visible.length +
        " / " +
        rows.length +
        "টি রেকর্ড • বাতিল বাদে মোট ভাড়া ₹" +
        fare.toFixed(2);
  $("#csv").disabled = !visible.length;
  $("#csv").onclick = () => report(visible);
  const list = $("#list");
  list.replaceChildren();
  if (!visible.length)
    list.append(
      node(
        "p",
        rows.length
          ? "কোনও মিল পাওয়া যায়নি।"
          : "প্রথম যাত্রা সেভ করলে এখানে দেখা যাবে।",
      ),
    );
  for (const r of visible) {
    const card = node("article", ""),
      head = node("div", ""),
      actions = node("footer", "");
    const title = r.origin + " → " + r.dest;
    head.className = "row";
    head.append(node("h2", title), node("b", r.status));
    const details = [
      r.day,
      r.train,
      r.coach,
      r.quota,
      r.pnr && "PNR " + r.pnr,
      r.fare && "₹" + r.fare,
    ]
      .filter(Boolean)
      .join("  •  ");
    actions.append(
      button("বিবরণ / প্রিন্ট", () => {
        $("pre").textContent = [
          title,
          r.status,
          details,
          r.people,
          r.notes,
        ].join("\n\n");
        modal.showModal();
      }),
      button("এডিট", () => {
        edit = r.id;
        for (const k of fields) form.elements[k].value = r[k];
        $("#heading").textContent = "যাত্রা পরিবর্তন";
        form.scrollIntoView();
      }),
      button("মুছুন", () => {
        if (
          confirm(title + " রেকর্ড মুছবেন?") &&
          save(rows.filter((x) => x.id !== r.id)) &&
          edit === r.id
        )
          form.reset();
      }),
    );
    actions.append(
      button("কপি", () => copyTrip(r)),
      button("ইতিহাস", () => {
        $("pre").textContent =
          title +
          "\n" +
          (historyOf(r)
            .map(
              (e) =>
                new Date(e.time).toLocaleString("bn-IN") + " • " + e.status,
            )
            .join("\n") || "আগের পরিবর্তনের সময় সংরক্ষিত নেই।");
        modal.showModal();
      }),
    );
    actions.append(button("IRCTC / CAPTCHA", () => showGuide(r)));
    card.append(head, node("p", details), node("div", r.people), actions);
    list.append(card);
  }
}
$("#query").oninput = $("#filter").onchange = render;
$("#close").onclick = () => modal.close();
$("#print").onclick = () => window.print();
$("#backup").onclick = () => {
  const a = node("a", "");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(rows)], { type: "application/json" }),
  );
  a.download = "NEO-" + Date.now() + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
};
$("#restore").onclick = () => $("#upload").click();
$("#upload").onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  if (!file) return;
  try {
    if (file.size > 5000000) throw Error();
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data) || !data.every(valid)) throw Error();
    const ids = new Set(rows.map((r) => r.id)),
      add = [];
    for (const r of data)
      if (!ids.has(r.id)) {
        add.push({
          ...Object.fromEntries(["id", ...fields].map((k) => [k, r[k]])),
          history: historyOf(r),
        });
        ids.add(r.id);
      }
    if (!add.length) return alert("নতুন রেকর্ড নেই।");
    if (
      confirm(add.length + "টি নতুন রেকর্ড যোগ করবেন? পুরনো রেকর্ড বদলাবে না।")
    ) {
      clearFilters();
      save([...add, ...rows]);
    }
  } catch {
    alert("সঠিক NEO JSON দিন (সর্বোচ্চ ৫ MB)।");
  }
};
render();
function showGuide(record) {
  $("#route").textContent = record
    ? [
        record.origin + " → " + record.dest,
        record.day,
        record.train,
        record.coach,
        record.quota,
      ]
        .filter(Boolean)
        .join(" • ")
    : "";
  $("#hint").textContent = "NEO আপনার CAPTCHA বা OTP পড়ে না।";
  $("#manual").showModal();
}
$("#guide").onclick = () => showGuide(null);
$("#official").onclick = () => {
  $("#hint").textContent =
    "বুকিং হলে IRCTC-তে ফল দেখে খাতায় ফিরে নিজে PNR ও অবস্থা আপডেট করুন।";
};
$("#return").onclick = () => $("#manual").close();

function passengers() {
  const names = new Set(
    rows
      .flatMap((r) => r.people.split("\n"))
      .map((s) => s.trim())
      .filter(Boolean),
  );
  $("#saved").replaceChildren(
    new Option("আগের যাত্রী বাছুন", ""),
    ...[...names].sort().map((n) => new Option(n, n)),
  );
  $("#addPerson").disabled = !names.size;
}
$("#addPerson").onclick = () => {
  const entry = $("#saved").value,
    area = form.elements.people;
  if (
    !entry ||
    area.value
      .split("\n")
      .map((x) => x.trim())
      .includes(entry)
  )
    return;
  area.value = [area.value.trim(), entry].filter(Boolean).join("\n");
  area.focus();
};
function copyTrip(r) {
  if (
    fields.some(
      (k) => form.elements[k].tagName !== "SELECT" && form.elements[k].value,
    ) &&
    !confirm("বর্তমান ফর্ম সরিয়ে নতুন খসড়া খুলবেন?")
  )
    return;
  form.reset();
  for (const k of ["origin", "dest", "train", "people", "coach", "quota"])
    form.elements[k].value = r[k];
  form.scrollIntoView();
  form.elements.day.focus();
}
function historyOf(r) {
  return (r.history || []).map((e) => ({ time: e.time, status: e.status }));
}
function checkHistory(r) {
  return (
    r.history === undefined ||
    (Array.isArray(r.history) &&
      r.history.every(
        (e) =>
          e &&
          typeof e.time === "string" &&
          Number.isFinite(Date.parse(e.time)) &&
          [...form.elements.status.options].some((o) => o.value === e.status),
      ))
  );
}
function report(data) {
  const cell = (value) => {
    const safe = /^[\s\u0000-\u001f]*[=+@-]/.test(value) ? "'" + value : value;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const csv = [fields, ...data.map((r) => fields.map((k) => r[k]))]
    .map((line) => line.map(cell).join(","))
    .join("\r\n");
  const a = node("a", "");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "journeys-" + Date.now() + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
$("#from").onchange = $("#to").onchange = render;
$("#clear").onclick = () => {
  clearFilters();
  render();
};
