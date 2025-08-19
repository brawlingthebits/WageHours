(function () {
  const { convertPrice, computeHours, getHourlyWage, MIN_WAGES, FALLBACK_RATES } = window.__WAGE_APP__;
  const out = document.getElementById("out");
  let passed = 0, failed = 0;

  function log(ok, msg) {
    const p = document.createElement("p");
    p.textContent = (ok ? "✓ " : "✗ ") + msg;
    p.className = ok ? "ok" : "fail";
    out.appendChild(p);
    ok ? passed++ : failed++;
  }

  function approx(a, b, eps = 1e-9) {
    return Math.abs(a - b) <= eps;
  }

  try {
    // convertPrice
    const r = { ...FALLBACK_RATES };
    log(approx(convertPrice(100, "USD", "USD", r), 100), "USD→USD keeps value");
    log(approx(convertPrice(100, "USD", "BRL", r), 100 * r.BRL), "USD→BRL uses rate");
    log(approx(convertPrice(100, "BRL", "USD", r), 100 / r.BRL), "BRL→USD inverse rate");
    log(approx(convertPrice(100, "USD", "CAD", r), 100 * r.CAD), "USD→CAD uses rate");
    log(approx(convertPrice(100, "CAD", "USD", r), 100 / r.CAD), "CAD→USD inverse rate");
    log(approx(convertPrice(100, "BRL", "CAD", r), (100 / r.BRL) * r.CAD), "BRL→CAD via USD");
    log(approx(convertPrice(100, "CAD", "BRL", r), (100 / r.CAD) * r.BRL), "CAD→BRL via USD");

    // computeHours
    log(approx(computeHours(94.9, 9.49), 10), "Hours = price / hourly");

    // getHourlyWage
    log(approx(getHourlyWage("Brazil"), MIN_WAGES.Brazil.hourly), "Brazil hourly ok");
    log(approx(getHourlyWage("USA", "California"), MIN_WAGES.USA.California.hourly), "USA region hourly ok");

  } catch (e) {
    log(false, `Unexpected error: ${e.message}`);
  }

  const summary = document.createElement("p");
  summary.innerHTML = `<strong>Passed:</strong> ${passed} — <strong>Failed:</strong> ${failed}`;
  out.appendChild(summary);
})();
