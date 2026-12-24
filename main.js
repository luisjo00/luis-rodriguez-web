/* Luis Rodríguez · consultor de IA para pymes — enlaces de WhatsApp y medición de visitas */
'use strict';

/* ===== DATOS (edita aquí) ===== */
const YO = {
  whatsapp: '573134308017',
  mensajes: {
    charla: 'Hola Luis, vi tu página y quiero agendar la charla gratis de 30 minutos.',
    diagnostico: 'Hola Luis, vi el diagnóstico de ejemplo y quiero saber cómo sería para mi negocio.',
  },
  /* Medición de visitas (GoatCounter, sin cookies). Vacío = apagada, no carga nada.
     Para encenderla: el código del sitio, p. ej. 'luisrodriguez' si el panel es luisrodriguez.goatcounter.com */
  goatcounter: '',
};

document.querySelectorAll('[data-wa]').forEach(a => { a.href = `https://wa.me/${YO.whatsapp}?text=${encodeURIComponent(YO.mensajes[a.dataset.wa])}`; });

/* ---- medición: visitas y clics a WhatsApp, con el lugar de la página donde se hizo clic ---- */
(function medicion() {
  if (!YO.goatcounter) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.v5.js';
  s.integrity = 'sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ';
  s.crossOrigin = 'anonymous';
  s.dataset.goatcounter = `https://${YO.goatcounter}.goatcounter.com/count`;
  document.head.appendChild(s);
  const lugar = (a) => a.closest('.top') ? 'menu' : a.closest('.hero') ? 'inicio' : a.closest('.cierre') ? 'cierre' : (a.closest('section[id]') || { id: 'otro' }).id;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-wa]');
    if (!a || !window.goatcounter || !window.goatcounter.count) return;
    window.goatcounter.count({ path: `whatsapp-${lugar(a)}-${a.dataset.wa}`, title: 'Clic a WhatsApp', event: true });
  });
})();
