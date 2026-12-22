# Publicación en Google Play — El Rock de todos los Días

Guía operativa para crear la cuenta, generar el paquete Android, subir la app y cumplir con la prueba cerrada de Google Play.

## Decisiones ya tomadas

- **Tipo de cuenta recomendada:** personal (más rápida de verificar; requiere 12 testers durante 14 días antes de producción).
- **Costo:** $25 USD, pago único.
- **Package ID (definitivo):** `mx.com.elrockdetodoslosdias.app`
- **Nombre de la app:** `El Rock de todos los Días`
- **Versión inicial:** `versionCode 1` / `versionName 1.0.0`
- **URL del sitio:** https://elrockdetodoslosdias.com.mx
- **Política de privacidad:** https://elrockdetodoslosdias.com.mx/aviso-de-privacidad.html
- **Correo de contacto:** elrockdetodoslosdias@gmail.com
- **Correo de privacidad/prensa:** prensa@elrockdetodoslosdias.com.mx
- **Tecnología:** TWA (Trusted Web Activity) empaquetada con PWABuilder o Bubblewrap.

---

## 1. Lo que ya quedó listo en el repositorio

- `.nojekyll`: desactiva Jekyll en GitHub Pages para que se publique la carpeta `.well-known`.
- `.well-known/assetlinks.json`: estructura creada con el package ID. **Faltan reemplazar los dos placeholders de huellas SHA-256** cuando se genere el paquete y se obtenga la huella de Play Console.
- `aviso-de-privacidad.html`: actualizado con analítica (Google Analytics), publicidad (Google AdSense), almacenamiento local/likes (Supabase), radio (Zeno.fm), app Android, seguridad y menores de edad. Fecha: 21 de diciembre de 2026.
- `screenshots/feature-graphic-1024x500.jpg`: gráfico destacado para Play Store (1024×500, RGB, sin transparencia).
- `screenshots/play-01-inicio.jpg`, `play-02-musica.jpg`, `play-03-nota.jpg`, `play-04-fakir.jpg`: 4 capturas móviles 1080×1920 (9:16), RGB.
- `screenshots/home-mobile.jpg` y `home-desktop.jpg`: capturas PWA ya existentes; se pueden usar como apoyo.
- `icons/icon-512.png`: icono 512×512 RGB listo para la ficha.
- `manifest.json`, `sw.js`, iconos, service worker y página offline ya funcionando.

### Pendiente antes de publicar (requiere cuenta/llaves)

1. Generar el `.aab` firmado con el package ID indicado.
2. Reemplazar en `.well-known/assetlinks.json`:
   - `REEMPLAZAR_CON_SHA256_DE_UPLOAD_KEY`
   - `REEMPLAZAR_CON_SHA256_DE_PLAY_APP_SIGNING`
3. Subir el primer `.aab` a prueba interna.
4. Completar prueba cerrada con 12 testers durante 14 días (cuenta personal).
5. Promover a producción y esperar revisión de Google.

### Nota importante sobre anuncios

`index.html` incluye el script de **Google AdSense** (`ca-pub-3743543141376202`). Si los anuncios van a seguir activos, en Play Console hay que declarar **«Sí contiene anuncios»** y declarar los datos correspondientes en Seguridad de los datos. Si se prefiere publicar sin anuncios, hay que quitar ese script de `index.html` antes de generar el paquete y actualizar el aviso de privacidad para quitar la mención de AdSense.

---

## 2. Crear la cuenta de Google Play Console (personal)

1. Entrar a https://play.google.com/console con una cuenta de Google estable (idealmente la del proyecto o una cuenta que no se vaya a perder). Activar verificación en dos pasos.
2. Elegir **Crear cuenta de desarrollador** → tipo **Personal**.
3. Completar datos legales: nombre completo, dirección, teléfono. La dirección debe ser real y verificable.
4. Verificar identidad con INE/pasaporte o documento oficial; Google puede pedir comprobante de domicilio.
5. Aceptar el **Acuerdo de distribución para desarrolladores** y pagar los **$25 USD** con tarjeta.
6. Esperar la verificación (puede tardar de horas a 1–2 días).
7. En el perfil de desarrollador:
   - Nombre público de desarrollador: `El Rock de todos los Días` (si Google pide que coincida con la identidad, usar el nombre legal y mantener la marca en la ficha).
   - Correo de contacto: `elrockdetodoslosdias@gmail.com`.
   - Sitio web: `https://elrockdetodoslosdias.com.mx`.
