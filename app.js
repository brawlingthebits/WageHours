/* ========= i18n ========= */
const I18N = {
  en: {
    title: "Price per Minimum Wage Hour",
    subtitle: "🇧🇷 🇺🇸 🇨🇦 Convert price → hours of minimum wage",
    "label.price": "Product price",
    "label.currency": "Currency",
    "label.country": "Country",
    "label.region": "Region/State",
    "option.select": "Select…",
    "option.brl": "BRL — Brazilian Real 🇧🇷",
    "option.usd": "USD — US Dollar 🇺🇸",
    "option.cad": "CAD — Canadian Dollar 🇨🇦",
    "country.brazil": "Brazil 🇧🇷",
    "country.usa": "USA 🇺🇸",
    "country.canada": "Canada 🇨🇦",
    "btn.calculate": "Calculate",
    err_price: "Enter a valid price greater than 0.",
    err_currency: "Select a currency.",
    result: ({ hours, country, region, prettyInput, prettyLocal }) =>
      `This product equals <strong>${hours.toFixed(2)}h</strong> of minimum wage in <strong>${country}${region ? ` (${region})` : ""}</strong>. (${prettyInput} ≈ ${prettyLocal})`,
    rateNote: ({ BRL, CAD, live }) =>
      `Rates: 1 USD = ${BRL.toFixed(4)} BRL, ${CAD.toFixed(4)} CAD — ${live ? "fetched live" : "fallback (API unavailable)"}`
  },
  pt: {
    title: "Preço por Hora de Salário Mínimo",
    subtitle: "🇧🇷 🇺🇸 🇨🇦 Converta preço → horas de salário mínimo",
    "label.price": "Preço do produto",
    "label.currency": "Moeda",
    "label.country": "País",
    "label.region": "Região/Estado",
    "option.select": "Selecione…",
    "option.brl": "BRL — Real Brasileiro 🇧🇷",
    "option.usd": "USD — Dólar dos EUA 🇺🇸",
    "option.cad": "CAD — Dólar Canadense 🇨🇦",
    "country.brazil": "Brasil 🇧🇷",
    "country.usa": "EUA 🇺🇸",
    "country.canada": "Canadá 🇨🇦",
    "btn.calculate": "Calcular",
    err_price: "Informe um preço válido maior que 0.",
    err_currency: "Selecione uma moeda.",
    result: ({ hours, country, region, prettyInput, prettyLocal }) =>
      `Este produto equivale a <strong>${hours.toFixed(2)}h</strong> de salário mínimo em <strong>${country}${region ? ` (${region})` : ""}</strong>. (${prettyInput} ≈ ${prettyLocal})`,
    rateNote: ({ BRL, CAD, live }) =>
      `Câmbio: 1 USD = ${BRL.toFixed(4)} BRL, ${CAD.toFixed(4)} CAD — ${live ? "ao vivo" : "fallback (API indisponível)"}`
  }
};

let LANG = "en";

function setLang(lang) {
  LANG = (lang === "pt" || lang === "en") ? lang : "en";
  document.documentElement.setAttribute("lang", LANG);
  try { localStorage.setItem("wagehours_lang", LANG); } catch {}
  applyI18n();
}

function t(key) {
  return I18N[LANG][key] || I18N.en[key] || key;
}

function applyI18n() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    el.textContent = t(key);
  });
  const btn = document.getElementById("calculate");
  if (btn) btn.textContent = t("btn.calculate");
}

/* ========= Data ========= */
const MIN_WAGES = Object.freeze({
  Brazil: { hourly: 1518 / (40 * 4), symbol: "R$" }, // ≈ 9.49/h
  USA: {
    Federal: { hourly: 7.25, symbol: "$" },
    California: { hourly: 16.5, symbol: "$" },
    "District of Columbia": { hourly: 17.5, symbol: "$" },
    "New York": { hourly: 16.5, symbol: "$" }
  },
  Canada: {
    Federal: { hourly: 17.75, symbol: "C$" },
    Ontario: { hourly: 17.2, symbol: "C$" },
    "British Columbia": { hourly: 17.85, symbol: "C$" },
    Quebec: { hourly: 16.1, symbol: "C$" },
    Nunavut: { hourly: 19.0, symbol: "C$" }
  }
});

// Fallback: USD base => BRL, CAD
const FALLBACK_RATES = Object.freeze({
  BRL: 5.4379,
  CAD: 1.37
});

/* ========= Pure helpers ========= */

/** Get hourly wage (number) for a country/region */
function getHourlyWage(country, region = "Federal") {
  if (country === "Brazil") return MIN_WAGES.Brazil.hourly;
  if (country === "USA") return MIN_WAGES.USA[region].hourly;
  if (country === "Canada") return MIN_WAGES.Canada[region].hourly;
  throw new Error("Unsupported country");
}

/** Get currency symbol for a country/region */
function getSymbol(country, region = "Federal") {
  if (country === "Brazil") return MIN_WAGES.Brazil.symbol;
  if (country === "USA") return MIN_WAGES.USA[region].symbol;
  if (country === "Canada") return MIN_WAGES.Canada[region].symbol;
  return "";
}

/** Formats a number in a currency code using Intl */
function formatMoney(value, currencyCode) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: currencyCode }).format(value);
  } catch {
    return `${currencyCode} ${value.toFixed(2)}`;
  }
}

