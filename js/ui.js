import { versesData, apologeticsData, templatesData, themesData } from "./data.js";
import { renderCanvas, downloadCanvas, shareCanvas } from "./render.js";
import { saveState, loadState, clearState } from "./storage.js";

export function initUI() {
  // État initial de l'application
  const defaultState = {
    verse: versesData[0].text,
    reference: versesData[0].reference,
    message: "Que cette Parole illumine votre journée !",
    theme: "classic",
    fontSize: 38,
    align: "center",
    bg: "gradient"
  };

  let currentState = loadState() || defaultState;

  // Éléments DOM
  const navButtons = document.querySelectorAll(".app-nav button");
  const pages = document.querySelectorAll(".page");
  const statusMsg = document.getElementById("status-msg");

  const textVerse = document.getElementById("text-verse");
  const textReference = document.getElementById("text-reference");
  const textMessage = document.getElementById("text-message");
  const themeSelect = document.getElementById("theme-select");
  const fontSizeInput = document.getElementById("font-size");
  const alignSelect = document.getElementById("align-select");
  const bgSelect = document.getElementById("bg-select");
  const canvasPreviewContainer = document.getElementById("canvas-preview");

  const homeVerseDay = document.getElementById("home-verse-day");
  const homeStart = document.getElementById("home-start");
  const btnRandom = document.getElementById("btn-random");

  const verseSearch = document.getElementById("verse-search");
  const verseCategory = document.getElementById("verse-category");
  const verseList = document.getElementById("verse-list");

  const apoloFilter = document.getElementById("apolo-filter");
  const apoloList = document.getElementById("apolo-list");
  const templateList = document.getElementById("template-list");

  const btnDownload = document.getElementById("btn-download");
  const btnShare = document.getElementById("btn-share");
  const btnCopy = document.getElementById("btn-copy");
  const btnReset = document.getElementById("btn-reset");

  // Création du canvas d'aperçu
  const previewCanvas = document.createElement("canvas");
  canvasPreviewContainer.appendChild(previewCanvas);

  function showStatus(msg) {
    statusMsg.textContent = msg;
    setTimeout(() => {
      if (statusMsg.textContent === msg) {
        statusMsg.textContent = "Application prête.";
      }
    }, 4000);
  }

  function switchPage(targetId) {
    navButtons.forEach(btn => {
      if (btn.id === targetId) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    const pageMap = {
      "nav-accueil": "page-accueil",
      "nav-studio": "page-studio",
      "nav-versets": "page-versets",
      "nav-apologetique": "page-apologetique",
      "nav-modeles": "page-modeles",
      "nav-guide": "page-guide"
    };

    const targetPageId = pageMap[targetId];
    pages.forEach(page => {
      if (page.id === targetPageId) {
        page.classList.add("active");
      } else {
        page.classList.remove("active");
      }
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navButtons.forEach(btn => {
    btn.addEventListener("click", () => switchPage(btn.id));
  });

  function updateCanvas() {
    renderCanvas(previewCanvas, currentState);
    saveState(currentState);
  }

  function syncInputsToState() {
    textVerse.value = currentState.verse;
    textReference.value = currentState.reference;
    textMessage.value = currentState.message;
    themeSelect.value = currentState.theme;
    fontSizeInput.value = currentState.fontSize;
    alignSelect.value = currentState.align;
    bgSelect.value = currentState.bg;
    updateCanvas();
  }

  // Écouteurs de modification
  textVerse.addEventListener("input", (e) => { currentState.verse = e.target.value; updateCanvas(); });
  textReference.addEventListener("input", (e) => { currentState.reference = e.target.value; updateCanvas(); });
  textMessage.addEventListener("input", (e) => { currentState.message = e.target.value; updateCanvas(); });
  themeSelect.addEventListener("change", (e) => { currentState.theme = e.target.value; updateCanvas(); });
  fontSizeInput.addEventListener("input", (e) => { currentState.fontSize = e.target.value; updateCanvas(); });
  alignSelect.addEventListener("change", (e) => { currentState.align = e.target.value; updateCanvas(); });
  bgSelect.addEventListener("change", (e) => { currentState.bg = e.target.value; updateCanvas(); });

  // Accueil : Verset du jour (basé sur la date du jour)
  function initHome() {
    const dayIndex = new Date().getDate() % versesData.length;
    const verseOfTheDay = versesData[dayIndex];
    homeVerseDay.innerHTML = `
      <p><strong>« ${verseOfTheDay.text} »</strong></p>
      <p class="item-meta">— ${verseOfTheDay.reference} (${verseOfTheDay.category})</p>
    `;

    homeStart.addEventListener("click", () => {
      currentState.verse = verseOfTheDay.text;
      currentState.reference = verseOfTheDay.reference;
      syncInputsToState();
      switchPage("nav-studio");
      showStatus("Verset chargé dans le Studio.");
    });

    btnRandom.addEventListener("click", () => {
      const rand = versesData[Math.floor(Math.random() * versesData.length)];
      currentState.verse = rand.text;
      currentState.reference = rand.reference;
      syncInputsToState();
      showStatus(`Inspiration : ${rand.reference}`);
      // Mettre à jour l'affichage accueil aussi
      homeVerseDay.innerHTML = `
        <p><strong>« ${rand.text} »</strong></p>
        <p class="item-meta">— ${rand.reference} (${rand.category})</p>
      `;
    });
  }

  // Versets : Recherche et filtre
  function initVerses() {
    // Remplir les catégories
    const categories = [...new Set(versesData.map(v => v.category))];
    categories.forEach(cat => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      verseCategory.appendChild(opt);
    });

    function renderVerseList(filterText = "", category = "") {
      verseList.innerHTML = "";
      const normalizedFilter = filterText.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

      const filtered = versesData.filter(v => {
        const textNorm = v.text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const refNorm = v.reference.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const matchText = textNorm.includes(normalizedFilter) || refNorm.includes(normalizedFilter);
        const matchCat = category === "" || v.category === category;
        return matchText && matchCat;
      });

      if (filtered.length === 0) {
        verseList.innerHTML = `<li>Aucun verset trouvé.</li>`;
        return;
      }

      filtered.forEach(v => {
        const li = document.createElement("li");
        li.innerHTML = `
          <p><strong>« ${v.text} »</strong></p>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.5rem;">
            <span class="item-meta">— ${v.reference} (${v.category})</span>
            <button class="use-verse-btn" data-id="${v.id}">Utiliser</button>
          </div>
        `;
        verseList.appendChild(li);
      });

      verseList.querySelectorAll(".use-verse-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
          const id = parseInt(e.target.getAttribute("data-id"), 10);
          const vObj = versesData.find(item => item.id === id);
          if (vObj) {
            currentState.verse = vObj.text;
            currentState.reference = vObj.reference;
            syncInputsToState();
            switchPage("nav-studio");
            showStatus(`Verset ${vObj.reference} chargé.`);
          }
        });
      });
    }

    verseSearch.addEventListener("input", (e) => {
      renderVerseList(e.target.value, verseCategory.value);
    });

    verseCategory.addEventListener("change", (e) => {
      renderVerseList(verseSearch.value, e.target.value);
    });

    renderVerseList();
  }

  // Apologétique : Filtre et liste
  function initApologetics() {
    const themes = [...new Set(apologeticsData.map(a => a.theme))];
    themes.forEach(th => {
      const opt = document.createElement("option");
      opt.value = th;
      opt.textContent = th;
      apoloFilter.appendChild(opt);
    });

    function renderApoloList(themeFilter = "") {
      apoloList.innerHTML = "";
      const filtered = apologeticsData.filter(a => themeFilter === "" || a.theme === themeFilter);

      filtered.forEach(a => {
        const li = document.createElement("li");
        li.innerHTML = `
          <h3>${a.question}</h3>
          <p>${a.answer}</p>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.5rem;">
            <span class="item-meta">Thème : ${a.theme}</span>
            <button class="use-apolo-btn" data-id="${a.id}">Utiliser la réponse</button>
          </div>
        `;
        apoloList.appendChild(li);
      });

      apoloList.querySelectorAll(".use-apolo-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
          const id = parseInt(e.target.getAttribute("data-id"), 10);
          const aObj = apologeticsData.find(item => item.id === id);
          if (aObj) {
            currentState.verse = aObj.question;
            currentState.reference = `Apologétique — ${aObj.theme}`;
            currentState.message = aObj.answer;
            syncInputsToState();
            switchPage("nav-studio");
            showStatus("Question/réponse apologétique chargée dans le Studio.");
          }
        });
      });
    }

    apoloFilter.addEventListener("change", (e) => {
      renderApoloList(e.target.value);
    });

    renderApoloList();
  }

  // Modèles instantanés
  function initTemplates() {
    templateList.innerHTML = "";
    templatesData.forEach(t => {
      const li = document.createElement("li");
      li.innerHTML = `
        <h3>${t.name}</h3>
        <p><strong>« ${t.verse} »</strong></p>
        <span class="item-meta">${t.reference}</span>
        <button class="apply-template-btn" data-id="${t.id}">Appliquer ce modèle</button>
      `;
      templateList.appendChild(li);
    });

    templateList.querySelectorAll(".apply-template-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.getAttribute("data-id");
        const tObj = templatesData.find(item => item.id === id);
        if (tObj) {
          currentState.theme = tObj.theme;
          currentState.verse = tObj.verse;
          currentState.reference = tObj.reference;
          currentState.message = tObj.message;
          syncInputsToState();
          switchPage("nav-studio");
          showStatus(`Modèle « ${tObj.name} » appliqué.`);
        }
      });
    });
  }

  // Actions de téléchargement et partage
  btnDownload.addEventListener("click", () => {
    downloadCanvas(previewCanvas, `colporteur-${Date.now()}.png`);
    showStatus("Téléchargement du PNG démarré.");
  });

  btnShare.addEventListener("click", async () => {
    const shared = await shareCanvas(previewCanvas, currentState);
    if (shared) {
      showStatus("Visuel partagé avec succès !");
    } else {
      downloadCanvas(previewCanvas, `colporteur-${Date.now()}.png`);
      showStatus("Partage natif non disponible : PNG téléchargé à la place.");
    }
  });

  btnCopy.addEventListener("click", () => {
    const textToCopy = `« ${currentState.verse} »\n${currentState.reference}\n\n${currentState.message}\n\n(Généré via Colporteur Numérique)`;
    navigator.clipboard.writeText(textToCopy).then(() => {
      showStatus("Texte copié dans le presse-papiers !");
    }).catch(() => {
      showStatus("Erreur lors de la copie du texte.");
    });
  });

  btnReset.addEventListener("click", () => {
    if (window.confirm("Voulez-vous réinitialiser le brouillon et les réglages par défaut ?")) {
      clearState();
      currentState = { ...defaultState };
      syncInputsToState();
      showStatus("Brouillon réinitialisé.");
    }
  });

  // Initialisation globale
  syncInputsToState();
  initHome();
  initVerses();
  initApologetics();
  initTemplates();
}