8. Crear la app:
   - Nombre: `El Rock de todos los Días` (25 caracteres; el máximo es 30).
   - Idioma predeterminado: **Español (México)**.
   - Tipo: **App**; **Gratis**.
   - Aceptar las declaraciones de Play (lineamientos, leyes de exportación de EE. UU., etc.).

> El package ID no se escribe al crear la app: se toma del primer `.aab` que se sube. Por eso el paquete debe generarse exactamente con `mx.com.elrockdetodoslosdias.app`.

---

## 3. Generar el paquete Android (.aab)

### Opción A — PWABuilder (más rápido, recomendado para empezar)

1. Entrar a https://www.pwabuilder.com
2. Escribir `https://elrockdetodoslosdias.com.mx` y esperar el análisis.
3. **Package for stores → Android → Generate Package**.
4. En la configuración usar:
   - Package ID: `mx.com.elrockdetodoslosdias.app`
   - App name / launcher name: `El Rock de todos los Días`
   - Version: `1.0.0` (versionCode 1)
   - Dejar que genere el **signing key** (keystore) nuevo.
5. Descargar el ZIP y guardar en un lugar seguro (fuera del repo):
   - archivo `.aab` (se sube a Play Console)
   - keystore y contraseñas (no se suben al repo; respaldar en gestor de contraseñas)
   - `assetlinks.json` que genera PWABuilder (de ahí salen las huellas)

### Opción B — Bubblewrap CLI (control local)

Requisitos: Node.js y JDK 17.

```bash
npm install -g @bubblewrap/cli
bubblewrap init --manifest https://elrockdetodoslosdias.com.mx/manifest.json
bubblewrap build
```

Durante `init` indicar:

- Application ID: `mx.com.elrockdetodoslosdias.app`
- Display name: `El Rock de todos los Días`
- Launcher name: `El Rock`
- Version: `1.0.0`
- Generar keystore nuevo y guardar contraseñas/alias.

Al terminar se obtiene `app-release-bundle.aab` y la huella SHA-256 de la llave de firma.

> Usar la versión más reciente de PWABuilder/Bubblewrap. Play exige como mínimo target API 35 y, para apps nuevas creadas en la segunda mitad de 2026, ya se solicita API 36; las herramientas actuales generan el target reciente.

---

## 4. Subir el primer AAB y obtener las huellas SHA-256

1. Play Console → **Probar y publicar → Prueba interna → Crear nueva versión**.
2. Subir el archivo `.aab`.
3. Aceptar **Play App Signing** cuando lo pida (recomendado: Google administra la llave de firma de la app).
4. Completar nombre de versión y notas de la versión, guardar y crear la versión de prueba interna.
5. Ir a **Configuración → Integridad de la app** (o *App integrity*):
   - Copiar el **SHA-256 de la app signing key certificate** (el que firma Google Play).
   - Copiar también el **SHA-256 de la upload key certificate** (la llave local con la que se genera el `.aab`; PWABuilder la muestra o se obtiene con `keytool -list -v -keystore ...`).
6. Editar `.well-known/assetlinks.json` y reemplazar los placeholders por las dos huellas (formato con dos puntos, por ejemplo `AB:CD:...`):

```json
[
  {
    "relation": [
      "delegate_permission/common.handle_all_urls"
    ],
    "target": {
      "namespace": "android_app",
      "package_name": "mx.com.elrockdetodoslosdias.app",
      "sha256_cert_fingerprints": [
        "SHA256_UPLOAD_KEY",
        "SHA256_PLAY_APP_SIGNING"
      ]
    }
  }
]
```

7. Hacer commit y push a `main` (GitHub Pages lo publica).
8. Verificar que quede accesible:

