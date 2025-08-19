# WageHours — Price per Minimum Wage

[English](#english) · [Português](#português)

---

## English

Convert a product price into **hours of minimum-wage work** in 🇧🇷 Brazil, 🇺🇸 USA, or 🇨🇦 Canada. Supports simple conversion between **BRL, USD, and CAD** using `open.er-api.com` (with local fallback).

> **Language:** English is the default. Use the top-right menu in the app to switch to Portuguese.

### How it works
1. Open `index.html`.
2. Enter **price** and choose **currency** (BRL, USD, CAD).
3. Select **country** (Brazil 🇧🇷, USA 🇺🇸, Canada 🇨🇦).
4. If USA/Canada, pick a **region/state**.
5. See the **required hours**. The app shows the exchange rates used.

### Data (reference)
- 🇧🇷 **Brazil (federal)**: BRL 1,518/month (2025) ≈ **BRL 9.49/h** (40h/week).
- 🇺🇸 **USA** (hourly): Federal **$7.25**, California **$16.50**, District of Columbia **$17.50**, New York **$16.50**.
- 🇨🇦 **Canada** (hourly): Federal **C$17.75**, Ontario **C$17.20**, British Columbia **C$17.85**, Quebec **C$16.10**, Nunavut **C$19.00**.

> ⚠️ Values can change. Update them in `app.js > MIN_WAGES`.

### Tests
Open `tests/test.html` in your browser.

### License
MIT © 2025

---

## Português

Converta o preço de um produto em **horas de trabalho no salário mínimo** em 🇧🇷 Brasil, 🇺🇸 EUA ou 🇨🇦 Canadá. Faz conversão entre **BRL, USD e CAD** usando `open.er-api.com` (com *fallback* local).

> **Idioma:** Inglês é o padrão. Use o menu no canto superior direito do app para alternar para Português.

### Como usar
1. Abra `index.html`.
2. Informe o **preço** e a **moeda** (BRL, USD, CAD).
3. Selecione o **país** (Brasil 🇧🇷, EUA 🇺🇸, Canadá 🇨🇦).
4. Se EUA/Canadá, escolha a **região/estado**.
5. Veja as **horas necessárias**. O app mostra as taxas de câmbio usadas.

### Dados (referência)
- 🇧🇷 **Brasil (federal)**: R$ 1.518/mês (2025) ≈ **R$ 9,49/h** (40h/semana).
- 🇺🇸 **EUA** (por hora): Federal **$7,25**, Califórnia **$16,50**, Distrito de Colúmbia **$17,50**, Nova York **$16,50**.
- 🇨🇦 **Canadá** (por hora): Federal **C$17,75**, Ontário **C$17,20**, Colúmbia Britânica **C$17,85**, Quebec **C$16,10**, Nunavut **C$19,00**.

> ⚠️ Estes valores podem variar. Atualize em `app.js > MIN_WAGES`.

### Testes
Abra `tests/test.html` no navegador.

### Licença
MIT © 2025

