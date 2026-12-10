// Constantes compartidas entre la página de Contacto y su formulario.
export const MESSAGE_MAX = 600;
// Tiempo de respuesta que prometemos al visitante (ajústalo al que realmente cumples)
export const RESPONSE_TIME = 'menos de 1 día hábil';
export const WHATSAPP_URL = `https://wa.me/50687905876?text=${encodeURIComponent('Hola Jacana Dev, me gustaría conversar sobre un proyecto.')}`;

export const services = [
    'Desarrollo Web', 'Aplicaciones Móviles', 'Cloud & DevOps',
    'Inteligencia Artificial', 'Consultoría Técnica', 'Diseño UI/UX', 'Otro',
];

export const budgetRanges = [
    'Menos de $5,000', '$5,000 – $15,000', '$15,000 – $50,000',
    'Más de $50,000', 'Por definir',
];
