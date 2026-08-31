# PlanCity — Frontend

Interfaz web para descubrir y organizar eventos y actividades locales
(conciertos, talleres, eventos deportivos). Consume la API REST de PlanCity
(NestJS + PostgreSQL) respetando las reglas de negocio que ya existen en el
servidor: usuarios con roles, categorías, eventos y favoritos, con
autenticación por JWT.

---

## Tabla de contenido

- [Cómo correr el proyecto](#cómo-correr-el-proyecto)
- [Scripts](#scripts)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Modelo de roles](#modelo-de-roles)
- [Decisiones técnicas](#decisiones-técnicas)
  - [Por qué este stack](#por-qué-este-stack)
  - [Arquitectura por capas](#arquitectura-por-capas)
  - [Por qué Axios y cómo resolví el interceptor](#por-qué-axios-y-cómo-resolví-el-interceptor)
  - [Dónde guardo el token y por qué](#dónde-guardo-el-token-y-por-qué)
  - [Por qué Context API y no Redux](#por-qué-context-api-y-no-redux)
  - [Por qué hooks personalizados](#por-qué-hooks-personalizados)
  - [Por qué useEffect y no otra cosa](#por-qué-useeffect-y-no-otra-cosa)
  - [Por qué un genérico useFetch](#por-qué-un-genérico-usefetch)
  - [Manejo de errores en tres niveles](#manejo-de-errores-en-tres-niveles)
  - [Control de acceso: por qué el orden de las comprobaciones importa](#control-de-acceso-por-qué-el-orden-de-las-comprobaciones-importa)
  - [Actualización optimista en favoritos](#actualización-optimista-en-favoritos)
  - [Formularios controlados](#formularios-controlados)
  - [Estrategia de pruebas](#estrategia-de-pruebas)
- [Endpoints consumidos](#endpoints-consumidos)

---

## Cómo correr el proyecto

### 1. Levanta el backend

Este frontend no funciona solo: necesita la API de PlanCity corriendo.

```sh
git clone <tu-fork-de-plancity-api>
cd plancity-api
npm install
cp .env.example .env        # completa la connection string de Supabase
npm run migration:run       # crea el esquema y siembra el usuario admin
npm run start:dev
```

- Base URL: `http://localhost:3000`
- Swagger: `http://localhost:3000/api/docs`
- Admin sembrado: `admin@examen.com` / `Admin123!`
- Para probar el rol `user`, regístrate desde la propia interfaz en `/register`.

### 2. Levanta el frontend

```sh
npm install
cp .env.example .env
npm run dev
```

Queda en `http://localhost:5173`.

> **Ojo con el `.env`**: los valores son literales. Escribir
> `VITE_API_URL = http://localhost:3000;` produce una URL con espacio inicial y
> punto y coma final, y todas las peticiones fallan. Sin espacios alrededor del
> `=` y sin puntuación al final.

```env
VITE_API_URL=http://localhost:3000
```

---

## Scripts

| Script                            | Descripción                        |
| --------------------------------- | ---------------------------------- |
| `npm run dev`                     | Servidor de desarrollo             |
| `npm run build`                   | Build de producción                |
| `npm run preview`                 | Previsualiza el build              |
| `npm run test`                    | Tests en modo watch                |
| `npm run test:run`                | Tests una sola vez (CI)            |
| `npm run lint`                    | ESLint                             |
| `npm run lint:fix`                | ESLint con autocorrección          |
| `npm run format`                  | Formatea con Prettier              |
| `npm run format:check`            | Verifica formato                   |
| `npm run create:feature <nombre>` | Genera el esqueleto de una feature |

---

## Estructura del proyecto

Arquitectura **feature-first**: cada dominio del negocio es autocontenido, en
lugar de repartir sus piezas por carpetas técnicas globales.

```
src/
├── app/                  # Shell de la aplicación
├── components/           # UI compartida entre features
│   ├── ui/               # Primitivas (Button)
│   ├── ErrorBoundary.tsx
│   ├── EventCard.tsx
│   ├── Layout.tsx
│   ├── NotFoundPage.tsx
│   └── SafeImage.tsx
├── config/               # Instancia de Axios, constantes, storage del token
├── context/              # Estado transversal (sesión)
├── features/
│   ├── categories/       # services · hooks · components · pages · __tests__
│   ├── events/           # services · hooks · components · pages · __tests__
│   ├── favorites/
│   ├── login/
│   └── register/
├── hooks/                # Hooks compartidos (useFetch, useLocalStorage)
├── lib/                  # Errores tipados
├── routes/               # Router y guard de rutas
├── services/             # Servicios compartidos entre features
├── styles/               # Estilos globales (Tailwind)
├── types/                # Contratos de la API
└── utils/                # Formateo y utilidades puras
```

**Por qué feature-first y no carpetas por tipo**: con `components/`, `hooks/` y
`services/` globales, tocar "eventos" obliga a saltar entre cuatro carpetas y a
adivinar qué archivo pertenece a qué. Agrupando por dominio, todo lo de eventos
vive junto: se lee, se mueve y se borra como una unidad. Solo sube a las
carpetas raíz lo que de verdad usan dos o más features (`EventCard`,
`useFetch`, `errors.ts`).

---

## Modelo de roles

| Acción                                 | Visitante | Usuario | Admin |
| -------------------------------------- | :-------: | :-----: | :---: |
| Ver eventos y categorías               |    Sí     |   Sí    |  Sí   |
| Marcar favoritos y ver "Mis favoritos" |    No     |   Sí    |  Sí   |
| Crear, editar y eliminar categorías    |    No     |   No    |  Sí   |
| Crear, editar y eliminar eventos       |    No     |   No    |  Sí   |

Un `user` no ve los botones de administración **y además** no puede entrar por
URL directa: la ruta rebota. Ver
[control de acceso](#control-de-acceso-por-qué-el-orden-de-las-comprobaciones-importa).

---

## Decisiones técnicas

### Por qué este stack

| Herramienta      | Por qué                                                                                                                                                                                                                |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **React**        | La interfaz es un árbol de estado que cambia con la interacción (filtros, favoritos, sesión). El modelo declarativo de React evita sincronizar el DOM a mano.                                                          |
| **TypeScript**   | El valor real no es "escribir tipos", es que el compilador atrape el desajuste entre lo que el backend devuelve y lo que la UI asume. Un `event.images` mal tipado revienta en build, no en producción.                |
| **Vite**         | Arranque en frío casi instantáneo y HMR inmediato; en una prueba con tiempo limitado, cada recarga cuenta. Además `import.meta.env` da variables de entorno tipadas sin configuración extra.                           |
| **Tailwind CSS** | Estilos en el mismo archivo que el marcado: no hay que inventar nombres de clase ni saltar entre archivos. El enunciado dice que pesa más la funcionalidad que el diseño, así que prioricé velocidad sobre CSS propio. |
| **React Router** | Es el estándar de facto y trae exactamente lo que pide el enunciado: rutas anidadas con layout compartido (`<Outlet />`), rutas dinámicas y redirección declarativa con `<Navigate />`.                                |
| **Axios**        | Ver [abajo](#por-qué-axios-y-cómo-resolví-el-interceptor).                                                                                                                                                             |
| **Vitest**       | Comparte la configuración y el pipeline de transformación de Vite. Con Jest habría que montar Babel o SWC aparte solo para entender TSX.                                                                               |

### Arquitectura por capas

Cada recurso sigue el mismo molde, y esa repetición es intencional: quien
entiende categorías entiende eventos sin volver a leer nada.

```
service   → habla con la API, no conoce React, lanza errores tipados
   ↓
hook      → dueño del estado data/isLoading/error, expone acciones
   ↓
page      → renderiza y traduce la intención del usuario en llamadas al hook
```

Las dos reglas que no se rompen:

1. **Un service nunca importa React ni lee del storage.** Recibe argumentos y
   devuelve datos. Si leyera el token por su cuenta sería imposible testearlo
   sin simular el navegador.
2. **Una page nunca llama a `axios` directo.** Si lo hiciera, el manejo de
   errores y el estado de carga se duplicarían en cada pantalla.

### Por qué Axios y cómo resolví el interceptor

**Elegí Axios sobre `fetch`** por tres razones concretas:

1. **Interceptores.** Es el punto clave. Con `fetch` tendría que envolverlo en
   una función propia y acordarme de usarla siempre; basta que una llamada use
   `fetch` pelado para que se salte la autenticación. Axios aplica el
   interceptor a **todas** las peticiones de la instancia, por construcción.
2. **`fetch` no lanza en errores HTTP.** Un 401 o un 500 resuelven la promesa
   normalmente; hay que comprobar `response.ok` a mano en cada llamada. Axios
   rechaza la promesa, así que el `catch` funciona igual para un fallo de red
   que para un error del servidor.
3. **Parseo automático de JSON** y `baseURL` centralizada, en vez de repetir
   `await response.json()` y concatenar rutas.

**El interceptor** (`src/config/axiosConfig.ts`) tiene dos mitades:

```ts
// Petición: inyecta el token si existe. Una sola línea cubre toda la app.
api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Respuesta: centraliza la sesión vencida en un único lugar.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      tokenStorage.remove();
      window.location.href = '/login';
    }
    return Promise.reject(error); // ← obligatorio
  },
);
```

El `return Promise.reject(error)` **no es opcional**. Si se omite, el
interceptor "se traga" el error: la promesa se resuelve, el `catch` de quien
llamó nunca se ejecuta y la UI cree que la petición salió bien. Es el error más
silencioso de todo el patrón.

Consecuencia de diseño: como el 401 expulsa al login, **ninguna pantalla pública
puede llamar a un endpoint autenticado**. Por eso `useFavorites` no pide
`GET /favorites` si no hay sesión: si lo hiciera, abrir el listado público como
visitante te echaría al login sin haber hecho nada.

### Dónde guardo el token y por qué

**`localStorage`**, encapsulado en `src/config/tokenStorage.ts`.

| Opción            | Sobrevive a cerrar la pestaña | Expuesto a XSS | Se envía solo |
| ----------------- | :---------------------------: | :------------: | :-----------: |
| `localStorage`    |              Sí               |       Sí       |      No       |
| `sessionStorage`  |              No               |       Sí       |      No       |
| Cookie `httpOnly` |              Sí               |     **No**     |      Sí       |

Elegí `localStorage` porque la sesión debe **persistir al recargar y al cerrar
el navegador**, que es lo que espera cualquiera de una app de eventos: entrar,
cerrar, volver mañana y seguir logueado. `sessionStorage` muere al cerrar la
pestaña y obligaría a re-loguearse constantemente.

**El trade-off, dicho claramente**: `localStorage` es accesible desde
JavaScript, así que un XSS puede robar el token. La opción realmente segura es
una cookie `httpOnly` + `SameSite`, invisible para el JS de la página, pero eso
**requiere que el backend la emita** y que se configure CORS con
`credentials: true`. La API de PlanCity devuelve el `accessToken` en el cuerpo
de la respuesta de login, así que esa puerta está cerrada desde el frontend.
Entre las dos opciones que sí dependían de mí, `localStorage` gana por
persistencia; ambas comparten la misma exposición a XSS.

Todo el acceso pasa por un único wrapper, así que **cambiar la decisión es
editar tres líneas en un archivo**, no buscar `localStorage` por todo el código:

```ts
export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  remove: () => localStorage.removeItem(TOKEN_KEY),
};
```

### Por qué Context API y no Redux

La sesión es el único estado verdaderamente global, y cambia poquísimo: al
entrar, al salir y al rehidratar. Redux, Zustand o Jotai resuelven problemas que
esta app no tiene (muchos actores escribiendo el mismo estado, renders masivos,
viaje en el tiempo). Meter una librería de estado aquí sería complejidad sin
contrapartida.

Lo que **no** hace el contexto es cachear datos del servidor: eso vive en los
hooks de cada feature, junto al recurso al que pertenece.

Tres detalles de diseño en `AuthContext`:

1. **Tres estados, no dos.** `user === null` significa dos cosas distintas: "no
   hay sesión" y "todavía no sé si hay sesión". Sin distinguirlas, recargar la
   página estando logueado te expulsa al login durante el instante en que
   `GET /users/me` está en vuelo. `isLoading` desambigua:

   | `isLoading` | `user` | Significado                   |
   | :---------: | :----: | ----------------------------- |
   |   `true`    | `null` | Desconocido → no decidir nada |
   |   `false`   | `null` | Sin sesión → redirigir        |
   |   `false`   | objeto | Autenticado                   |

2. **`role` es derivado, nunca estado aparte.** `role: user?.role ?? null`. Dos
   fuentes de verdad para el mismo dato se desincronizan tarde o temprano.

3. **El provider se monta fuera del router** (`main.tsx`), para que navegar no
   lo remonte y se pierda la sesión rehidratada.

### Por qué hooks personalizados

Los hooks son el mecanismo de React para **extraer lógica con estado sin
duplicar componentes**. Cada uno de los que escribí existe porque, sin él, el
mismo código estaría copiado en dos o más pantallas:

| Hook                   | Qué encapsula                                                       |
| ---------------------- | ------------------------------------------------------------------- |
| `useFetch<T>`          | El trío `data`/`isLoading`/`error` y la cancelación de respuestas   |
| `useCategories`        | Listado de categorías (lo usan su página **y** los dos formularios) |
| `useCategoryDetail`    | Categoría + sus eventos                                             |
| `useCategoryMutations` | Crear, editar, eliminar, con `isSubmitting` y error                 |
| `useEvents`            | Listado + búsqueda + filtro combinables                             |
| `useEvent`             | Detalle de un evento                                                |
| `useEventMutations`    | CRUD de eventos                                                     |
| `useFavorites`         | Favoritos con actualización optimista                               |
| `useAuth`              | Acceso a la sesión, con error explícito fuera del provider          |

Separé **lectura de mutación** a propósito: un formulario no necesita el
listado, y un listado no necesita el estado de envío. Juntarlos obligaría a
cada consumidor a cargar con estado que no usa.

`useAuth` falla ruidosamente si se usa fuera del provider:

```ts
if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
```

Es preferible un error claro en desarrollo a un `undefined` que se propaga y
revienta tres componentes más abajo.

### Por qué useEffect y no otra cosa

`useEffect` es el mecanismo de React para **sincronizar el componente con algo
externo** — aquí, la API. El enunciado pide explícitamente que el genérico se
dispare desde un `useEffect`, y es la herramienta correcta: pedir datos es un
efecto secundario, no algo que pueda calcularse durante el render.

Lo que **no** hago con `useEffect`, y es igual de importante:

- **No derivo estado con él.** La lista filtrada de eventos no es un `useState`
  sincronizado por un efecto: es un `useMemo` sobre los datos y los filtros.
  Un estado derivado por efecto siempre va un render por detrás y se
  desincroniza.
- **No lo uso para responder a eventos del usuario.** Marcar un favorito ocurre
  en el `onClick`, no en un efecto que observa un estado.

Los tres detalles que hacen que el efecto no se rompa:

```ts
useEffect(() => {
  let cancelled = false;              // 1. carrera de respuestas
  fetcher()
    .then((r) => { if (!cancelled) setState(...) })
    .catch((e) => { if (!cancelled) setState(...) });
  return () => { cancelled = true };  // 2. limpieza al desmontar
}, [fetcher, enabled, reloadKey]);    // 3. dependencias explícitas
```

1. **`cancelled`**: si el usuario cambia de filtro rápido, la respuesta vieja
   puede llegar _después_ de la nueva y pisarla. La bandera descarta la que ya
   no importa. Sin esto, la UI muestra datos que no corresponden al filtro
   actual.
2. **La función de limpieza** evita actualizar el estado de un componente ya
   desmontado.
3. **`fetcher` debe venir memoizado con `useCallback`** por quien llama; si no,
   es una función nueva en cada render, la dependencia cambia siempre y el
   efecto entra en bucle infinito. Por la misma razón, los hooks derivados
   dependen de **campos primitivos**, nunca de un objeto de query recreado en
   cada render.

En `AuthContext` el efecto lleva `[]` a propósito: rehidratar la sesión debe
correr **una vez al montar**. Añadir `user` a las dependencias crearía un bucle,
porque el efecto es justamente quien lo actualiza.

### Por qué un genérico useFetch

Sin él, cada recurso repetiría los mismos tres `useState`, el mismo
`try/catch/finally` y la misma bandera de cancelación. Con seis hooks de
lectura, eso son seis oportunidades de olvidar el `finally` y dejar un spinner
girando para siempre.

```ts
export function useFetch<T>(fetcher: () => Promise<T>, enabled = true);
```

- **`<T>`** conserva el tipo de extremo a extremo: `useFetch<Category[]>`
  devuelve `Category[] | null`, no `any`.
- **`enabled`** permite montar el hook sin disparar la petición — necesario
  porque los hooks no pueden llamarse condicionalmente. Es lo que usa
  `CategoryFormPage` para no pedir nada en modo "crear", y `useFavorites` para
  no llamar a un endpoint autenticado sin sesión.
- **Un solo objeto de estado** en lugar de tres `useState`: pasar a "cargando"
  es una única actualización, no tres renders encadenados.
- **`refetch`** basado en un contador, para releer tras una mutación.

Lo usan categorías y eventos, que es exactamente el criterio de "genérico
reutilizado por al menos dos recursos".

### Manejo de errores en tres niveles

**Nivel 1 — Errores tipados** (`src/lib/errors.ts`). Dos clases, no una:

```ts
class NetworkError extends Error {} // nunca llegó al servidor
class ApiError extends Error {
  status: number;
} // el servidor respondió mal
```

Separarlas evita un `status?: number` opcional con comprobación de nulo en cada
punto de uso. `ApiError` expone `isValidation` (400/404/409) e `isAuth`
(401/403), para que la UI decida sin repetir números mágicos.

`toAppError()` traduce cualquier error crudo y resuelve dos trampas del backend:

- **Sin `error.response`** significa que la petición nunca llegó (servidor
  caído, CORS, sin red) → `NetworkError`, no un `Error 500` inventado.
- **`message` puede ser `string[]`**: NestJS devuelve un arreglo cuando fallan
  varias validaciones de `class-validator`. Sin normalizarlo, la UI muestra
  `[object Object]`.

El resultado es que el usuario lee _"El nombre ya está en uso"_ en vez de
_"Ocurrió un error"_, y _"No se pudo conectar con el servidor"_ cuando el
backend está apagado.

**Nivel 2 — `try/catch/finally`** en cada service y en cada `handleSubmit`. El
`finally` siempre libera el estado de carga; sin él, un fallo deja el botón
deshabilitado para siempre.

**Nivel 3 — Error Boundary** (`src/components/ErrorBoundary.tsx`). Tiene que ser
un componente de clase: React no expone una API de hooks equivalente. Hay dos
montados:

- Uno en la **raíz** (`main.tsx`), que cubre también login y registro.
- Uno dentro del **`Layout`**, para que un fallo de render en una página no
  tumbe la barra de navegación y el usuario pueda irse a otro lado.

Los boundaries capturan errores de **render**, no de manejadores de eventos ni
de promesas rechazadas; esos siguen necesitando `try/catch`. Por eso los tres
niveles son complementarios, no alternativas.

Además, `SafeImage` degrada las URLs rotas a un placeholder con `onError`, en
vez de mostrar el icono de imagen partida del navegador.

### Control de acceso: por qué el orden de las comprobaciones importa

```tsx
if (isLoading) return <Cargando />; // 1
if (!user) return <Navigate to="/login" replace />; // 2
if (requiredRole && role !== requiredRole)
  // 3
  return <Navigate to="/" replace state={{ forbidden: true }} />;
```

1. **Primero el estado de carga.** Comprobar `!user` antes produce el bug
   clásico: recargar la página estando logueado te expulsa al login, porque
   `GET /users/me` todavía no ha respondido y `user` aún es `null`.
2. **Después autenticación.** `replace` deja la ruta bloqueada fuera del
   historial, para que el botón Atrás no vuelva a entrar en ella.
3. **Por último autorización.** El `state: { forbidden: true }` hace que el
   `Layout` muestre _por qué_ rebotó, en vez de una redirección muda que parece
   un bug.

**Las comprobaciones de rol en el frontend son UX, no seguridad.** Cualquiera
puede editar el JavaScript del navegador. La única barrera real es que el
backend rechace la petición: si un `user` fuerza un `POST /categories`, el
servidor responde 403 y ese mensaje llega a la interfaz a través de `ApiError`.
Ocultar el botón evita que el usuario legítimo se choque contra una pared; el
guard evita el acceso por URL directa; el backend es lo que de verdad protege.

### Actualización optimista en favoritos

La UI se actualiza **antes** de que responda el servidor y revierte si falla:

```ts
setFavorites((prev) => was ? prev.filter(...) : [...prev, event]);
try   { was ? await removeFavorite(id) : await addFavorite(id); }
catch { /* revierte y muestra el error */ }
```

Marcar un favorito debe sentirse instantáneo; esperar el viaje de ida y vuelta
para pintar una estrella se percibe como lentitud. El riesgo (que falle y haya
que revertir) es bajo y está cubierto.

Los códigos 409 y 404 **se tratan como éxito**, no como error:

- **409** al agregar = ya estaba en favoritos.
- **404** al quitar = no estaba.

En ambos casos el estado final que el usuario quería ya se cumple. Propagarlos
mostraría un error por algo que, desde el punto de vista del usuario, salió
bien.

### Formularios controlados

Todos los inputs llevan `value` **y** `onChange`. Solo con `onChange` el DOM
sigue siendo dueño del valor y React no puede leerlo ni resetearlo.

`e.preventDefault()` en cada `handleSubmit` cancela el envío nativo del
formulario, que recargaría la página entera y destruiría el estado de React.

Dos formularios sirven para tres casos cada uno, en vez de duplicar componentes:

- **`CategoryForm`**: crear y editar. La diferencia es si recibe
  `initialCategory`.
- **`EventForm`**: crear suelto, crear desde una categoría y editar. El prop
  `lockedCategoryId` oculta el selector cuando la categoría ya viene fijada por
  la ruta (`/events/new?categoryId=xxx`), que es como el detalle de categoría
  abre el formulario ya asociado a ella.

### Estrategia de pruebas

17 pruebas en 4 archivos, elegidas por cobertura de criterios y no por número:

| Archivo                       | Tipo        | Qué cubre                                                                                          |
| ----------------------------- | ----------- | -------------------------------------------------------------------------------------------------- |
| `__tests__/errors.test.ts`    | Unitaria    | El traductor de errores: red vs. 403 vs. arreglo de validación                                     |
| `categories/…/CategoriesPage` | Integración | Listado, estado vacío, error del servidor, y que las acciones de admin solo aparecen con rol admin |
| `events/…/EventsPage`         | Integración | Que el listado es público, y que búsqueda y filtro **combinan**                                    |
| `login/…/Login`               | Integración | Envío de credenciales, camino de fallo, y que el botón se rehabilita                               |

El unitario ataca lógica pura, sin React: es donde una prueba da más valor por
minuto. Los de integración prueban **comportamiento observable** —lo que el
usuario ve y hace— y no detalles internos, para que un refactor no los rompa
sin motivo.

> **Trampa de Vitest**: nunca escribir `beforeEach(() => mock.mockReset())` con
> cuerpo de expresión. El arrow devuelve el mock, Vitest lo interpreta como
> función de teardown y lo invoca después del test, fuera de cualquier
> `try/catch`. Siempre cuerpo de bloque `{ }`.

Correr todo:

```sh
npm run test:run
```

---

## Endpoints consumidos

| Método | Ruta                  | Auth | Rol        |
| ------ | --------------------- | :--: | ---------- |
| POST   | `/auth/register`      |  No  | —          |
| POST   | `/auth/login`         |  No  | —          |
| POST   | `/auth/logout`        |  Sí  | cualquiera |
| GET    | `/users/me`           |  Sí  | cualquiera |
| GET    | `/categories`         |  No  | —          |
| GET    | `/categories/:id`     |  No  | —          |
| POST   | `/categories`         |  Sí  | admin      |
| PATCH  | `/categories/:id`     |  Sí  | admin      |
| DELETE | `/categories/:id`     |  Sí  | admin      |
| GET    | `/events`             |  No  | —          |
| GET    | `/events/:id`         |  No  | —          |
| POST   | `/events`             |  Sí  | admin      |
| PATCH  | `/events/:id`         |  Sí  | admin      |
| DELETE | `/events/:id`         |  Sí  | admin      |
| GET    | `/favorites`          |  Sí  | cualquiera |
| POST   | `/favorites/:eventId` |  Sí  | cualquiera |
| DELETE | `/favorites/:eventId` |  Sí  | cualquiera |

**La API no pagina**: `GET /events` y `GET /categories` devuelven el arreglo
directo. Por eso la búsqueda y el filtro se resuelven en el cliente con
`useMemo`, en lugar de enviar query params que el `ValidationPipe` de NestJS
podría rechazar con un 400.

---

## Licencia

Distribuido bajo licencia MIT. Ver `LICENSE`.
