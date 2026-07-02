(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const modes = {
    ege:
      "Для ученика, которому нужно увидеть систему: от княжеской Руси до XX века, через карты, культуру, причинность и письменную часть ЕГЭ.",
    retake:
      "Для пересдачи: быстро выделяем задания, которые реально поднимут балл, и собираем короткий маршрут по эпохам без лишних кругов.",
    oge:
      "Для ОГЭ: закрываем базу по периодам, учимся видеть логику событий и тренируем формат так, чтобы ученик не угадывал ответы.",
  };

  const eras = {
    rus: {
      year: "IX-XIII",
      title: "Княжеская Русь",
      text:
        "Собираем базовые процессы: центры власти, торговые пути, князей, культуру и карту.",
      list: ["хронология без провалов", "карта как опора ответа", "причины и последствия"],
    },
    empire: {
      year: "XVIII-XIX",
      title: "Империя",
      text:
        "Показываем, как реформы, войны, общественные движения и культура связываются в цельную линию.",
      list: ["реформы и противоречия", "войны и дипломатия", "культура по эпохам"],
    },
    soviet: {
      year: "1917-1991",
      title: "XX век",
      text:
        "Разбираем плотный материал через причины, развилки, документы, даты и последствия для заданий ЕГЭ.",
      list: ["революции и власть", "Великая Отечественная война", "перестройка и распад"],
    },
    exam: {
      year: "ЕГЭ",
      title: "Экзамен",
      text:
        "Переводим знания в баллы: тест, карта, культура, аргументация и письменный ответ по критериям.",
      list: ["тренировка формата", "разбор критериев", "контроль прогресса"],
    },
  };

  const method = {
    diagnostic:
      "Сначала фиксируем старт: факты, эпохи, карты, культура и письменные ответы. После этого план строится по реальным пробелам.",
    map:
      "Карты тренируются отдельно: границы, походы, регионы, центры и формулировки. Цель - перестать угадывать по силуэту.",
    culture:
      "Культура связывается с эпохами, авторами и памятниками. Визуальные опоры помогают быстро вспоминать контекст.",
    writing:
      "Письменная часть разбирается по критериям: конкретика, причинность, аргументы и структура ответа.",
  };

  const methodTitles = {
    diagnostic: "Диагностика",
    map: "Карты",
    culture: "Культура",
    writing: "Вторая часть",
  };

  const events = (window.epochLandingEvents = window.epochLandingEvents || []);
  const track = (event, payload = {}) => {
    events.push({ event, payload, timestamp: new Date().toISOString() });
  };

  document.querySelectorAll("[data-analytics-event]").forEach((element) => {
    element.addEventListener("click", () => track(element.dataset.analyticsEvent));
  });

  const heroText = document.getElementById("hero-text");
  document.querySelectorAll(".mode-switch button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".mode-switch button").forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      if (heroText) {
        heroText.textContent = modes[button.dataset.mode];
      }
      track("epoch_mode_change", { mode: button.dataset.mode });
    });
  });

  const eraYear = document.getElementById("era-year");
  const eraTitle = document.getElementById("era-title");
  const eraText = document.getElementById("era-text");
  const eraList = document.getElementById("era-list");
  const eraButtons = Array.from(document.querySelectorAll("[data-era]"));
  const eraPanels = Array.from(document.querySelectorAll("[data-era-panel]"));
  const eraKeys = eraButtons.map((button) => button.dataset.era);
  let eraIndex = 0;
  let eraTimer = null;

  function setEra(key, userInitiated) {
    const era = eras[key];
    if (!era) {
      return;
    }

    eraIndex = Math.max(0, eraKeys.indexOf(key));
    eraButtons.forEach((button) => {
      const active = button.dataset.era === key;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    eraPanels.forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.eraPanel === key);
    });

    if (eraYear) {
      eraYear.textContent = era.year;
    }
    if (eraTitle) {
      eraTitle.textContent = era.title;
    }
    if (eraText) {
      eraText.textContent = era.text;
    }
    if (eraList) {
      eraList.replaceChildren(
        ...era.list.map((item) => {
          const li = document.createElement("li");
          li.textContent = item;
          return li;
        })
      );
    }

    if (userInitiated) {
      track("epoch_era_change", { era: key });
    }
  }

  function startEraRotation() {
    if (reduceMotion.matches || eraTimer || eraKeys.length === 0) {
      return;
    }

    eraTimer = window.setInterval(() => {
      const nextIndex = (eraIndex + 1) % eraKeys.length;
      setEra(eraKeys[nextIndex], false);
    }, 5200);
  }

  function stopEraRotation() {
    if (eraTimer) {
      window.clearInterval(eraTimer);
      eraTimer = null;
    }
  }

  eraButtons.forEach((button) => {
    button.addEventListener("click", () => {
      stopEraRotation();
      setEra(button.dataset.era, true);
    });
  });

  reduceMotion.addEventListener("change", () => {
    stopEraRotation();
    startEraRotation();
  });

  setEra("rus", false);
  startEraRotation();

  const outputTitle = document.getElementById("method-output-title");
  const outputText = document.getElementById("method-output-text");
  document.querySelectorAll(".method-cell").forEach((cell) => {
    cell.addEventListener("click", () => {
      document.querySelectorAll(".method-cell").forEach((item) => item.classList.toggle("is-active", item === cell));
      const key = cell.dataset.cell;
      if (outputTitle) {
        outputTitle.textContent = methodTitles[key];
      }
      if (outputText) {
        outputText.textContent = method[key];
      }
      track("epoch_method_change", { cell: key });
    });
  });

  const form = document.getElementById("lead-form");
  const status = document.getElementById("form-status");

  function validate(field) {
    const ok = field.type === "checkbox" ? field.checked : Boolean(field.value.trim());
    field.setAttribute("aria-invalid", String(!ok));
    return ok;
  }

  if (form && status) {
    Array.from(form.elements).forEach((field) => {
      if (!field.name) {
        return;
      }
      field.addEventListener("input", () => validate(field));
      field.addEventListener("change", () => validate(field));
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const fields = Array.from(form.elements).filter((field) => field.name);
      const valid = fields.map(validate).every(Boolean);

      if (!valid) {
        const first = fields.find((field) => field.getAttribute("aria-invalid") === "true");
        if (first) {
          first.focus();
        }
        status.classList.remove("is-visible");
        status.textContent = "";
        track("epoch_form_error");
        return;
      }

      const data = Object.fromEntries(new FormData(form).entries());
      status.classList.add("is-visible");
      status.textContent = `${data.name}, заявка собрана: ${data.exam}. На реальном сайте здесь будет отправка в выбранный канал.`;
      form.reset();
      fields.forEach((field) => field.setAttribute("aria-invalid", "false"));
      track("epoch_form_success", { exam: data.exam });
    });
  }
})();
