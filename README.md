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

Requirements: JDK 21, Maven 3.8+, MongoDB, and Redis. Configure local database connections in `server/src/main/resources/application.yml`; see [server/README.md](server/README.md) for Redis, CORS, and OpenAI settings.

```bash
cd server
mvn spring-boot:run
```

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

`scripts/release.sh` collects commit messages, selects the next version, creates a tag, and uses GitHub CLI for a release when available. No public release is published yet.

## License

Licensed under [Apache License 2.0](LICENSE).
