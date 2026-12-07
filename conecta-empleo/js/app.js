document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll(".nav-link");
  const views = document.querySelectorAll(".view");
  const toastEl = document.getElementById("toast");

  const showToast = (message) => {
    toastEl.textContent = message;
    toastEl.classList.remove("hidden");
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => {
      toastEl.classList.add("hidden");
    }, 3400);
  };

  const navigateTo = (route) => {
    views.forEach((view) => {
      view.classList.toggle("active", view.id === `view-${route}`);
    });
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.route === route);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  document.querySelectorAll("[data-route]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo(el.dataset.route);
    });
  });

  const initialSkills = ["Excel", "Gestión de proyectos", "Atención al cliente"];
  let userSkills = [...initialSkills];

  const sectorsData = [
    {
      id: "logistica",
      name: "Logística",
      compatibility: "Compatibilidad alta",
      percent: 84,
      salary: "S/ 3,200 – 4,500",
      modality: "Presencial",
      growth: "alto",
      selected: false,
      offers: [
        { title: "Analista de Operaciones Logísticas", company: "Andes Supply SAC", req: "Excel intermedio y coordinación de rutas", deadline: "Cierra en 3 días" },
        { title: "Coordinador Junior de Abastecimiento", company: "TransCargo Perú", req: "Gestión de proveedores y seguimiento", deadline: "Cierra en 5 días" }
      ]
    },
    {
      id: "marketing",
      name: "Marketing digital",
      compatibility: "Compatibilidad media",
      percent: 58,
      salary: "S/ 2,800 – 4,000",
      modality: "Híbrido",
      growth: "medio",
      selected: false,
      offers: [
        { title: "Asistente de Campañas y Fidelización", company: "Impulso Digital", req: "Atención al cliente y reportes básicos", deadline: "Cierra mañana" },
        { title: "Ejecutivo de Cuentas Junior", company: "Nexo Media", req: "Comunicación efectiva y gestión de cronogramas", deadline: "Cierra en 6 días" }
      ]
    }
  ];

  const skillsTagsEl = document.getElementById("skills-tags");
  const addSkillForm = document.getElementById("add-skill-form");
  const newSkillInput = document.getElementById("new-skill-input");
  const confirmAddSkillBtn = document.getElementById("confirm-add-skill");
  const sectorsListEl = document.getElementById("sectors-list");
  const inputSueldo = document.getElementById("input-sueldo");
  const inputModalidad = document.getElementById("input-modalidad");
  const btnRestablecer = document.getElementById("btn-restablecer");
  const btnCompararOfertas = document.getElementById("btn-comparar-ofertas");
  const compareDrawer = document.getElementById("compare-drawer");
  const compareContent = document.getElementById("compare-content");
  const closeCompareBtn = document.getElementById("close-compare");
  const sectorOffersModal = document.getElementById("sector-offers-modal");
  const sectorOffersTitle = document.getElementById("sector-offers-title");
  const sectorOffersList = document.getElementById("sector-offers-list");
  const closeSectorOffersBtn = document.getElementById("close-sector-offers");

  const renderSkills = () => {
    skillsTagsEl.innerHTML = "";
    userSkills.forEach((skill, idx) => {
      const chip = document.createElement("span");
      chip.className = "skill-chip";
      chip.innerHTML = `${skill} <button type="button" class="chip-remove" aria-label="Quitar ${skill}">×</button>`;
      chip.querySelector("button").addEventListener("click", () => {
        userSkills.splice(idx, 1);
        renderSkills();
        updateCompatibility();
      });
      skillsTagsEl.appendChild(chip);
    });

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "chip-add";
    addBtn.textContent = "+ Agregar";
    addBtn.addEventListener("click", () => {
      addSkillForm.classList.toggle("hidden");
      if (!addSkillForm.classList.contains("hidden")) {
        newSkillInput.focus();
      }
    });
    skillsTagsEl.appendChild(addBtn);
  };

  confirmAddSkillBtn.addEventListener("click", () => {
    const val = newSkillInput.value.trim();
    if (!val) return;
    userSkills.push(val);
    newSkillInput.value = "";
    addSkillForm.classList.add("hidden");
    renderSkills();
    updateCompatibility();
    showToast(`Habilidad "${val}" agregada a tu perfil.`);
  });

  const updateCompatibility = () => {
    const bonus = Math.max(0, (userSkills.length - 3) * 5);
    sectorsData.forEach((sec, index) => {
      const base = index === 0 ? 84 : 58;
      sec.percent = Math.min(98, base + bonus);
      sec.compatibility = sec.percent >= 75 ? "Compatibilidad alta" : "Compatibilidad media";
    });
    renderSectors();
  };

  const renderSectors = () => {
    sectorsListEl.innerHTML = "";
    sectorsData.forEach((sector) => {
      const card = document.createElement("article");
      card.className = "sector-card";
      card.innerHTML = `
        <div class="sector-top">
          <h3 class="sector-title">${sector.name}</h3>
          <span class="compat-label">${sector.compatibility}</span>
        </div>
        <div class="progress-track" role="progressbar" aria-valuenow="${sector.percent}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-fill" style="width: ${sector.percent}%"></div>
        </div>
        <p class="sector-meta">Sueldo: ${sector.salary} &middot; ${sector.modality} &middot; Crecimiento: ${sector.growth}</p>
        <div class="sector-actions">
          <button type="button" class="btn btn-outline btn-ver-ofertas">Ver ofertas</button>
          <label class="checkbox-label">
            <input type="checkbox" ${sector.selected ? "checked" : ""}>
            <span>Comparar</span>
          </label>
        </div>
      `;

      card.querySelector(".btn-ver-ofertas").addEventListener("click", () => {
        openSectorOffers(sector);
      });

      card.querySelector("input[type='checkbox']").addEventListener("change", (e) => {
        sector.selected = e.target.checked;
        showToast(sector.selected ? `${sector.name} marcado para comparar.` : `${sector.name} quitado de comparación.`);
      });

      sectorsListEl.appendChild(card);
    });
  };

  const openSectorOffers = (sector) => {
    sectorOffersTitle.textContent = `Ofertas compatibles en ${sector.name}`;
    sectorOffersList.innerHTML = "";
    sector.offers.forEach((offer) => {
      const item = document.createElement("div");
      item.className = "offer-item";
      item.innerHTML = `
        <div>
          <span class="deadline-badge">${offer.deadline}</span>
          <h3 style="margin-top: 0.55rem; font-size: 1.05rem;">${offer.title}</h3>
          <p style="font-size: 0.9rem; color: var(--text-muted);">${offer.company}</p>
          <p style="font-size: 0.88rem; margin-top: 0.45rem;"><strong>Requisito clave:</strong> ${offer.req}</p>
        </div>
        <button type="button" class="btn btn-accent btn-sm">Postular con 1 clic</button>
      `;
      item.querySelector("button").addEventListener("click", () => {
        addApplication(offer.title, offer.company, offer.deadline);
      });
      sectorOffersList.appendChild(item);
    });
    sectorOffersModal.classList.remove("hidden");
    sectorOffersModal.scrollIntoView({ behavior: "smooth" });
  };

  closeSectorOffersBtn.addEventListener("click", () => {
    sectorOffersModal.classList.add("hidden");
  });

  btnCompararOfertas.addEventListener("click", () => {
    const selected = sectorsData.filter((s) => s.selected);
    const itemsToCompare = selected.length > 0 ? selected : sectorsData;
    compareContent.innerHTML = `
      <table class="compare-table">
        <thead>
          <tr>
            <th>Sector</th>
            <th>Compatibilidad IA</th>
            <th>Sueldo estimado</th>
            <th>Modalidad</th>
            <th>Crecimiento</th>
          </tr>
        </thead>
        <tbody>
          ${itemsToCompare.map((s) => `
            <tr>
              <td><strong>${s.name}</strong></td>
              <td>${s.compatibility} (${s.percent}%)</td>
              <td>${s.salary}</td>
              <td>${s.modality}</td>
              <td>${s.growth}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
    compareDrawer.classList.remove("hidden");
    compareDrawer.scrollIntoView({ behavior: "smooth" });
  });

  closeCompareBtn.addEventListener("click", () => {
    compareDrawer.classList.add("hidden");
  });

  btnRestablecer.addEventListener("click", () => {
    userSkills = [...initialSkills];
    inputSueldo.value = "Sueldo mínimo: S/ 3,000";
    inputModalidad.value = "Modalidad: Presencial o híbrido";
    sectorsData.forEach((s) => { s.selected = false; });
    compareDrawer.classList.add("hidden");
    renderSkills();
    updateCompatibility();
    showToast("Criterios y habilidades restablecidos.");
  });

  const coursesData = [
    { id: "excel", title: "Excel intermedio", reason: "Lo piden 6 de tus 8 ofertas guardadas.", status: "pendiente" },
    { id: "sql", title: "Introducción a SQL", reason: "Lo piden 4 ofertas de tu carrera.", status: "pendiente" },
    { id: "comunicacion", title: "Comunicación efectiva", reason: "Aparece en 3 ofertas guardadas.", status: "pendiente" }
  ];

  const coursesGridEl = document.getElementById("courses-grid");
  const manualCourseForm = document.getElementById("manual-course-form");
  const manualCourseInput = document.getElementById("manual-course-input");
  const manualSearchFeedback = document.getElementById("manual-search-feedback");

  const renderCourses = () => {
    coursesGridEl.innerHTML = "";
    const visibleCourses = coursesData.filter((c) => c.status !== "descartado");

    if (visibleCourses.length === 0) {
      coursesGridEl.innerHTML = `<div class="panel" style="grid-column: 1 / -1;">Has descartado las sugerencias iniciales. Usa el buscador inferior para agregar cursos manualmente.</div>`;
      return;
    }

    visibleCourses.forEach((course) => {
      const card = document.createElement("article");
      card.className = `course-card ${course.status === "aceptado" ? "accepted" : ""}`;
      card.innerHTML = `
        <div>
          <h3 class="course-title">${course.title}</h3>
          <p class="course-reason">${course.reason}</p>
          ${course.status === "aceptado" ? `<span class="course-status-tag">Agregado a tu ruta</span>` : ""}
        </div>
        <div class="course-actions">
          <button type="button" class="btn btn-accent btn-accept">${course.status === "aceptado" ? "Aceptado" : "Aceptar"}</button>
          <button type="button" class="btn btn-outline btn-edit">Editar</button>
          <button type="button" class="text-action-btn btn-discard">Descartar</button>
        </div>
      `;

      card.querySelector(".btn-accept").addEventListener("click", () => {
        course.status = "aceptado";
        renderCourses();
        showToast(`"${course.title}" agregado a tu ruta de habilidades.`);
      });

      card.querySelector(".btn-edit").addEventListener("click", () => {
        const updated = prompt("Personaliza el nombre del curso o certificación:", course.title);
        if (updated && updated.trim()) {
          course.title = updated.trim();
          course.reason = "Personalizado por ti en tu ruta.";
          renderCourses();
          showToast("Curso actualizado.");
        }
      });

      card.querySelector(".btn-discard").addEventListener("click", () => {
        course.status = "descartado";
        renderCourses();
        showToast(`Sugerencia "${course.title}" descartada.`);
      });

      coursesGridEl.appendChild(card);
    });
  };

  manualCourseForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const query = manualCourseInput.value.trim();
    if (!query) return;
    coursesData.push({
      id: `custom-${Date.now()}`,
      title: query,
      reason: "Agregado desde tu búsqueda manual.",
      status: "aceptado"
    });
    manualSearchFeedback.textContent = `Curso "${query}" agregado directamente a tu ruta.`;
    manualSearchFeedback.classList.remove("hidden");
    manualCourseInput.value = "";
    renderCourses();
  });

  const applicationsData = [
    { title: "Practicante de Análisis Comercial", company: "Corporación Sol", status: "En revisión", deadline: "Cierra en 2 días" },
    { title: "Asistente de Operaciones Logísticas", company: "Andes Supply SAC", status: "Postulación enviada", deadline: "Cierra en 4 días" }
  ];

  const applicationsListEl = document.getElementById("applications-list");

  const addApplication = (title, company, deadline) => {
    const profileName = document.getElementById("profile-name").value.trim() || "Ana Torres Quispe";
    applicationsData.unshift({
      title,
      company,
      status: "Postulación enviada",
      deadline
    });
    renderApplications();
    showToast(`Postulación enviada con los datos de ${profileName}.`);
    navigateTo("postulaciones");
  };

  const renderApplications = () => {
    applicationsListEl.innerHTML = "";
    applicationsData.forEach((app) => {
      const card = document.createElement("article");
      card.className = "sector-card";
      card.innerHTML = `
        <div class="sector-top">
          <div>
            <h3 class="sector-title">${app.title}</h3>
            <p class="subtitle">${app.company}</p>
          </div>
          <div style="display: flex; gap: 0.65rem; align-items: center; flex-wrap: wrap;">
            <span class="deadline-badge">${app.deadline}</span>
            <span class="status-pill">${app.status}</span>
          </div>
        </div>
      `;
      applicationsListEl.appendChild(card);
    });
  };

  const btnMic = document.getElementById("btn-mic");
  const voiceStatusText = document.getElementById("voice-status-text");
  const waveformEl = document.getElementById("waveform");
  const heardNameText = document.getElementById("heard-name-text");
  const btnCorregir = document.getElementById("btn-corregir");
  const profileNameInput = document.getElementById("profile-name");
  const profileEmailInput = document.getElementById("profile-email");
  const btnConfirmarPerfil = document.getElementById("btn-confirmar-perfil");
  const btnPrefieroEscribir = document.getElementById("btn-prefiero-escribir");
  const perfilStepSubtitle = document.getElementById("perfil-step-subtitle");

  let isListening = false;

  btnMic.addEventListener("click", () => {
    isListening = !isListening;
    if (isListening) {
      btnMic.classList.add("listening");
      waveformEl.classList.add("active");
      voiceStatusText.textContent = "Escuchando... haz clic para detener";
      setTimeout(() => {
        if (!isListening) return;
        isListening = false;
        btnMic.classList.remove("listening");
        waveformEl.classList.remove("active");
        voiceStatusText.textContent = "Haz clic para hablar";
        const spokenName = profileNameInput.value.trim() || "Ana Torres Quispe";
        heardNameText.textContent = spokenName;
        profileNameInput.value = spokenName;
        showToast("Voz transcrita. Revisa y confirma antes de enviar.");
      }, 1800);
    } else {
      btnMic.classList.remove("listening");
      waveformEl.classList.remove("active");
      voiceStatusText.textContent = "Haz clic para hablar";
    }
  });

  profileNameInput.addEventListener("input", () => {
    heardNameText.textContent = profileNameInput.value || "—";
  });

  btnCorregir.addEventListener("click", () => {
    profileNameInput.focus();
    profileNameInput.select();
    showToast("Edita tu nombre directamente en el campo de la derecha.");
  });

  btnPrefieroEscribir.addEventListener("click", () => {
    profileNameInput.focus();
    showToast("Modo escritura activo: completa tus datos manualmente.");
  });

  btnConfirmarPerfil.addEventListener("click", () => {
    const nameVal = profileNameInput.value.trim();
    const emailVal = profileEmailInput.value.trim();
    if (!nameVal || !emailVal) {
      showToast("Completa tu nombre y correo antes de continuar.");
      return;
    }
    heardNameText.textContent = nameVal;
    perfilStepSubtitle.textContent = "Paso 2 de 3 · Datos guardados y listos para reutilizar en tus postulaciones.";
    showToast(`Perfil guardado para ${nameVal}. Tus datos se reutilizarán automáticamente.`);
  });

  renderSkills();
  renderSectors();
  renderCourses();
  renderApplications();
});
