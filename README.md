# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

## Deployment con Vercel y GitHub Actions

Este proyecto está configurado para desplegarse automáticamente en Vercel usando GitHub Actions.

### Configuración Inicial

Ya tienes un proyecto en Vercel: [active-gym-front](https://vercel.com/cristiancapa20-5355s-projects/active-gym-front)

1. **Instalar Vercel CLI y hacer login:**
   ```bash
   npm install -g vercel
   vercel login
   ```

2. **Vincular el proyecto local con tu proyecto existente en Vercel:**
   ```bash
   cd gym-frontend
   vercel link
   ```
   - Te preguntará si quieres vincular a un proyecto existente → Selecciona **Sí**
   - Selecciona el proyecto **active-gym-front**
   - Esto creará un archivo `.vercel/project.json` con el `projectId` y `orgId`

3. **Obtener los IDs necesarios:**
   ```bash
   cat .vercel/project.json
   ```
   Verás algo como:
   ```json
   {
     "projectId": "prj_xxxxxxxxxxxxx",
     "orgId": "team_xxxxxxxxxxxxx"
   }
   ```

4. **Obtener el Access Token de Vercel:**
   - Ve a [Vercel Settings > Tokens](https://vercel.com/account/tokens)
   - Crea un nuevo token (si no tienes uno) y cópialo

5. **Configurar Secrets en GitHub:**
   - Ve a tu repositorio en GitHub: `Settings > Secrets and variables > Actions`
   - Agrega los siguientes secrets (obligatorios):
     - `VERCEL_TOKEN`: Tu token de acceso de Vercel
     - `VERCEL_ORG_ID`: El `orgId` del archivo `.vercel/project.json` (ej: `team_xxxxxxxxxxxxx`)
     - `VERCEL_PROJECT_ID`: El `projectId` del archivo `.vercel/project.json` (ej: `prj_xxxxxxxxxxxxx`)
   - Secrets opcionales (recomendados si tienes problemas de permisos):
     - `VERCEL_GIT_EMAIL`: El email de tu cuenta de Vercel (para evitar errores de permisos)
     - `VERCEL_GIT_NAME`: Tu nombre (opcional)

### Workflows

- **Preview Deployments**: Se ejecutan automáticamente cuando haces push a cualquier branch excepto `main`
- **Production Deployments**: Se ejecutan automáticamente cuando haces push o merge a `main`

Los workflows están en `.github/workflows/`:
- `preview.yaml`: Para deployments de preview
- `production.yaml`: Para deployments de producción

### Nota Importante

Los workflows desplegarán automáticamente a tu proyecto existente en Vercel. No necesitas crear un nuevo proyecto.

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
