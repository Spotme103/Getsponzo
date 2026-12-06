# GetSponzo · código fuente (respaldo)

Estos 4 archivos permiten reconstruir `getsponzo.html` si algún día se pierde o hay que cambiarlo.

| Archivo | Qué es |
|---|---|
| base.html | La app v13 original (la base). |
| v135.jsx | Todo lo que se agregó después (v13.5 a v13.9), escrito en React. |
| compile.js | Convierte v135.jsx en v135.js (JavaScript normal). |
| patch.py | Mezcla base.html + v135.js y produce getsponzo.html. |

## Cómo reconstruir (lo hace un programador o Claude)
```
npm install @babel/standalone
node compile.js v135.jsx v135.js
python3 patch.py          # crea getsponzo.html
```

## Dónde guardarlos
En GitHub (repositorio Getsponzo), crea una carpeta llamada `fuente` y sube ahí los 5 archivos.
No afectan la página: getsponzo.com sigue usando solo `getsponzo.html`.