```powershell
curl.exe -i https://elrockdetodoslosdias.com.mx/.well-known/assetlinks.json
```

Debe responder `HTTP/1.1 200`, con `content-type: application/json` y sin redirección al HTML del sitio.

Validación oficial de Google:

```
https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://elrockdetodoslosdias.com.mx&relation=delegate_permission/common.handle_all_urls
```

Debe listar el statement con `mx.com.elrockdetodoslosdias.app` y las huellas.

---

## 5. Probar en prueba interna

1. Play Console → Prueba interna → **Testers** → agregar el correo propio y copiar el **opt-in link**.
2. Abrir ese enlace en un Android real con Chrome actualizado, aceptar la invitación e instalar.
3. Verificar en la app instalada:
   - Abre a pantalla completa, **sin barra de direcciones de Chrome**.
   - El reproductor de radio se ve fijo abajo y se mantiene al hacer scroll.
   - El indicador `ESTÁS EN: …` cambia según la sección/nota.
   - La radio reproduce y sigue sonando al navegar.
   - Botones de compartir, enlaces externos, formularios y aviso de privacidad abren bien.
   - Back de Android navega correctamente dentro del sitio.
   - Funciona sin conexión con lo ya cacheado.

Si aparece la barra de Chrome y no se quita:

- Confirmar que el package ID sea exactamente `mx.com.elrockdetodoslosdias.app`.
- Confirmar que la huella incluida sea la **app signing key de Play Console**, no solo la local.
- Confirmar que `assetlinks.json` responda 200 JSON en la URL exacta del dominio, sin redirección.
- Actualizar `assetlinks.json`, esperar la publicación y reinstalar la app desde el enlace de prueba.

---

## 6. Prueba cerrada: 12 testers durante 14 días

Para cuentas personales nuevas, Google exige 12 testers reales, opt-in y con la app instalada de forma continua durante 14 días antes de habilitar producción. Conviene conseguir **14–15 personas** por si alguna abandona.

### Cómo organizarlo

- **Día 0:** crear la pista **Prueba cerrada** en Play Console y subir el mismo `.aab` de prueba interna (o una versión nueva con `versionCode` incrementado).
- Crear la lista de testers con correos de Gmail reales de cada persona.
- Enviar el opt-in link y estas instrucciones:
  1. Aceptar la invitación con su cuenta de Google.
  2. Instalar la app desde Play Store.
  3. Dejarla instalada y abrirla al menos 2 veces por semana durante 14 días.
  4. Probar radio, notas, secciones, modo sin conexión y reportar cualquier error.
- **Días 1–14:** no quitar testers ni pedirles que desinstalen. Revisar que sigan apareciendo como opt-in en Play Console.
- **Día 14:** confirmar que al menos 12 sigues activos y opt-in. Play Console → Producción → solicitar acceso; responder el cuestionario de prueba cerrada con lo que realmente probaron.
- Esperar la aprobación de producción y luego crear la versión de producción.

### Tabla de control de testers

| # | Nombre | Correo Google | Celular Android | Versión Android | Fecha opt-in | Día 14 | Feedback / incidencias |
|---|--------|---------------|-----------------|-----------------|--------------|--------|------------------------|
| 1 |  |  |  |  |  |  |  |
| 2 |  |  |  |  |  |  |  |
| 3 |  |  |  |  |  |  |  |
| 4 |  |  |  |  |  |  |  |
| 5 |  |  |  |  |  |  |  |
| 6 |  |  |  |  |  |  |  |
| 7 |  |  |  |  |  |  |  |
| 8 |  |  |  |  |  |  |  |
| 9 |  |  |  |  |  |  |  |
| 10 |  |  |  |  |  |  |  |
| 11 |  |  |  |  |  |  |  |
| 12 |  |  |  |  |  |  |  |
| 13 (reserva) |  |  |  |  |  |  |  |
| 14 (reserva) |  |  |  |  |  |  |  |

Reglas prácticas:

