export const page = /* html */ `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Is it PII or not?</title>
<style>
  :root {
    --bg: #fbf7f1; --card: #ffffff; --ink: #1d1b19; --muted: #7a736b;
    --line: #e8dfd3; --accent: #f6821f; --yes: #d92d20; --no: #12a150;
    --shadow: 0 1px 2px rgba(0,0,0,.04), 0 12px 40px rgba(60,40,10,.08);
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #14120f; --card: #1e1b17; --ink: #f4efe8; --muted: #9a9187;
      --line: #322d26; --shadow: 0 1px 2px rgba(0,0,0,.4), 0 12px 40px rgba(0,0,0,.4);
    }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px 16px;
    font: 16px/1.5 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    color: var(--ink);
    background: radial-gradient(900px 500px at 50% -10%, color-mix(in srgb, var(--accent) 18%, transparent), transparent), var(--bg);
  }
  main { width: 100%; max-width: 640px; }
  h1 { font-size: clamp(30px, 6vw, 44px); line-height: 1.05; margin: 0 0 8px; letter-spacing: -.03em; }
  h1 span { color: var(--accent); }
  .sub { color: var(--muted); margin: 0 0 24px; }
  form, .result { background: var(--card); border: 1px solid var(--line); border-radius: 20px; box-shadow: var(--shadow); padding: 20px; }
  label { display: block; font-weight: 600; font-size: 14px; margin-bottom: 8px; }
  textarea {
    width: 100%; min-height: 200px; resize: vertical; padding: 14px; border-radius: 14px;
    border: 1px solid var(--line); background: transparent; color: inherit; font: 15px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace;
    transition: border-color .15s, box-shadow .15s;
  }
  textarea:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 20%, transparent); }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 14px; flex-wrap: wrap; }
  .count { color: var(--muted); font-size: 13px; font-variant-numeric: tabular-nums; }
  .actions { display: flex; gap: 10px; align-items: center; }
  button, .file {
    font: inherit; font-weight: 600; border-radius: 12px; padding: 10px 18px; cursor: pointer; border: 1px solid var(--line);
    background: transparent; color: var(--ink); transition: transform .1s, opacity .15s;
  }
  button[type=submit] { background: var(--accent); border-color: var(--accent); color: #fff; }
  button:disabled { opacity: .55; cursor: wait; }
  button:active:not(:disabled) { transform: scale(.97); }
  .file input { display: none; }
  .result { margin-top: 16px; text-align: center; display: none; }
  .result.show { display: block; animation: pop .25s ease-out; }
  @keyframes pop { from { opacity: 0; transform: translateY(6px) scale(.98); } }
  .verdict { font-size: clamp(56px, 14vw, 96px); font-weight: 800; letter-spacing: -.04em; line-height: 1; margin: 4px 0; }
  .verdict.yes { color: var(--yes); } .verdict.no { color: var(--no); } .verdict.unsure { color: var(--muted); }
  .meter { height: 8px; border-radius: 99px; background: var(--line); overflow: hidden; margin: 16px auto 8px; max-width: 320px; }
  .meter i { display: block; height: 100%; background: var(--yes); width: 0; transition: width .5s ease; }
  .detail { color: var(--muted); font-size: 14px; margin: 0; }
  .err { color: var(--yes); }
  .found { text-align: left; margin-top: 18px; border-top: 1px solid var(--line); padding-top: 14px; display: none; }
  .found.show { display: block; }
  .found h3 { font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); margin: 14px 0 6px; }
  .found h3:first-child { margin-top: 0; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip { font: 14px ui-monospace, SFMono-Regular, Menlo, monospace; padding: 4px 10px; border-radius: 99px; background: color-mix(in srgb, var(--yes) 10%, transparent); border: 1px solid color-mix(in srgb, var(--yes) 30%, transparent); word-break: break-all; }
  .none { color: var(--muted); font-size: 14px; margin: 0; text-align: center; }
  footer { color: var(--muted); font-size: 13px; text-align: center; margin-top: 20px; }
  footer a { color: inherit; }
</style>
</head>
<body>
<main>
  <h1>Is it <span>PII</span> or not?</h1>
  <p class="sub">Paste some text. A Clef decision model on Workers AI says yes or no.</p>
  <form id="f">
    <label for="t">Your text</label>
    <textarea id="t" name="text" required maxlength="20000" placeholder="Hi, I'm Jane Doe, you can reach me at jane@example.com…"></textarea>
    <div class="row">
      <span class="count" id="c">0 / 20,000</span>
      <div class="actions">
        <label class="file">Upload .txt<input id="u" type="file" accept=".txt,.md,.csv,.json,.log,text/*" /></label>
        <button id="x" type="button">Extract PII</button>
        <button id="b" type="submit">Check</button>
      </div>
    </div>
  </form>
  <section class="result" id="r" aria-live="polite">
    <div class="verdict" id="v"></div>
    <div class="meter"><i id="m"></i></div>
    <p class="detail" id="d"></p>
    <div class="found" id="o"></div>
  </section>
  <footer>Text is sent to Workers AI for this one check and isn't stored.</footer>
</main>
<script>
  const $ = (id) => document.getElementById(id);
  const t = $("t"), count = () => $("c").textContent = t.value.length.toLocaleString() + " / 20,000";
  t.addEventListener("input", count);
  $("u").addEventListener("change", async (e) => {
    const file = e.target.files[0]; if (!file) return;
    t.value = (await file.text()).slice(0, 20000); count(); e.target.value = "";
  });
  $("f").addEventListener("submit", async (e) => {
    e.preventDefault();
    const b = $("b"), r = $("r"), v = $("v"), d = $("d"), m = $("m");
    $("o").className = "found"; $("o").textContent = "";
    b.disabled = true; b.textContent = "Checking…";
    try {
      const res = await fetch("/api/check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: t.value }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      r.classList.add("show");
      v.className = "verdict " + data.verdict;
      v.textContent = data.verdict === "unsure" ? "Unsure" : data.verdict === "yes" ? "Yes" : "No";
      m.style.width = Math.round(data.probability * 100) + "%";
      d.className = "detail";
      d.textContent = Math.round(data.probability * 100) + "% likely to contain PII";
    } catch (err) {
      r.classList.add("show"); v.className = "verdict unsure"; v.textContent = "Oops";
      m.style.width = "0"; d.className = "detail err"; d.textContent = err.message;
    } finally { b.disabled = false; b.textContent = "Check"; }
  });
  const LABELS = { names: "Names", emails: "Emails", phone_numbers: "Phone numbers", addresses: "Addresses", government_ids: "Government IDs", financial: "Financial", dates_of_birth: "Dates of birth", ip_addresses: "IP addresses" };
  $("x").addEventListener("click", async () => {
    if (!t.value.trim()) { t.focus(); return; }
    const x = $("x"), r = $("r"), v = $("v"), d = $("d"), o = $("o"), m = $("m");
    x.disabled = true; x.textContent = "Extracting…";
    try {
      const res = await fetch("/api/extract", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: t.value }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      r.classList.add("show"); o.textContent = ""; o.className = "found show";
      v.className = "verdict " + (data.findings.length ? "yes" : "no");
      v.textContent = data.findings.length ? data.findings.length + (data.findings.length === 1 ? " item" : " items") : "None";
      m.style.width = "0"; d.className = "detail";
      d.textContent = data.findings.length ? "of PII found in your text" : "No PII found in your text";
      const groups = {};
      data.findings.forEach((f) => (groups[f.category] = groups[f.category] || []).push(f.value));
      Object.keys(groups).forEach((k) => {
        const h = document.createElement("h3"); h.textContent = LABELS[k] || k; o.appendChild(h);
        const c = document.createElement("div"); c.className = "chips";
        groups[k].forEach((val) => { const s = document.createElement("span"); s.className = "chip"; s.textContent = val; c.appendChild(s); });
        o.appendChild(c);
      });
    } catch (err) {
      r.classList.add("show"); v.className = "verdict unsure"; v.textContent = "Oops";
      m.style.width = "0"; d.className = "detail err"; d.textContent = err.message;
    } finally { x.disabled = false; x.textContent = "Extract PII"; }
  });
</script>
</body>
</html>`;
