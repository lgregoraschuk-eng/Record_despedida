// Configuración
const EVENT_CONFIG = {
  title: "Hoy es el día - Salón Sosiego",
  locationName: "Salón Sosiego",
  mapsUrl: "https://maps.app.goo.gl/qrJRY2zteisXywDHA",
  punctualityNote: "Nos esperan muchas cosas lindas, por favor ser puntuales.",
  targetWeekday: 5,
  startHour: 20,
  startMinute: 0,
  durationHours: 4
};

// Cálculo de fecha objetivo
function getTargetEventDate(referenceDate) {
  const target = new Date(referenceDate.getTime());
  const currentDay = target.getDay();
  const daysUntilFriday = (EVENT_CONFIG.targetWeekday - currentDay + 7) % 7;

  target.setDate(target.getDate() + daysUntilFriday);
  target.setHours(EVENT_CONFIG.startHour, EVENT_CONFIG.startMinute, 0, 0);

  if (daysUntilFriday === 0 && referenceDate.getTime() >= target.getTime()) {
    return target;
  }

  return target;
}

// Formateo de dígitos
function setUnitDigits(unitName, value) {
  const clamped = Math.max(0, Math.min(99, value));
  const padded = String(clamped).padStart(2, "0");
  const tensEl = document.querySelector(`[data-unit="${unitName}-tens"]`);
  const onesEl = document.querySelector(`[data-unit="${unitName}-ones"]`);

  if (tensEl) {
    tensEl.textContent = padded[0];
  }
  if (onesEl) {
    onesEl.textContent = padded[1];
  }
}

// Temporizador
function initCountdown() {
  const countdownGrid = document.getElementById("countdown-grid");
  const countdownStatus = document.getElementById("countdown-status");
  const daysGroup = document.getElementById("days-group");
  const daysSeparator = document.getElementById("days-separator");

  if (!countdownGrid || !countdownStatus || !daysGroup || !daysSeparator) {
    return;
  }

  function updateDisplay() {
    const now = new Date();
    const targetDate = getTargetEventDate(now);
    const diffMs = targetDate.getTime() - now.getTime();

    if (diffMs <= 0) {
      setUnitDigits("days", 0);
      setUnitDigits("hours", 0);
      setUnitDigits("minutes", 0);
      setUnitDigits("seconds", 0);
      countdownGrid.classList.remove("has-days");
      daysGroup.hidden = true;
      daysSeparator.hidden = true;
      countdownStatus.textContent = "El evento ya comenzó. ¡Te esperamos en Salón Sosiego!";
      countdownStatus.hidden = false;
      return;
    }

    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const showDays = days > 0;
    countdownGrid.classList.toggle("has-days", showDays);
    daysGroup.hidden = !showDays;
    daysSeparator.hidden = !showDays;

    setUnitDigits("days", days);
    setUnitDigits("hours", hours);
    setUnitDigits("minutes", minutes);
    setUnitDigits("seconds", seconds);
    countdownStatus.hidden = true;
  }

  updateDisplay();
  const intervalId = window.setInterval(updateDisplay, 1000);

  window.addEventListener("beforeunload", () => {
    window.clearInterval(intervalId);
  });
}

// Generación de calendario
function formatIcsDateUtc(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function downloadCalendarReminder() {
  const now = new Date();
  const startDate = getTargetEventDate(now);
  const endDate = new Date(startDate.getTime() + EVENT_CONFIG.durationHours * 60 * 60 * 1000);

  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Invitacion Evento//ES",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:evento-salon-sosiego-${startDate.getTime()}@invitacion.local`,
    `DTSTAMP:${formatIcsDateUtc(now)}`,
    `DTSTART:${formatIcsDateUtc(startDate)}`,
    `DTEND:${formatIcsDateUtc(endDate)}`,
    `SUMMARY:${EVENT_CONFIG.title}`,
    `LOCATION:${EVENT_CONFIG.locationName} (${EVENT_CONFIG.mapsUrl})`,
    `DESCRIPTION:${EVENT_CONFIG.punctualityNote}\\nUbicación: ${EVENT_CONFIG.mapsUrl}`,
    `URL:${EVENT_CONFIG.mapsUrl}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT30M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Recordatorio: el evento en Salón Sosiego arranca a las 20:00 hs.",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ];

  const blob = new Blob([icsLines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = "recordatorio-salon-sosiego.ics";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

// Acciones
function initActions() {
  const calendarBtn = document.getElementById("calendar-btn");

  if (calendarBtn) {
    calendarBtn.addEventListener("click", downloadCalendarReminder);
  }
}

// Inicialización
document.addEventListener("DOMContentLoaded", () => {
  initCountdown();
  initActions();
});
