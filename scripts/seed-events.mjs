#!/usr/bin/env node
/**
 * Crea categorías y eventos de prueba directamente en la API de PlanCity,
 * usando el mismo contrato (CreateCategory / CreateEvent) que consume el
 * frontend. Útil para tener datos con los que probar el listado, la
 * búsqueda, el filtro y los favoritos sin llenarlos a mano desde la UI.
 *
 * Uso:
 *   node scripts/seed-events.mjs
 *
 * Variables de entorno (todas opcionales, ya traen valores por defecto que
 * coinciden con el admin sembrado por las migraciones de plancity-api):
 *   API_URL=http://localhost:3000
 *   ADMIN_EMAIL=admin@examen.com
 *   ADMIN_PASSWORD=Admin123!
 */

const API_URL = process.env.API_URL ?? 'http://localhost:3000';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@examen.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'Admin123!';

const CATEGORIES = [
  { name: 'Conciertos', description: 'Música en vivo: rock, jazz, salsa y más.' },
  { name: 'Talleres', description: 'Actividades formativas y manuales.' },
  { name: 'Deportivo', description: 'Carreras, torneos y actividad física al aire libre.' },
];

// categoryName referencia el `name` de arriba; se resuelve a categoryId
// después de crear/leer las categorías.
const EVENTS = [
  {
    categoryName: 'Conciertos',
    name: 'Rock al Parque',
    description: 'Festival de bandas locales en el parque central.',
    date: daysFromNow(14, 20, 0),
    location: 'Parque Simón Bolívar, Bogotá',
    price: 0,
    capacity: 5000,
    images: ['https://picsum.photos/seed/rock-al-parque/640/360'],
  },
  {
    categoryName: 'Conciertos',
    name: 'Jazz Nocturno',
    description: 'Trío de jazz en formato íntimo.',
    date: daysFromNow(7, 21, 0),
    location: 'Teatro Colón, Bogotá',
    price: 85000,
    capacity: 200,
    images: ['https://picsum.photos/seed/jazz-nocturno/640/360'],
  },
  {
    categoryName: 'Talleres',
    name: 'Taller de Cerámica',
    description: 'Introducción al torno y esmaltado.',
    date: daysFromNow(3, 15, 0),
    location: 'Casa Taller Chapinero, Bogotá',
    price: 60000,
    capacity: 15,
    images: ['https://picsum.photos/seed/taller-ceramica/640/360'],
  },
  {
    categoryName: 'Talleres',
    name: 'Taller de Fotografía Urbana',
    description: 'Salida práctica por el centro histórico.',
    date: daysFromNow(10, 9, 0),
    location: 'La Candelaria, Bogotá',
    price: 45000,
    capacity: 20,
    images: [],
  },
  {
    categoryName: 'Deportivo',
    name: 'Carrera 5K Nocturna',
    description: 'Recorrido iluminado por el centro de la ciudad.',
    date: daysFromNow(21, 19, 30),
    location: 'Parque de la 93, Bogotá',
    price: 35000,
    capacity: 800,
    images: ['https://picsum.photos/seed/carrera-5k/640/360'],
  },
  {
    categoryName: 'Deportivo',
    name: 'Torneo de Fútbol Amateur',
    description: 'Eliminación directa, equipos de 7 jugadores.',
    date: daysFromNow(30, 8, 0),
    location: 'Complejo Deportivo El Salitre, Bogotá',
    price: 20000,
    capacity: 160,
    images: [],
  },
];

function daysFromNow(days, hour, minute) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

async function request(path, { method = 'GET', token, body } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(', ')
      : (data?.message ?? `HTTP ${response.status}`);
    throw new Error(`${method} ${path} -> ${response.status}: ${message}`);
  }

  return data;
}

async function login() {
  console.log(`Iniciando sesión como ${ADMIN_EMAIL}...`);
  const { accessToken } = await request('/auth/login', {
    method: 'POST',
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  return accessToken;
}

async function ensureCategories(token) {
  const existing = await request('/categories');
  const byName = new Map(existing.map((c) => [c.name, c]));

  for (const category of CATEGORIES) {
    if (byName.has(category.name)) {
      console.log(`Categoría "${category.name}" ya existe, se reutiliza.`);
      continue;
    }
    const created = await request('/categories', {
      method: 'POST',
      token,
      body: category,
    });
    console.log(`Categoría creada: "${created.name}" (${created.id})`);
    byName.set(created.name, created);
  }

  return byName;
}

async function seedEvents(token, categoriesByName) {
  const existing = await request('/events');
  const existingNames = new Set(existing.map((e) => e.name));

  let created = 0;
  for (const event of EVENTS) {
    if (existingNames.has(event.name)) {
      console.log(`Evento "${event.name}" ya existe, se omite.`);
      continue;
    }

    const category = categoriesByName.get(event.categoryName);
    if (!category) {
      console.warn(
        `Se omite "${event.name}": no se encontró la categoría "${event.categoryName}".`,
      );
      continue;
    }

    const { categoryName, ...dto } = event;
    const payload = { ...dto, categoryId: category.id };

    const result = await request('/events', {
      method: 'POST',
      token,
      body: payload,
    });
    console.log(`Evento creado: "${result.name}" (${result.id})`);
    created += 1;
  }

  return created;
}

async function main() {
  console.log(`API: ${API_URL}\n`);

  const token = await login();
  const categoriesByName = await ensureCategories(token);
  const created = await seedEvents(token, categoriesByName);

  console.log(`\nListo. ${created} evento(s) nuevo(s) guardado(s) en la base de datos.`);
}

main().catch((error) => {
  console.error('\nFalló el seed:', error.message);
  console.error(
    'Revisa que la API esté corriendo en',
    API_URL,
    'y que el admin sembrado exista (npm run migration:run en plancity-api).',
  );
  process.exit(1);
});
