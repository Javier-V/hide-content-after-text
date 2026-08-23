# Hide Content After Text

Userscript para Tampermonkey que elimina todo el contenido situado después de
una cadena configurable en uno o varios dominios.

## Funcionalidad

- Permite configurar varios dominios separados por `;`.
- Permite configurar varias cadenas de texto separadas por `;`.
- Si aparecen varias cadenas, utiliza la que esté situada primero en la página.
- No distingue entre mayúsculas y minúsculas.
- Detecta cadenas repartidas entre varias etiquetas HTML consecutivas.
- Vuelve a aplicar el recorte cuando una web añade contenido dinámicamente.
- Conserva la configuración anterior de las versiones previas del script.

## Instalación

1. Instala Tampermonkey en tu navegador.
2. Abre el archivo [`hide-after-text.user.js`](hide-after-text.user.js).
3. Copia su contenido en un nuevo userscript de Tampermonkey y guárdalo.
4. Desde el menú de Tampermonkey, selecciona **Configurar dominios y cadenas
   finales**.

Ejemplo de dominios:

```text
marca.com; as.com; elmundo.es
```

Ejemplo de cadenas:

```text
Fin del artículo; Última actualización; Publicidad
```

## Privacidad y permisos

El script declara `@match` para páginas HTTP y HTTPS porque Tampermonkey no
permite generar esos permisos dinámicamente a partir de la configuración. Antes
de inspeccionar o modificar el contenido, comprueba que el dominio actual esté
entre los configurados.

Los dominios y las cadenas se guardan localmente mediante el almacenamiento de
Tampermonkey. El script no contiene telemetría, peticiones de red ni envío de
datos a terceros.

## Limitaciones

- Actúa sobre la primera cadena encontrada en el orden del documento.
- Elimina nodos del DOM; recargar la página restaura el contenido original.
- No inspecciona contenido dentro de `iframe` ni Shadow DOM.
- No busca dentro de `script`, `style`, `noscript`, `template` o `textarea`.
