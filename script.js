(function () {
  var pages = document.getElementById("pages");
  var weeks = document.getElementById("weeks");
  var pagesOut = document.getElementById("pages-out");
  var weeksOut = document.getElementById("weeks-out");
  var priceOut = document.getElementById("price");
  var breakdown = document.getElementById("breakdown");
  var pace = document.getElementById("pace");
  var toggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("nav");
  var form = document.getElementById("request-form");
  var success = document.getElementById("form-success");
  var reset = document.getElementById("form-reset");

  var BASE = 28000;
  var PER_PAGE = 9500;
  var FACTOR = {
    1: 1.45,
    2: 1.25,
    3: 1.12,
    4: 1,
    5: 0.96,
    6: 0.93,
    7: 0.9,
    8: 0.88,
  };

  function plural(n, one, few, many) {
    var n10 = n % 10;
    var n100 = n % 100;
    if (n10 === 1 && n100 !== 11) return one;
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
    return many;
  }

  function money(n) {
    return new Intl.NumberFormat("ru-RU").format(n) + "\u00a0₽";
  }

  function paintRange(input) {
    var min = Number(input.min);
    var max = Number(input.max);
    var val = Number(input.value);
    var pct = ((val - min) / (max - min)) * 100;
    input.style.setProperty("--pct", pct + "%");
  }

  function renderPrice() {
    var pageCount = Number(pages.value);
    var weekCount = Number(weeks.value);
    var factor = FACTOR[weekCount];
    var pagesCost = pageCount * PER_PAGE;
    var total = Math.round(((BASE + pagesCost) * factor) / 100) * 100;

    pagesOut.textContent = pageCount + " " + plural(pageCount, "страница", "страницы", "страниц");
    weeksOut.textContent = weekCount + " " + plural(weekCount, "неделя", "недели", "недель");
    priceOut.textContent = money(total);
    breakdown.innerHTML =
      "<li>" +
      money(BASE) +
      " база</li><li>+ " +
      money(pagesCost) +
      " за " +
      pageCount +
      " " +
      plural(pageCount, "страницу", "страницы", "страниц") +
      "</li><li>× " +
      factor.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) +
      " за срок</li>";

    if (weekCount < 4) pace.textContent = "Сжатый срок увеличивает стоимость.";
    else if (weekCount > 4) pace.textContent = "Спокойный срок немного снижает стоимость.";
    else pace.textContent = "Базовый темп работы.";

    paintRange(pages);
    paintRange(weeks);
  }

  pages.addEventListener("input", renderPrice);
  weeks.addEventListener("input", renderPrice);
  renderPrice();

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "Закрыть" : "Меню";
  }

  toggle.addEventListener("click", function () {
    setMenu(!nav.classList.contains("is-open"));
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      setMenu(false);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  var rules = {
    name: function (value) {
      var text = value.trim();
      if (text.length < 2 || text.length > 60) return "Имя: от 2 до 60 символов.";
      if (!/^[\p{L}][\p{L}\s'-]*$/u.test(text)) return "Используйте буквы, пробел или дефис.";
      return "";
    },
    email: function (value) {
      var text = value.trim();
      if (!text) return "Укажите почту, чтобы можно было ответить.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) return "Проверьте адрес: похоже, в нём ошибка.";
      return "";
    },
    phone: function (value) {
      var text = value.trim();
      if (!text) return "Укажите телефон.";
      if (!/^[+\d][\d\s()-]{8,}$/.test(text)) return "Телефон: цифры, пробелы, скобки или дефис.";
      var digits = text.replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 15) return "В номере должно быть от 10 до 15 цифр.";
      return "";
    },
    message: function (value) {
      var text = value.trim();
      if (text.length < 12) return "Опишите задачу хотя бы в 12 символах.";
      if (text.length > 800) return "Сообщение длиннее 800 символов.";
      return "";
    },
  };

  function setError(field, message) {
    var input = form.elements[field];
    var error = document.getElementById("error-" + field);
    error.textContent = message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
    input.classList.toggle("is-invalid", Boolean(message));
  }

  function validateField(field) {
    var message = rules[field](form.elements[field].value);
    setError(field, message);
    return !message;
  }

  Object.keys(rules).forEach(function (field) {
    var input = form.elements[field];
    input.addEventListener("blur", function () {
      validateField(field);
    });
    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") validateField(field);
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var fields = Object.keys(rules);
    var ok = true;
    fields.forEach(function (field) {
      if (!validateField(field)) ok = false;
    });
    if (!ok) {
      var first = form.querySelector("[aria-invalid='true']");
      if (first) first.focus();
      return;
    }
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  reset.addEventListener("click", function () {
    form.reset();
    Object.keys(rules).forEach(function (field) {
      setError(field, "");
    });
    success.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
})();