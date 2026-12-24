# Industrial Medellín

Web estudiantil de Ingeniería Industrial, UNAL sede Medellín. Hermana de las webs de Sistemas, Eléctrica, Civil y Minas. No es un sitio oficial de la Universidad.

## Correrla

```sh
npm install
npm run dev      # desarrollo
npm run build    # deja la web en dist/
npm test         # pruebas (necesita dist/ y Google Chrome instalado)
npm run marca    # vuelve a generar los íconos y la tarjeta social desde los SVG del manual
```

Es un sitio estático de Astro. Trae el flujo para GitHub Pages (`.github/workflows/pages.yml`; en Settings → Pages la fuente debe ser «GitHub Actions») y también funciona en Vercel. La dirección sale sola; para compilarla con otra: `SITIO=https://ejemplo.com/carpeta npm run build`.

## Qué cambiar y dónde

| Para cambiar | Archivo |
|---|---|
| Contacto, grupo de WhatsApp, grupos estudiantiles y datos del programa | `src/data/sitio.js` |
| Materias, prerrequisitos, semestres y créditos | `src/data/malla/` |
| Horarios de los buses | `src/data/intercampus.json` y las láminas `public/img/l-*.webp` |
| Convenios | `src/data/convenios/` |
| Guías, calendario, preguntas y glosario | `src/data/info.json` |
| Fotos y sus créditos | `src/data/fotos.js` y `public/img/fotos/` |
| Colores, letras, espacios y tiempos | `src/styles/tokens.css` |

**Cada semestre:** actualiza `intercampus.json` (horarios, `semestre` y `finPeriodo`) y el calendario de `info.json`.

## Privacidad

No hay cuentas, servidor ni analítica. La historia académica, las notas y los PDF se procesan en el navegador; lo que se recuerda queda ahí, y `src/scripts/memoria.js` es el único archivo que lo toca.

## Pruebas

| Archivo | Revisa |
|---|---|
| `01-marca` | Logos oficiales sin cambios, paleta, contraste e íconos |
| `02-estilo` | Tokens, espaciado, letra, movimiento, CSS sin uso o repetido |
| `03-arquitectura` | Estructura, tamaño de archivos, código duplicado, datos en un solo lugar |
| `04-malla`, `05-calculos` | Plan 3537 (174 créditos) y lógica |
| `06-paginas` | Contenido, enlaces, SEO |
| `07-visual` | Celular, tableta y computador en Chrome |
| `08-funciones` | Lo que una persona hace en cada sección |
| `09-rediseno` | Fotos reales con crédito, sin mascota ni adornos, malla e información como en Sistemas |
| `10-carpeta` | Que funcione dentro de una carpeta, como en GitHub Pages |
| `11-apartados` | Que ningún apartado esté vacío, a medias o roto |
| `12-interactivos` | La tarjeta del perfil del egresado y la galería en movimiento |

## Autoría

Creación y desarrollo: Santiago Escobar Arias. Ver [LICENSE](LICENSE) y [MARCA.md](MARCA.md).
