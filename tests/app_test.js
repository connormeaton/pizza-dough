// Quick checks for the pizza dough page (run: node tests/app_test.js)
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "app", "assets", "index.html"), "utf8");
const js = html.split("<script>")[1].split("</script>")[0];
const els = {};
const el = id => els[id] || (els[id] = { id, value: "", innerHTML: "", textContent: "", disabled: false,
  classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, contains(c) { return this._s.has(c); } } });
global.document = { getElementById: el };
global.localStorage = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; } };
let failures = 0;
const check = (label, ok) => { console.log(`${ok ? "ok  " : "FAIL"} ${label}`); if (!ok) failures++; };
eval(js + `
const rows = () => [...els.list.innerHTML.matchAll(/class="g">([\\d.]+)</g)].map(m => m[1]);
check("starts at 3 pizzas: 500 g flour, 325 g water, 12.5 g salt, 2.5 g yeast", pizzas === 3 && JSON.stringify(rows()) === '["500","325","12.5","2.5"]');
check("header shows 65% hydration", els.sub.textContent === "65% hydration");
setPizzas(6);
check("6 pizzas doubles everything", JSON.stringify(rows()) === '["1000","650","25","5"]');
setPizzas(1);
check("1 pizza: 167 g flour, 108 g water", JSON.stringify(rows().slice(0, 2)) === '["167","108"]' && els.nlabel.textContent === "pizza" && els.minus.disabled);
setPizzas(0); check("can't go below 1", pizzas === 1);
setPizzas(99); check("can't go above 30", pizzas === 30 && els.plus.disabled);
openSheet(); saveRatios(); check("saving unchanged ratios keeps exact flour (30 pizzas = 5000 g)", rows()[0] === "5000");
setPizzas(3); openSheet(); els.f_water.value = "70"; els.f_salt.value = "3"; saveRatios();
check("custom 70% / 3% salt", JSON.stringify(rows()) === '["500","350","15","2.5"]' && els.sub.textContent === "70% hydration");
openSheet(); els.f_yeast.value = ""; saveRatios(); check("blank field keeps the old value", rows()[3] === "2.5");
check("settings are saved", JSON.parse(localStorage.d.pizzadough_v1).ratios.water === 70);
resetRatios(); closeSheet(); check("reset restores 65%", els.sub.textContent === "65% hydration" && rows()[1] === "325");
check("back button closes the sheet", (openSheet(), handleBack()) === true && !els.sheet.classList.contains("open"));
`);
process.exit(failures ? 1 : 0);
