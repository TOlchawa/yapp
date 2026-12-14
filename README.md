# Memoritta (`yapp`)

A full-stack shared-memory prototype for saving, organizing, and sharing information. The application includes user accounts, items, friends, questions, AI-assisted answers, and a mobile-friendly React interface.

**Status:** personal project under active development, not a finished production service.

## Tech stack

- Java 21 and Spring Boot;
- React, Redux, and Vite;
- MongoDB and Redis;
- Maven, npm, and GitHub Actions.

## Quick start

### 1. Clone

```bash
git clone https://github.com/TOlchawa/yapp.git
cd yapp
```

### 2. Start the backend

Requirements: JDK 21, Maven 3.8+, MongoDB, and Redis. Credentials and signing secrets are read from environment variables, never stored in the repository. For a local development instance:

```bash
cd server
export BACKEND_USERNAME='local-dev'
export BACKEND_PASSWORD='choose-a-local-password'
export JWT_SECRET="$(openssl rand -base64 48)"
mvn spring-boot:run
```

By default the server connects to `mongodb://localhost:27017/yapp-db` and Redis at `localhost:6379` without a password. Override `MONGODB_URI`, `REDIS_HOST`, `REDIS_PORT`, and `REDIS_PASSWORD` when needed. See [server/README.md](server/README.md) for CORS and optional OpenAI settings.

The backend listens on `http://localhost:9090` by default.

### 3. Start the frontend

In a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Vite prints the local address, normally `http://localhost:5173`. When using a local backend, point `BACKEND_URL` in `frontend/src/config.js` to `http://localhost:9090`. The camera preview requires HTTPS or `localhost` and browser permission.

## Tests and build

Frontend:

```bash
cd frontend
npm test
npm run test:coverage
npm run build
```

Backend unit tests:

```bash
mvn -pl server -am test
```

Integration tests use the `IT` suffix and require a running local application with its dependencies. See [server/README.md](server/README.md).

## API documentation

With the backend running locally, open:

**[http://localhost:9090/swagger-ui/index.html](http://localhost:9090/swagger-ui/index.html)**

The previously published online Swagger URL is no longer advertised because it does not currently provide the API documentation.

## Project documentation

- [Frontend setup and features](frontend/README.md)
- [Backend setup, integrations, and API notes](server/README.md)
- [Project manifest](MANIFEST.md)

## Deployment and releases

GitHub Actions workflows cover builds, tests, and server deployment. Production workflows use the `PROD` environment and repository secrets/variables; see `.github/workflows/` for their triggers and requirements.

`scripts/release.sh` collects commit messages, selects the next version, creates a tag, and uses GitHub CLI for a release when available.

Server restarts are run manually through the **Restart services** workflow. Production SSH uses `SSH_PRIVATE_KEY` and `SSH_KNOWN_HOSTS`; password-based SSH and disabled host verification are no longer supported. The production process must provide `BACKEND_USERNAME`, `BACKEND_PASSWORD`, `JWT_SECRET`, and the appropriate database/OpenAI environment variables.

## License

Licensed under [Apache License 2.0](LICENSE).
