# 🧪 Cypress Test Suite - Demoblaze

<div align="center">

![Cypress](https://img.shields.io/badge/Cypress-13.6.2-17202C?style=for-the-badge&logo=cypress&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)

**Suite de pruebas automatizadas E2E y API para Demoblaze**

[Instalación](#-instalación) • [Ejecución](#-ejecución-de-tests) • [Estructura](#-estructura-del-proyecto) • [Reportes](#-reportes)

</div>

---

## 📋 Descripción

Este proyecto contiene una suite completa de pruebas automatizadas para la aplicación web [Demoblaze](https://www.demoblaze.com/), desarrollada como parte de una evaluación técnica para el rol de **QA Automation Engineer (SDET)**.

### Alcance de las Pruebas

| Tipo | Descripción | Archivo |
|------|-------------|---------|
| **E2E** | Flujo completo de compra con 2 productos | `e2e-purchase.cy.js` |
| **API** | Pruebas de endpoints de autenticación | `api-auth.cy.js` |

---

## 🚀 Instalación

### Prerrequisitos

- **Node.js** v18.x o superior
- **npm** v9.x o superior (incluido con Node.js)
- **Git** (opcional, para clonar el repositorio)

### Pasos de Instalación

1. **Clonar el repositorio** (o descargar el código)
   ```bash
   git clone <url-del-repositorio>
   cd cypress-demoblaze-tests
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno** (opcional)
   ```bash
   # Copiar archivo de ejemplo
   cp .env.example .env
   
   # Editar según sea necesario
   # Las variables por defecto funcionan correctamente
   ```

4. **Verificar instalación**
   ```bash
   npx cypress verify
   ```

---

## 🎯 Ejecución de Tests

### Modo Interactivo (Cypress Test Runner)

Abre la interfaz gráfica de Cypress para ejecutar pruebas interactivamente:

```bash
npm run cy:open
```

### Modo Headless (CLI)

Ejecuta todas las pruebas en modo headless:

```bash
npm run cy:run
```

### Ejecutar Tests Específicos

```bash
# Solo pruebas E2E (flujo de compra)
npm run cy:run:e2e

# Solo pruebas API (autenticación)
npm run cy:run:api
```

### Ejecutar con Navegador Específico

```bash
# Chrome
npm run cy:run:chrome

# Firefox
npm run cy:run:firefox

# Con interfaz visible (headed)
npm run cy:run:headed
```

### Ejecutar un Spec Específico

```bash
npx cypress run --spec "cypress/e2e/e2e-purchase.cy.js"
```

---

## 📁 Estructura del Proyecto

```
cypress-demoblaze-tests/
├── 📁 cypress/
│   ├── 📁 e2e/                    # Archivos de pruebas (specs)
│   │   ├── 📄 e2e-purchase.cy.js  # Tests E2E - Flujo de compra
│   │   └── 📄 api-auth.cy.js      # Tests API - Autenticación
│   │
│   ├── 📁 fixtures/               # Datos de prueba estáticos
│   │   ├── 📄 products.json       # Catálogo de productos
│   │   ├── 📄 checkout.json       # Datos de checkout
│   │   └── 📄 users.json          # Datos de usuarios
│   │
│   ├── 📁 pages/                  # Page Object Model
│   │   ├── 📄 HomePage.js         # PO - Página principal
│   │   ├── 📄 ProductPage.js      # PO - Detalle de producto
│   │   ├── 📄 CartPage.js         # PO - Carrito de compras
│   │   └── 📄 index.js            # Exportaciones centralizadas
│   │
│   ├── 📁 support/                # Archivos de soporte
│   │   ├── 📄 commands.js         # Comandos personalizados
│   │   └── 📄 e2e.js              # Configuración global
│   │
│   ├── 📁 screenshots/            # Capturas en fallos (gitignored)
│   ├── 📁 videos/                 # Grabaciones (gitignored)
│   └── 📁 reports/                # Reportes Mochawesome (gitignored)
│
├── 📄 cypress.config.js           # Configuración de Cypress
├── 📄 package.json                # Dependencias y scripts
├── 📄 .env.example                # Ejemplo de variables de entorno
├── 📄 .gitignore                  # Archivos ignorados por Git
├── 📄 README.md                   # Este archivo
└── 📄 CONCLUSIONES.md             # Hallazgos técnicos
```

---

## 🏗️ Arquitectura y Patrones

### Page Object Model (POM)

Se implementa el patrón **Page Object Model** para encapsular:
- **Selectores**: Centralizados por página
- **Acciones**: Métodos reutilizables
- **Verificaciones**: Assertions encapsuladas

```javascript
// Ejemplo de uso
import HomePage from '../pages/HomePage';

HomePage.visit()
  .selectCategory('laptops')
  .clickProduct('MacBook air');
```

### Comandos Personalizados

Se extiende Cypress con comandos custom para operaciones comunes:

```javascript
// Generar usuario aleatorio
cy.generateRandomUser().then(user => { ... });

// API helpers
cy.apiSignup(username, password);
cy.apiLogin(username, password);
```

### Gestión de Datos

| Método | Uso |
|--------|-----|
| **Fixtures** | Datos estáticos (productos, checkout) |
| **Faker.js** | Generación dinámica (usuarios, emails) |
| **Env Variables** | Configuración de entorno |

---

## 📊 Reportes

### Mochawesome Reporter

Los reportes se generan automáticamente en `cypress/reports/`:

```bash
# Ejecutar tests con reporte
npm run test:report

# Abrir reporte generado
# El archivo HTML estará en cypress/reports/
```

### Artefactos de Ejecución

- **Screenshots**: Se capturan automáticamente en fallos
- **Videos**: Se graban todas las ejecuciones headless
- **Logs**: Disponibles en la consola y archivos JSON

---

## ⚙️ Configuración

### Archivo `cypress.config.js`

| Parámetro | Valor | Descripción |
|-----------|-------|-------------|
| `baseUrl` | `https://www.demoblaze.com` | URL base E2E |
| `env.apiUrl` | `https://api.demoblaze.com` | URL base API |
| `defaultCommandTimeout` | `10000` | Timeout de comandos |
| `retries.runMode` | `2` | Reintentos en CI |
| `video` | `true` | Grabación de video |

### Variables de Entorno

```bash
# .env
CYPRESS_BASE_URL=https://www.demoblaze.com
CYPRESS_API_URL=https://api.demoblaze.com
CYPRESS_EXISTING_USER=testuser_demoblaze
CYPRESS_EXISTING_PASSWORD=Test@123
```

---

## 🧪 Casos de Prueba

### E2E - Flujo de Compra

| # | Caso de Prueba | Estado |
|---|----------------|--------|
| 1 | Flujo completo de compra con 2 productos | ✅ |
| 2 | Persistencia de carrito tras navegación | ✅ |
| 3 | Cálculo correcto del total | ✅ |
| 4 | Eliminación de productos del carrito | ✅ |
| 5 | Navegación por categorías | ✅ |
| 6 | Validación de datos de producto | ✅ |

### API - Autenticación

| # | Caso de Prueba | Estado |
|---|----------------|--------|
| 1 | Signup: Usuario nuevo (aleatorio) | ✅ |
| 2 | Signup: Error usuario existente | ✅ |
| 3 | Login: Credenciales correctas | ✅ |
| 4 | Login: Usuario inexistente | ✅ |
| 5 | Login: Contraseña incorrecta | ✅ |
| 6 | Seguridad: SQL Injection | ✅ |
| 7 | Seguridad: XSS Attempt | ✅ |
| 8 | Performance: Tiempos de respuesta | ✅ |

---

## 🔧 Troubleshooting

### Problemas Comunes

**Error: "Timed out waiting for element"**
```bash
# Aumentar timeout en cypress.config.js
defaultCommandTimeout: 15000
```

**Error: Pruebas de API fallando**
```bash
# Verificar conectividad
curl -X POST https://api.demoblaze.com/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test"}'
```

**Error: "Cannot find module"**
```bash
# Reinstalar dependencias
rm -rf node_modules
npm install
```

---

## 📝 Scripts Disponibles

| Script | Comando | Descripción |
|--------|---------|-------------|
| `cy:open` | `npm run cy:open` | Abre Cypress GUI |
| `cy:run` | `npm run cy:run` | Ejecuta todos los tests headless |
| `cy:run:e2e` | `npm run cy:run:e2e` | Solo tests E2E |
| `cy:run:api` | `npm run cy:run:api` | Solo tests API |
| `cy:run:chrome` | `npm run cy:run:chrome` | Tests en Chrome |
| `cy:run:firefox` | `npm run cy:run:firefox` | Tests en Firefox |
| `cy:run:headed` | `npm run cy:run:headed` | Tests con GUI visible |
| `test` | `npm test` | Alias de cy:run |
| `test:report` | `npm run test:report` | Tests con reporte Mochawesome |

---

## 🤝 Buenas Prácticas Implementadas

- ✅ **Page Object Model** para mantenibilidad
- ✅ **Generación de datos aleatorios** para independencia de tests
- ✅ **Manejo de excepciones** no críticas del sitio
- ✅ **Documentación** de código con JSDoc
- ✅ **Variables de entorno** para configuración
- ✅ **Reintentos automáticos** para estabilidad
- ✅ **Esperas explícitas** en lugar de `cy.wait()` con tiempos fijos
- ✅ **Assertions robustas** verificando status y body
- ✅ **Separación de concerns** (datos, lógica, tests)

---

## 👤 Autor

**QA Automation Engineer**  
Evaluación Técnica - SDET Position

---

## 📄 Licencia

Este proyecto fue creado para propósitos de evaluación técnica.

---

<div align="center">
  
**[⬆ Volver arriba](#-cypress-test-suite---demoblaze)**

</div>