- Deben ser personas reales con cuentas Google reales; no sirven cuentas propias duplicadas ni emuladores.
- Al menos la mayoría con Android 9+ y Chrome actualizado; si alguien tiene Android antiguo, sirve para detectar fallas.
- No cambiar de correo ni reinstalar con otra cuenta durante los 14 días.
- Llevar registro de bugs y corregirlos antes de producción.

---

## 7. Ficha de Play Store (textos listos)

- **Nombre:** `El Rock de todos los Días`
- **Descripción corta (75 caracteres):**

```
Rock, metal y underground mexicano: notas, escena nacional y radio en vivo.
```

- **Descripción completa:**

```
El Rock de todos los Días es el archivo independiente de rock, metal y cultura underground mexicana. Notas, reseñas, estrenos, entrevistas y reportajes sobre bandas emergentes y consagradas, escena nacional, conciertos y festivales.

En la app encontrarás:
• Radio en vivo las 24 horas.
• Notas y reseñas de discos, estrenos y conciertos.
• Entrevistas y coberturas de la escena nacional.
• Secciones de música, escena, Bytemos (tecnología, gaming y cómics), cultura, pantallas y Toy Rockeando.
• Archivo histórico de notas desde 2018.
• «Me gusta» en las notas que te muevan.
• Acceso sin conexión a las secciones ya visitadas.

La app muestra la sección en la que estás y te permite seguir escuchando la radio mientras navegas. No necesitas crear una cuenta: todo el contenido es de acceso libre.

El rock no muere, se reproduce en los que se atreven a escucharlo.

Sitio web: https://elrockdetodoslosdias.com.mx
Contacto: elrockdetodoslosdias@gmail.com
```

- **Categoría:** `Música y audio` (alternativa: `Entretenimiento`; evitar `Noticias y revistas` si no se quiere entrar a declaraciones adicionales de noticias).
- **Correo de contacto:** `elrockdetodoslosdias@gmail.com`
- **Sitio web:** `https://elrockdetodoslosdias.com.mx`
- **Política de privacidad:** `https://elrockdetodoslosdias.com.mx/aviso-de-privacidad.html`
- **Etiquetas sugeridas:** rock, música, radio, cultura, México, underground, escena nacional.

### Gráficos

| Recurso | Archivo | Especificación |
|---|---|---|
| Icono de la ficha | `icons/icon-512.png` | 512×512 PNG RGB |
| Gráfico destacado | `screenshots/feature-graphic-1024x500.jpg` | 1024×500 JPG RGB |
| Captura 1 (Inicio + radio) | `screenshots/play-01-inicio.jpg` | 1080×1920 JPG |
| Captura 2 (Música) | `screenshots/play-02-musica.jpg` | 1080×1920 JPG |
| Captura 3 (Nota Kinto Sol) | `screenshots/play-03-nota.jpg` | 1080×1920 JPG |
| Captura 4 (Nota Fakir) | `screenshots/play-04-fakir.jpg` | 1080×1920 JPG |

Orden recomendado en Play Console: 01 → 02 → 03 → 04. Las capturas `home-mobile.jpg` y `home-desktop.jpg` quedan como respaldo.

---

## 8. Contenido de la app: respuestas sugeridas para Play Console

Estas respuestas deben coincidir con el aviso de privacidad y con lo que realmente hace la app.

| Sección de Play Console | Respuesta sugerida |
|---|---|
| Política de privacidad | `https://elrockdetodoslosdias.com.mx/aviso-de-privacidad.html` |
| Acceso a la app | Todo el contenido es público, sin inicio de sesión ni credenciales especiales. |
| Anuncios | **Sí contiene anuncios** si se mantiene AdSense en `index.html`; **No** si se elimina el script antes de publicar. |
| Clasificación de contenido | Completar el cuestionario IARC con sinceridad (contenido de música/cultura; sin violencia gráfica, apuestas ni contenido sexual). Marcar que **no está diseñada para familias**. |
| Público objetivo | **13 años o más** (recomendado; no seleccionar «Diseñada para familias» ni grupos de menores de 13). Debe coincidir con el aviso de privacidad. |
| Seguridad de los datos | **Sí recopila datos.** Ver detalle abajo. |
| App gubernamental / financiera / salud | No. |

