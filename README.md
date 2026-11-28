# 🦄 Unicornio Networking — Alpha

> Meet people. Discover ideas. Build connections.
> Powered by **Unicornio Recursivo** & **UnicornioCademy**.

Aplicación web *Mobile First* para acompañar una actividad presencial de networking. Cada participante entra solo con su nombre, registra a las personas que conoce, documenta sus conversaciones, completa tres misiones y descubre logros secretos. El administrador consulta estadísticas y revela los rankings secretos al final del evento.

---

## Requisitos

- Node.js 18+ (probado con Node 20)
- npm 9+

Funciona sin backend. Opcionalmente se conecta a una base compartida gratuita (Supabase) para que el admin vea los datos de todos los celulares.

## Instalación y ejecución

```bash
npm install
npm run dev
```

Abre <http://localhost:5173>.

Para probar desde un celular en la **misma red Wi‑Fi**, Vite también muestra una URL `Network` (p. ej. `http://192.168.1.20:5173`). Recuerda que cada celular guarda **sus propios datos** (ver *Limitaciones*).

Otros comandos:

| Comando           | Descripción                               |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Servidor de desarrollo                    |
| `npm run build`   | Verificación TypeScript + build de producción |
| `npm run preview` | Sirve el build localmente                 |

## Despliegue de prueba en GitHub Pages

El repo incluye `.github/workflows/deploy.yml`: cada `push` a `main` compila y publica la app automáticamente.

1. Crea un repositorio en GitHub (p. ej. `unicornio-networking`). Vacío: sin README ni .gitignore.
2. Sube el código (desde la carpeta del proyecto):
   ```bash
   git init
   git add .
   git commit -m "Unicornio Networking Alpha"
   git branch -M main
   git remote add origin https://github.com/<tu-usuario>/unicornio-networking.git
   git push -u origin main
   ```
   `.env`, `node_modules` y `dist` no se suben (están en `.gitignore`).
3. En GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. (Recomendado) **Settings → Secrets and variables → Actions → New repository secret**: nombre `VITE_ADMIN_PASSWORD`, valor = la contraseña de admin para la prueba. Si no lo creas, se usa `unicornio-admin`.
5. Ve a la pestaña **Actions**: si el primer despliegue falló porque Pages aún no estaba activado, abre el workflow y pulsa **Re-run all jobs** (o **Run workflow**).
6. La app queda en `https://<tu-usuario>.github.io/unicornio-networking/`.

Notas:
- La ruta base se toma del nombre del repo automáticamente. Si el repo se llama `<tu-usuario>.github.io`, cambia `BASE_PATH` a `/` en el workflow.
- `404.html` es una copia de `index.html` para que funcione recargar o abrir directamente `/app` o `/admin`.
- La contraseña de admin queda dentro del JavaScript publicado: cualquiera con conocimientos técnicos puede leerla. Úsala solo para pruebas.
- Sin base compartida, cada celular guarda solo sus propios datos. Configura Supabase (siguiente sección) para que el admin vea a todos.

## Base de datos compartida (Supabase, gratis)

Con Supabase configurado, cada celular sigue guardando todo localmente (funciona aunque se corte el internet) y además sube sus datos a la nube unos segundos después de cada cambio. El **panel de admin** y la página de **Resultados** leen los datos de **todos los celulares** y se actualizan solos cada ~15–30 s. La revelación de rankings también se comparte.

1. Crea una cuenta y un proyecto en <https://supabase.com> (plan Free). Elige una región cercana y guarda la contraseña de la base que te pida (no la necesita la app).
2. En el proyecto: **SQL Editor → New query**, pega el contenido de [`supabase/schema.sql`](supabase/schema.sql) y pulsa **Run**.
3. En **Project Settings → API** (o **Connect**) copia:
   - **Project URL** → `VITE_SUPABASE_URL`
   - la clave **anon / public** (o *publishable*) → `VITE_SUPABASE_ANON_KEY`. **Nunca** uses la clave `service_role` / *secret*.