/** Convert an input price in (BRL|USD|CAD) to target currency code (BRL|USD|CAD) using rates */
function convertPrice(amount, fromCode, toCode, rates) {
  if (fromCode === toCode) return amount;
  // rates are quoted as 1 USD = X BRL, 1 USD = Y CAD
  const usd = (fromCode === "USD")
    ? amount
    : (fromCode === "BRL")
      ? amount / rates.BRL
      : amount / rates.CAD; // from CAD to USD

  return (toCode === "USD")
    ? usd
    : (toCode === "BRL")
      ? usd * rates.BRL
      : usd * rates.CAD; // to CAD
}

/** Business rule: hours needed = localPrice / localHourlyWage */
function computeHours(localPrice, hourlyWage) {
  return localPrice / hourlyWage;
}

/* ========= Exchange rates ========= */
async function fetchRates() {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", { cache: "no-store" });
    const data = await res.json();
    if (data && data.result === "success" && data.rates?.BRL && data.rates?.CAD) {
      return { BRL: data.rates.BRL, CAD: data.rates.CAD, source: "live" };
    }
  } catch (_) {}
  return { ...FALLBACK_RATES, source: "fallback" };
}

/* ========= DOM wiring ========= */
const els = {
  body: document.body,
  form: document.getElementById("form"),
  price: document.getElementById("price"),
  currency: document.getElementById("currency"),
  country: document.getElementById("country"),
  regionWrap: document.getElementById("region-wrap"),
  region: document.getElementById("region"),
  result: document.getElementById("result-text"),
  rateNote: document.getElementById("rate-note"),
  priceErr: document.getElementById("price-error"),
  currErr: document.getElementById("currency-error"),
  lang: document.getElementById("lang"),
};

let RATES = { ...FALLBACK_RATES, source: "fallback" };

function setTheme(country) {
  els.body.classList.remove("app--bg--brazil", "app--bg--usa", "app--bg--canada");
  if (country === "USA") els.body.classList.add("app--bg--usa");
  else if (country === "Canada") els.body.classList.add("app--bg--canada");
  else els.body.classList.add("app--bg--brazil");
}

function fillRegions(country) {
  const regionsUSA = Object.keys(MIN_WAGES.USA);
  const regionsCA = Object.keys(MIN_WAGES.Canada);

  if (country === "USA" || country === "Canada") {
    const list = country === "USA" ? regionsUSA : regionsCA;
    els.region.innerHTML = "";
    for (const r of list) {
      const hourly = country === "USA" ? MIN_WAGES.USA[r].hourly : MIN_WAGES.Canada[r].hourly;
      const sym = getSymbol(country, r);
      const opt = document.createElement("option");
      opt.value = r;
      opt.textContent = `${r} (${sym}${hourly.toFixed(2)}/h)`;
      els.region.appendChild(opt);
    }
    els.regionWrap.classList.remove("field--hidden");
  } else {
    els.regionWrap.classList.add("field--hidden");
    els.region.innerHTML = "";
  }
}

async function init() {
  // idioma: localStorage → navegador → en
  const saved = (() => { try { return localStorage.getItem("wagehours_lang"); } catch { return null; } })();
  const fromNavigator = (navigator.language || "").toLowerCase().startsWith("pt") ? "pt" : "en";
  const initialLang = saved || fromNavigator || "en";
  els.lang.value = initialLang;
  setLang(initialLang); // aplica i18n e <html lang>

  setTheme(els.country.value);
  fillRegions(els.country.value);

  const live = await fetchRates();
  RATES = live;
  els.rateNote.textContent = I18N[LANG].rateNote({ BRL: live.BRL, CAD: live.CAD, live: live.source === "live" });
}

els.lang.addEventListener("change", (e) => {
  setLang(e.target.value);
  els.rateNote.textContent = I18N[LANG].rateNote({ BRL: RATES.BRL, CAD: RATES.CAD, live: RATES.source === "live" });
});

els.country.addEventListener("change", (e) => {
  const country = e.target.value;
  setTheme(country);
  fillRegions(country);
});

els.form.addEventListener("submit", (e) => {
  e.preventDefault();
  // Clear errors
  els.price.classList.remove("field__input--error");
  els.currency.classList.remove("field__input--error");
  els.priceErr.textContent = "";
  els.currErr.textContent = "";

  const price = Number(els.price.value);
  const fromCode = els.currency.value;
  const country = els.country.value;
  const region = els.region.value || "Federal";

  if (!price || price <= 0) {
    els.price.classList.add("field__input--error");
    els.priceErr.textContent = t("err_price");
    return;
  }
  if (!fromCode) {
    els.currency.classList.add("field__input--error");
    els.currErr.textContent = t("err_currency");
    return;
  }

  // Determine local currency code by country
  const localCode = country === "Brazil" ? "BRL" : country === "USA" ? "USD" : "CAD";
  const localPrice = convertPrice(price, fromCode, localCode, RATES);
  const hourly = getHourlyWage(country, region);
  const hours = computeHours(localPrice, hourly);

  const prettyLocal = formatMoney(localPrice, localCode);
  const prettyInput = formatMoney(price, fromCode);
  const extraRegion = (country === "Brazil") ? "" : region;

  // label do país já traduzida no <select>
  const countryLabel = els.country.options[els.country.selectedIndex].textContent.replace(/ 🇧🇷| 🇺🇸| 🇨🇦/g, "");

  els.result.innerHTML = I18N[LANG].result({
    hours,
    country: countryLabel,
    region: (country === "Brazil") ? "" : extraRegion,
    prettyInput,
    prettyLocal
  });
});

init();

/* ========= Expose for tests ========= */
window.__WAGE_APP__ = {
  getHourlyWage, getSymbol, formatMoney, convertPrice, computeHours, MIN_WAGES, FALLBACK_RATES
};
