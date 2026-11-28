# SmartTaste

**SmartTaste** es una aplicación web full-stack diseñada para reducir el desperdicio de alimentos y facilitar la planeación de comidas. A partir de los ingredientes que el usuario tiene disponibles en casa, la aplicación utiliza inteligencia artificial (**Google Gemini API**) para generar **3 propuestas de recetas prácticas en español**, adaptadas a los ingredientes prioritarios (próximos a caducar), el enfoque nutricional deseado y el tiempo máximo de preparación.

> **Nota de entrega:** Avance funcional desarrollado para la materia de **Programación para Internet**.

---

## Características principales

- **Gestión de inventario disponible:** Permite agregar ingredientes disponibles y marcar cuáles son **prioritarios/urgentes** para que la IA los utilice primero.
- **Filtros personalizados:** Selección de **enfoque nutricional** (por ejemplo, equilibrado, alto en proteína, ligero, etc.) y **tiempo máximo de preparación**.
- **Generación de recetas con IA:** El backend consulta la API de Google Gemini (`gemini-3.8-flash`) con un esquema JSON estructurado para devolver 3 recetas completas con:
  - Nombre del platillo y tiempo estimado de preparación.
  - Información nutricional aproximada (calorías, proteínas y carbohidratos).
  - Lista de ingredientes necesarios e identificación de **ingredientes faltantes**.
  - Pasos claros de preparación.
- **Lista de faltantes:** Agrupa los ingredientes que hacen falta para cocinar y permite copiarlos fácilmente.
- **Persistencia local de recetas:** Permite guardar recetas favoritas, consultarlas y eliminarlas mediante un archivo JSON en el servidor (`recetas_guardadas.json`).

---

## Vista previa de la aplicación

### Pantalla principal
![Vista principal de SmartTaste](./screenshots/inicio.png)

---

## Arquitectura y estructura del proyecto

El proyecto está dividido en una arquitectura cliente-servidor (**Frontend** estático y **Backend** en Node.js/Express):

```text
Proyecto-Final-SmartTaste/
├── backend/
│   ├── server.js              # Servidor Express, conexión con Gemini API y rutas REST
│   ├── package.json           # Dependencias y configuración del proyecto Node.js
│   ├── package-lock.json      # Versiones exactas de las dependencias
│   └── .env.example           # Plantilla de variables de entorno requeridas
├── frontend/
│   ├── index.html             # Estructura principal de la interfaz web
│   ├── styles.css             # Estilos visuales y diseño responsivo
│   └── app.js                 # Lógica del cliente, manejo del DOM y peticiones fetch al backend
├── screenshots/
│   └── inicio.png             # Captura de pantalla de la interfaz principal
├── .gitignore                 # Exclusión de node_modules, .env y archivos temporales
└── README.md                  # Documentación completa del proyecto