4. En GitHub: **Settings → Secrets and variables → Actions → New repository secret**, crea `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con esos valores.
5. **Actions → Deploy to GitHub Pages → Run workflow** (o haz cualquier push) para recompilar con la base activada.
6. Para probar en local, pon los mismos valores en tu `.env` y reinicia `npm run dev`.

Cómo saber que funciona: en el panel de admin aparece “☁ Todos los celulares”; en el menú del participante aparece “Guardado en la nube”.

> ⚠️ Alpha: con la clave pública cualquiera que inspeccione la app podría leer o escribir estas tablas (nombres, preguntas y respuestas del evento). Es aceptable para una prueba; para producción hace falta Supabase Auth y políticas por usuario. Los datos **demo** nunca se suben.

Antes del evento real, borra los datos de prueba en **Admin → Datos → Borrar base compartida** (pide escribir `BORRAR`).

## Variables de entorno

Copia `.env.example` a `.env` (ya viene uno creado para desarrollo):

```env
VITE_ADMIN_PASSWORD=unicornio-admin
```

| Variable              | Uso                                   | Valor por defecto si falta |
| --------------------- | ------------------------------------- | -------------------------- |
| `VITE_ADMIN_PASSWORD` | Contraseña del panel de administrador | `unicornio-admin`          |
| `VITE_SUPABASE_URL`   | URL del proyecto Supabase (opcional)  | vacío → solo local         |
| `VITE_SUPABASE_ANON_KEY` | Clave pública *anon* de Supabase (opcional) | vacío → solo local  |

Reinicia `npm run dev` después de cambiarla.

> ⚠️ **Seguridad:** la contraseña de admin se valida en el navegador y las variables `VITE_*` quedan incluidas en el bundle. Esta protección es **solo para pruebas locales de la Alpha** y **no constituye seguridad real de producción**. Antes de publicar, el acceso de admin debe validarse en un backend (p. ej. Supabase Auth + RLS).

## Cómo se usa

### Participantes
1. Abrir la app → escribir el nombre → **Start Networking**.
2. Se crea un participante con **id interno único** (el nombre no es el identificador; dos “María” no se mezclan).
3. La app recuerda la sesión en ese navegador. Desde el avatar (móvil) o la barra lateral (desktop) → **Cambiar participante** para cerrar la sesión local y que otra persona use el mismo dispositivo. En la pantalla de bienvenida aparece “Continuar como…” para retomar una sesión anterior.
4. **Registrar persona** (botón grande del inicio o `+` central): se escribe **solo el código** de la persona. Su nombre y área (QA, DEV o Seguridad) aparecen automáticamente y al confirmar se pasa directo a hacer preguntas. Si ya estaba registrada, lleva a seguir preguntándole.
5. **Hacer pregunta**: el participante escribe su propia pregunta (o la **dicta por voz** con “Dictar pregunta por voz”) y la respuesta. “Guardar y hacer otra pregunta” permite encadenar varias. En la ficha también se puede eliminar a la persona y agregar notas.
   - El dictado usa el reconocimiento de voz del navegador (Web Speech API): gratis, sin claves. Funciona en Chrome (Android/escritorio), Edge y Safari (iPhone); necesita HTTPS (GitHub Pages) o localhost, permiso de micrófono y conexión a internet. En Firefox el botón no aparece.

6. **Misiones**: tres misiones, se marcan como completadas y opcionalmente se asocian a una persona.
7. **Logros**: se desbloquean automáticamente, sin ventanas emergentes. Una burbuja roja con el número de logros nuevos aparece en “Logros” (como los mensajes sin leer) y se limpia al abrir la sección, donde los nuevos se marcan como “Nuevo”. Los secretos no aparecen en la lista hasta descubrirse.

### Lista de personas del evento (códigos)
Las personas registrables están en [`src/data/roster.ts`](src/data/roster.ts): 31 personas (códigos `01`–`27` y `30`–`33`) por orden de inscripción (columna *Timestamp*, con ajustes manuales), con su nombre y su área (QA, DEV o Seguridad). No se guardan correos.

Para agregar más, añade una línea `{ code: '34', name: '...', category: 'QA' | 'DEV' | 'SECURITY' }`, haz commit y push: GitHub Pages se vuelve a desplegar solo. Escribir “1” equivale a “01”.

### Administrador
1. Enlace discreto **Admin Access** en el footer → contraseña.
2. Pestañas: **Resumen** (estadísticas globales), **Participantes** (detalle por participante), **Rankings** (los 7 rankings, aunque estén ocultos) y **Datos** (exportar CSV, datos demo, reinicio).
3. **Revelar todos** hace visible la sección *Resultados* para los participantes; **Ocultar de nuevo** la retira.
4. La sesión de admin vive en `sessionStorage` (se cierra al cerrar la pestaña) y es independiente del nombre del participante: cambiar el nombre nunca da acceso al panel.

### Datos de demostración
En **Admin → Datos**: *Cargar datos demo* crea 8 participantes marcados como `demo`. *Limpiar datos demo* los elimina sin tocar datos reales. *Reiniciar todos los datos* borra todo lo guardado en ese navegador.

## Reglas de conteo (logros, rankings y estadísticas)

- Los contactos eliminados no cuentan (se borran junto con sus respuestas).
- Cada código cuenta una sola vez por participante (registrar el mismo código dos veces no es posible: lleva a su ficha).
- Contactos antiguos de la categoría “Otro” (eliminada) no cuentan.
- Las respuestas vacías no cuentan; una respuesta idéntica repetida a la misma persona cuenta una vez.
- Los empates comparten posición (1, 1, 3…) y se marcan como “Empate”.
- Los logros son permanentes: no se pierden si luego se elimina un contacto.
- **The Unicorn** (secreto) = 3 misiones completadas + 5 personas + al menos una persona de cada categoría + al menos 1 respuesta.

Logros y rankings son independientes de cualquier sistema de XP. *Networking XP — Coming Soon* es solo visual.

## Arquitectura

```
src/
├── components/   UI reutilizable (Logo, tarjetas, toast de logros, iconos…)
├── data/         Datos estáticos: categorías, roster de códigos, misiones, logros
├── hooks/        useDb, useSession, useParticipantData
├── layouts/      ParticipantLayout (nav inferior móvil / sidebar desktop), AdminLayout
├── pages/        Pantallas de participante y pages/admin
├── services/     Lógica de negocio y persistencia
│   ├── db.ts           ← ÚNICO punto de acceso a localStorage
│   ├── session.ts      ← participante activo + sesión de admin
│   ├── participants.ts, contacts.ts, answers.ts, missions.ts
│   ├── achievements.ts ← evaluación automática + eventos de desbloqueo
│   ├── stats.ts        ← métricas sin duplicados (base de todo el conteo)
│   ├── rankings.ts     ← 7 rankings + revelación
│   ├── export.ts       ← CSV
│   └── demo.ts         ← datos demo
├── types/        Modelo de datos (Participant, Contact, Answer, MissionProgress…)
└── utils/        ids, formato, CSV
```

- **Modelo de datos**: `Database` agrupa arrays equivalentes a tablas (`participants`, `contacts`, `answers`, `missions`, `achievements`) + `settings`. Todo registro lleva `participantId`.
- **Agregar un logro**: añadir un objeto a `src/data/achievements.ts` con su `check(stats)`.
- **Agregar un ranking**: añadir un objeto a `LEADERBOARDS` en `src/services/rankings.ts`.

### Migración futura a Supabase
Los componentes no tocan `localStorage`: llaman a funciones de `services/`. Para migrar:
1. Crear tablas equivalentes a `Database` en Supabase.
2. Reemplazar la implementación de `services/db.ts` (lectura/escritura/suscripción) y las funciones de los servicios por llamadas a Supabase (manteniendo sus firmas).
3. Mover la validación de admin y el flag `rankingsRevealed` al servidor (RLS).

## Limitaciones de la Alpha

- **Sin Supabase**, los datos solo existen en el navegador donde se crearon y el panel de admin solo ve ese navegador. **Con Supabase**, cada celular sube sus datos y el admin ve a todos (ver *Base de datos compartida*).
- El participante sigue identificándose por dispositivo: si cambia de celular o borra los datos del navegador, empieza de cero (sus datos ya subidos siguen visibles para el admin).
- Las pestañas del mismo navegador sí se sincronizan entre sí.
- Borrar los datos del navegador elimina la información.
- Sin cuentas ni autenticación de participantes (decisión de producto).
