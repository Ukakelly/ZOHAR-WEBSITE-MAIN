    (function () {
      "use strict";
      const $ = (selector, root) => (root || document).querySelector(selector);
      const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));
      const keys = { enquiries: "zohar_demo_enquiries", projects: "zohar_demo_projects", services: "zohar_demo_services" };
      const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
      const read = (key, fallback) => {
        try { const value = JSON.parse(localStorage.getItem(key)); return Array.isArray(value) ? value : fallback; }
        catch (error) { console.error("Could not read local prototype data:", error); return fallback; }
      };
      const write = (key, value) => {
        try { localStorage.setItem(key, JSON.stringify(value)); return true; }
        catch (error) { console.error("Could not save local prototype data:", error); showToast("Could not save data in this browser. Check storage availability."); return false; }
      };
      const getEnquiries = () => read(keys.enquiries, []);
      const getProjects = () => read(keys.projects, []);
      let toastTimer;
      $("#year").textContent = new Date().getFullYear();

      function applyServiceDescriptions() {
        try {
          const descriptions = JSON.parse(localStorage.getItem(keys.services));
          if (!Array.isArray(descriptions)) return;
          $$(".service-card p").forEach((paragraph, index) => {
            if (typeof descriptions[index] === "string") paragraph.textContent = descriptions[index];
          });
        } catch (error) { console.error("Could not read local service descriptions:", error); }
      }
      applyServiceDescriptions();

      function applyPortfolioProjects() {
        $$(".user-project").forEach((card) => card.remove());
        const projects = getProjects();
        projects.forEach((project) => {
          const card = document.createElement("article");
          card.className = "project-card user-project";
          card.dataset.category = project.category;
          card.innerHTML = '<div class="project-photo"><img src="' + esc(project.image || "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80") + '" alt="' + esc(project.title) + '" loading="lazy"><span class="demo-badge">Illustrative example</span></div><div class="project-body"><div class="project-meta"><span>' + esc(project.category) + '</span><span>' + esc(project.location) + '</span></div><h3>' + esc(project.title) + '</h3><p>' + esc(project.description) + '</p><div class="project-scope"><span>' + esc(project.status) + '</span></div></div>';
          $("#projectGrid").appendChild(card);
        });
      }
      applyPortfolioProjects();

      function showToast(message) {
        const toast = $("#toast"); toast.textContent = message; toast.classList.add("show");
        clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 4200);
      }
      function saveForm(form, type, statusElement) {
        const data = Object.fromEntries(new FormData(form).entries());
        delete data.document;
        const fileInput = type === "quote" ? $("#q-file") : type === "career" ? $("#c-file") : null;
        if (fileInput) {
          const file = fileInput.files[0];
          if (file && file.size > 5 * 1024 * 1024) { statusElement.textContent = "That file is over 5 MB. Please choose a smaller file."; statusElement.className = "form-status error"; return; }
          if (file) data.documentName = file.name;
        }
        data.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
        data.type = type; data.status = "New"; data.createdAt = new Date().toISOString();
        const items = getEnquiries(); items.unshift(data);
        if (!write(keys.enquiries, items)) { statusElement.textContent = "We couldn’t save this in your browser. Please try again."; statusElement.className = "form-status error"; return; }
        form.reset();
        statusElement.textContent = type === "quote"
          ? "Thank you — your enquiry has been saved in this browser prototype. To receive it, connect a secure backend."
          : "Thank you — your message has been saved in this browser prototype.";
        statusElement.className = "form-status success";
      }
      $("#quoteForm").addEventListener("submit", (event) => { event.preventDefault(); saveForm(event.currentTarget, "quote", $("#quoteStatus")); });
      $("#contactForm").addEventListener("submit", (event) => { event.preventDefault(); saveForm(event.currentTarget, "contact", $("#contactStatus")); });
      $("#careerForm").addEventListener("submit", (event) => { event.preventDefault(); saveForm(event.currentTarget, "career", $("#careerStatus")); });

      const menuToggle = $("#menuToggle"), navLinks = $("#navLinks");
      menuToggle.addEventListener("click", () => {
        const open = navLinks.classList.toggle("open"); menuToggle.setAttribute("aria-expanded", String(open)); document.body.classList.toggle("menu-open", open);
      });
      $$("#navLinks a").forEach((link) => link.addEventListener("click", () => { navLinks.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false"); document.body.classList.remove("menu-open"); }));

      $$(".filter-btn").forEach((button) => button.addEventListener("click", () => {
        $$(".filter-btn").forEach((item) => item.classList.remove("active")); button.classList.add("active");
        const filter = button.dataset.filter;
        $$(".project-card").forEach((card) => { card.hidden = filter !== "all" && card.dataset.category !== filter; });
      }));

    }());