### Seguridad de los datos (respuestas sugeridas, revisar contra la app real)

- **¿Recopila o comparte datos?** Sí.
- **Actividad de la app → Interacciones en la app:** recopiladas y compartidas con Google Analytics; finalidad: analítica. Si AdSense está activo, revisar también finalidad publicidad.
- **Actividad de la app → Otras acciones:** si se consideran los «me gusta» (conteo anónimo vía Supabase), recopiladas para funcionalidad de la app.
- **Identificadores del dispositivo u otros identificadores:** recopilados/compartidos por Google Analytics y AdSense; finalidad: analítica y publicidad. (En la web son cookies/identificadores del navegador; en la TWA aplican los mismos servicios web).
- **Ubicación aproximada:** si se declara la inferida por IP de Google Analytics/AdSense; finalidad: analítica/publicidad. Revisar la configuración real de Google Analytics y AdSense antes de marcar.
- **Información personal de los formularios (nombre, correo, archivos):** recopilada solo si la persona decide enviar «Manda tu estreno» o «Solicita una entrevista» mediante Google Forms; finalidad: funcionalidad de la app / comunicación con el desarrollador; el envío es opcional.
- **¿Los datos se cifran en tránsito?** Sí (HTTPS).
- **¿El usuario puede solicitar la eliminación de sus datos?** Sí; indicar el correo `prensa@elrockdetodoslosdias.com.mx` y el aviso de privacidad.
- **¿Los datos se comparten con terceros?** Sí con proveedores como Google (Analytics/AdSense/Forms) y Supabase según corresponda; debe coincidir con el aviso de privacidad.

> Si se desactiva AdSense o se quita Google Analytics, actualizar tanto las respuestas de Seguridad de los datos como el aviso de privacidad.

---

## 9. Producción y revisión

1. Con la prueba cerrada aprobada, crear la versión de **Producción** con el `.aab` (mismo o con `versionCode` mayor si se corrigió algo).
2. Completar notas de la versión y revisar que la ficha no tenga campos pendientes (Play Console muestra advertencias en amarillo/rojo).
3. Enviar a revisión. La primera revisión puede tardar de días a un par de semanas.
4. Cuando aprueben, elegir implementación (100 % o gradual). Recomendado: revisar primero el panel y la instalación desde la ficha pública.

### Actualizaciones futuras

- Cambios de contenido, notas, portadas, secciones o radio **no requieren actualizar la app**: se actualizan en el sitio y la TWA muestra la versión nueva.
- Solo se requiere nuevo `.aab` si cambia el package, la firma, el icono/ nombre nativo, la versión de la app o alguna función nativa.
- Cada actualización debe subir `versionCode` (2, 3, 4…).
- Guardar siempre el keystore/upload key y contraseñas: sin ellos no se pueden firmar actualizaciones (aunque con Play App Signing se puede solicitar cambio de upload key).

---

## 10. Checklist rápido

- [ ] Crear cuenta personal de Play Console ($25 USD) y verificar identidad.
- [ ] Crear app `El Rock de todos los Días` (español México, gratis).
- [ ] Generar `.aab` con package `mx.com.elrockdetodoslosdias.app` (PWABuilder o Bubblewrap).
- [ ] Guardar keystore y contraseñas fuera del repo.
- [ ] Subir `.aab` a prueba interna; aceptar Play App Signing.
- [ ] Copiar SHA-256 de app signing key y upload key a `.well-known/assetlinks.json`.
- [ ] Hacer commit/push y validar `https://elrockdetodoslosdias.com.mx/.well-known/assetlinks.json` (200 JSON) y la API de Digital Asset Links.
- [ ] Probar app instalada desde prueba interna (sin barra de Chrome, radio, secciones, offline).
- [ ] Reclutar 12–14 testers reales y ejecutar prueba cerrada 14 días continuos.
- [ ] Completar ficha: textos, icono, feature graphic, capturas, categoría y contacto.
- [ ] Completar contenido: privacidad, anuncios, clasificación, público objetivo y Seguridad de los datos.
- [ ] Solicitar acceso a producción y enviar revisión.
