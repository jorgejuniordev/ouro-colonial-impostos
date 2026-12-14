// STN CTB governo geral 2025 (estimativa): R$ 4.127.232 mi · 32,40% do PIB
    const ARREC_2025 = 4.127232e12; // R$
    const POP_BR = 213e6;
    const AVG_TAX_PER_CAPITA = ARREC_2025 / POP_BR;
    const THEME_KEY = "ouro-theme";

    const state = {
      tons: 557,
      goldPerGram: 678,
      taxRate: 32.4,
      salary: 5000,
      extraTax: 8000,
      deps: 0,
      scenarioId: "remessas",
    };

    const el = (id) => document.getElementById(id);
    const themeToggle = el("themeToggle");

    function currentTheme() {
      return document.documentElement.getAttribute("data-theme") === "atlantic"
        ? "atlantic"
        : "imperio";
    }

    function applyTheme(theme) {
      const next = theme === "atlantic" ? "atlantic" : "imperio";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
      themeToggle.textContent = next === "imperio" ? "tema: império" : "tema: atlântico";
      themeToggle.title = next === "imperio"
        ? "Clique para voltar ao tema atlântico original"
        : "Clique para o verde Império";
    }

    applyTheme(currentTheme());
    themeToggle.addEventListener("click", () => {
      applyTheme(currentTheme() === "imperio" ? "atlantic" : "imperio");
    });

    function formatBRL(n, compact = true) {
      if (!Number.isFinite(n)) return "—";
      if (!compact) {
        return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
      }
      const abs = Math.abs(n);
      if (abs >= 1e12) return `R$ ${(n / 1e12).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} tri`;
      if (abs >= 1e9) return `R$ ${(n / 1e9).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} bi`;
      if (abs >= 1e6) return `R$ ${(n / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi`;
      return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
    }

    function formatNum(n, digits = 1) {
      return n.toLocaleString("pt-BR", { maximumFractionDigits: digits, minimumFractionDigits: digits });
    }

    // IRPF simplificado 2024/2025-ish (mensal), sem deduções complexas
    function estimateIRPFAnnual(monthlyGross, deps) {
      const dedPerDep = 189.59;
      const simplified = monthlyGross * 0.25; // desconto simplificado aproximado teto antigo spirit
      const depDed = deps * dedPerDep;
      const base = Math.max(0, monthlyGross - Math.min(simplified, 564.80) - depDed);

      const brackets = [
        { upTo: 2259.20, rate: 0, ded: 0 },
        { upTo: 2826.65, rate: 0.075, ded: 169.44 },
        { upTo: 3751.05, rate: 0.15, ded: 381.44 },
        { upTo: 4664.68, rate: 0.225, ded: 662.77 },
        { upTo: Infinity, rate: 0.275, ded: 896.00 },
      ];

      let tax = 0;
      for (const b of brackets) {
        if (base <= b.upTo) {
          tax = base * b.rate - b.ded;
          break;
        }
      }
      return Math.max(0, tax) * 12;
    }

    function compute() {
      const grams = state.tons * 1e6;
      const goldValue = grams * state.goldPerGram;
      const taxDue = goldValue * (state.taxRate / 100);
      const daysGold = (goldValue / ARREC_2025) * 365;
      const daysTax = (taxDue / ARREC_2025) * 365;
      const perCapita = goldValue / POP_BR;
      const monthsVsAvg = (perCapita / AVG_TAX_PER_CAPITA) * 12;

      const irpf = estimateIRPFAnnual(state.salary, state.deps);
      const annualPersonalTax = irpf + state.extraTax;
      const yearsToMatch = annualPersonalTax > 0 ? perCapita / annualPersonalTax : Infinity;

      return { goldValue, taxDue, daysGold, daysTax, perCapita, monthsVsAvg, irpf, annualPersonalTax, yearsToMatch };
    }

    function render() {
      const c = compute();

      el("goldLabel").textContent = `R$ ${formatNum(state.goldPerGram, 0)}`;
      el("taxLabel").textContent = `${formatNum(state.taxRate, 1)}%`;
      el("depLabel").textContent = String(state.deps);

      el("heroTax").textContent = formatBRL(c.taxDue);
      el("heroSub").textContent =
        `${state.tons.toLocaleString("pt-BR")} t × R$ ${formatNum(state.goldPerGram, 0)}/g × ${formatNum(state.taxRate, 1)}% = imposto hipotético. ` +
        `Isso equivale a ~${formatNum(c.daysTax, 0)} dias da arrecadação brasileira de 2025.`;

      el("mGold").textContent = formatBRL(c.goldValue);
      el("mGoldH").textContent = `${state.tons.toLocaleString("pt-BR")} toneladas ao preço de hoje`;
      el("mTaxDue").textContent = formatBRL(c.taxDue);
      el("mTaxDueH").textContent = `${formatNum(state.taxRate, 1)}% sobre o valor do ouro`;

      const max = ARREC_2025;
      el("barGold").style.width = `${Math.min(100, (c.goldValue / max) * 100)}%`;
      el("barTax").style.width = `${Math.min(100, (c.taxDue / max) * 100)}%`;
      el("barGoldVal").textContent = formatBRL(c.goldValue);
      el("barTaxVal").textContent = formatBRL(c.taxDue);

      el("eqDays").textContent = `${formatNum(c.daysGold, 0)} dias`;
      el("eqTaxDays").textContent = `${formatNum(c.daysTax, 0)} dias`;
      el("eqPerCapita").textContent = formatBRL(c.perCapita, false);
      el("eqVsAvgTax").textContent = `${formatNum(c.monthsVsAvg, 1)} meses`;

      if (!Number.isFinite(c.yearsToMatch)) {
        el("personalYears").textContent = "∞";
        el("personalTxt").innerHTML = "Sem imposto pessoal estimado, a comparação não fecha.";
      } else {
        el("personalYears").textContent = `${formatNum(c.yearsToMatch, 1)} anos`;
        el("personalTxt").innerHTML =
          `Com ~<strong>${formatBRL(c.annualPersonalTax, false)}</strong>/ano de imposto estimado ` +
          `(IRPF ~${formatBRL(c.irpf, false)} + outros), ` +
          `você iguala o ouro per capita (<strong>${formatBRL(c.perCapita, false)}</strong>) em ` +
          `<strong>${formatNum(c.yearsToMatch, 1)} anos</strong>.`;
      }
    }

    document.querySelectorAll(".scenario").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".scenario").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.tons = Number(btn.dataset.tons);
        state.scenarioId = btn.dataset.id;
        render();
      });
    });

    el("goldPrice").addEventListener("input", (e) => {
      state.goldPerGram = Number(e.target.value);
      render();
    });
    el("taxRate").addEventListener("input", (e) => {
      state.taxRate = Number(e.target.value);
      render();
    });
    el("salary").addEventListener("input", (e) => {
      state.salary = Number(e.target.value) || 0;
      render();
    });
    el("extraTax").addEventListener("input", (e) => {
      state.extraTax = Number(e.target.value) || 0;
      render();
    });
    el("deps").addEventListener("input", (e) => {
      state.deps = Number(e.target.value);
      render();
    });

    el("shareBtn").addEventListener("click", async () => {
      const c = compute();
      const text =
        `Ouro & Imposto\n` +
        `Cenário: ${state.tons} t de ouro colonial\n` +
        `Valor hoje: ${formatBRL(c.goldValue)}\n` +
        `Imposto hipotético (${formatNum(state.taxRate, 1)}%): ${formatBRL(c.taxDue)}\n` +
        `= ~${formatNum(c.daysTax, 0)} dias da arrecadação BR 2025 (R$ 4,13 tri)\n` +
        `Per capita: ${formatBRL(c.perCapita, false)}`;
      try {
        await navigator.clipboard.writeText(text);
        el("shareBtn").textContent = "Copiado";
        setTimeout(() => { el("shareBtn").textContent = "Copiar resumo"; }, 1600);
      } catch {
        el("shareBtn").textContent = "Falhou — selecione o texto";
      }
    });

    render();
