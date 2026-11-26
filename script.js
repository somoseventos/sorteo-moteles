lucide.createIcons();

// URL de tu endpoint en Formspree
const FORMSPREE_URL = "https://formspree.io/f/xvkknzoq";

// Contador regresivo (5 días desde que abre la página; puedes fijar una fecha exacta si prefieres)
const targetDate = new Date();
targetDate.setDate(targetDate.getDate() + 5);

function updateCountdown() {
  const now = new Date().getTime();
  const diff = targetDate.getTime() - now;
  if (diff <= 0) return;

  const d = Math.floor(diff / (1000 * 60 * 60 * 24));
  const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const s = Math.floor((diff % (1000 * 60)) / 1000);

  document.getElementById("days").textContent = String(d).padStart(2, "0");
  document.getElementById("hours").textContent = String(h).padStart(2, "0");
  document.getElementById("minutes").textContent = String(m).padStart(2, "0");
  document.getElementById("seconds").textContent = String(s).padStart(2, "0");
}
setInterval(updateCountdown, 1000);
updateCountdown();

// Mostrar/ocultar campo de texto cuando elige "Otro motel de Quito"
const motelRadios = document.querySelectorAll('input[name="motel"]');
const otherMotelBox = document.getElementById("other-motel-box");
const otherMotelInput = document.getElementById("other-motel-name");

motelRadios.forEach((radio) => {
  radio.addEventListener("change", () => {
    if (radio.value === "Otro" && radio.checked) {
      otherMotelBox.classList.remove("hidden");
      otherMotelInput.focus();
    } else {
      otherMotelBox.classList.add("hidden");
      toggleError("err-other-motel", false);
    }
  });
});

function toggleError(id, show) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle("visible", show);
}

function generateTicketCode() {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `VIP-${randomNum}`;
}

// Captura interna de IP pública
async function getClientIP() {
  try {
    const res = await fetch("https://api.ipify.org?format=json");
    if (!res.ok) return "No disponible";
    const data = await res.json();
    return data.ip || "No disponible";
  } catch (err) {
    return "No disponible";
  }
}

const form = document.getElementById("raffle-form");
const formCard = document.getElementById("form-card");
const ticketCard = document.getElementById("ticket-card");
const submitBtn = document.getElementById("submit-btn");

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const motelRadio = document.querySelector('input[name="motel"]:checked');
  const otherMotelVal = otherMotelInput.value.trim();
  const fullname = document.getElementById("fullname").value.trim();
  const countryCode = document.getElementById("country-code").value;
  const whatsappRaw = document.getElementById("whatsapp").value.trim();
  const email = document.getElementById("email").value.trim();
  const companion = document.getElementById("companion").value.trim();
  const experienceInput = document.querySelector('input[name="experience"]:checked');
  const preferredDay = document.getElementById("preferred-day").value;
  const specialMonth = document.getElementById("special-month").value;
  const termsChecked = document.getElementById("terms").checked;

  let isValid = true;
  let selectedMotel = "";

  if (!motelRadio) {
    toggleError("err-motel", true);
    isValid = false;
  } else {
    toggleError("err-motel", false);
    if (motelRadio.value === "Otro") {
      if (otherMotelVal.length < 3) {
        toggleError("err-other-motel", true);
        isValid = false;
      } else {
        toggleError("err-other-motel", false);
        selectedMotel = `Otro: ${otherMotelVal}`;
      }
    } else {
      selectedMotel = motelRadio.value;
    }
  }

  if (fullname.length < 3) {
    toggleError("err-fullname", true);
    isValid = false;
  } else {
    toggleError("err-fullname", false);
  }

  const phoneDigits = whatsappRaw.replace(/\D/g, "");
  if (phoneDigits.length < 7) {
    toggleError("err-whatsapp", true);
    isValid = false;
  } else {
    toggleError("err-whatsapp", false);
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    toggleError("err-email", true);
    isValid = false;
  } else {
    toggleError("err-email", false);
  }

  if (companion.length < 2) {
    toggleError("err-companion", true);
    isValid = false;
  } else {
    toggleError("err-companion", false);
  }

  if (!experienceInput) {
    toggleError("err-experience", true);
    isValid = false;
  } else {
    toggleError("err-experience", false);
  }

  if (!preferredDay) {
    toggleError("err-day", true);
    isValid = false;
  } else {
    toggleError("err-day", false);
  }

  if (!specialMonth) {
    toggleError("err-month", true);
    isValid = false;
  } else {
    toggleError("err-month", false);
  }

  if (!termsChecked) {
    toggleError("err-terms", true);
    isValid = false;
  } else {
    toggleError("err-terms", false);
  }

  if (!isValid) return;

  const ticketCode = generateTicketCode();
  const fullWhatsapp = `${countryCode} ${whatsappRaw}`;
  const experience = experienceInput.value;

  const originalBtnHtml = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<span>ENVIANDO REGISTRO...</span>`;

  try {
    const clientIP = await getClientIP();

    const response = await fetch(FORMSPREE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        fecha: new Date().toLocaleString("es-EC"),
        ticket: ticketCode,
        motel_elegido: selectedMotel,
        nombre_apellido: fullname,
        whatsapp: fullWhatsapp,
        correo: email,
        acompanante: companion,
        experiencia_favorita: experience,
        dia_preferido: preferredDay,
        mes_especial: specialMonth,
        ip_cliente: clientIP,
        mayor_18: termsChecked ? "Sí" : "No"
      })
    });

    if (!response.ok) {
      throw new Error("Error al enviar a Formspree");
    }

    // Mostrar datos en el Pase VIP
    document.getElementById("ticket-code").textContent = ticketCode;
    document.getElementById("res-motel").textContent = selectedMotel;
    document.getElementById("res-name").textContent = fullname;
    document.getElementById("res-companion").textContent = companion;
    document.getElementById("res-experience").textContent = experience;
    document.getElementById("res-day-month").textContent = `${preferredDay} (${specialMonth})`;

    const shareText = encodeURIComponent(
      `✨ ¡Ya estoy participando en el Gran Sorteo VIP Multi-Motel por una noche en ${selectedMotel} (Pase: ${ticketCode})! 🔥 Participa tú también aquí: ${window.location.href}`
    );
    document.getElementById("wa-share-btn").href = `https://wa.me/?text=${shareText}`;

    formCard.classList.add("hidden");
    ticketCard.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (error) {
    console.error("Error:", error);
    alert("Hubo un problema al enviar tu registro. Por favor inténtalo nuevamente.");
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnHtml;
    lucide.createIcons();
  }
});

// Copiar código del ticket
document.getElementById("copy-btn").addEventListener("click", () => {
  const code = document.getElementById("ticket-code").textContent;
  navigator.clipboard.writeText(code).then(() => {
    const feedback = document.getElementById("copy-feedback");
    feedback.style.display = "block";
    setTimeout(() => {
      feedback.style.display = "none";
    }, 2200);
  });
});