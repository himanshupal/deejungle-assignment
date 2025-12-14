# Task Management

Task management API written in typescript, supports user auth with JWT, CRUD & listing of tasks with soft delete feature.

## Prerequisites

- MySQL Server, either local or remote

## Major dependencies & reason for using them

- [TypeORM](https://typeorm.io) - Change detection for migration generation, soft delete, provides a lot of control
- [Express](https://expressjs.com) - HTTP server for easy routes handling
- [Pino](https://getpino.io) - Fast logger with support for multiple transports
- [Argon2](https://github.com/ranisalt/node-argon2) - Secure password hashing resistant to multiple types of attacks
- [Zod](https://zod.dev) - Schema validator for incoming data from user side
- [Yaml](https://eemeli.org/yaml) - YAML to JS parser to be used in API documentation
- [Jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) - Library for signing & verifying the JWT
- [Jest](https://jestjs.io) - For testing the application
- [Supertest](https://github.com/forwardemail/supertest) - Library for testing HTTP endpoints
- [Faker](https://fakerjs.dev) - For generating fake data during testing

## How to setup locally?

- Clone the repo
- Install node 24 if not already present in system
  - Try using [nvm](https://github.com/nvm-sh) if doing fresh installation
- Install yarn if not present using `npm i -g yarn`
  - This project uses zero-install feature of yarn 3+ which stores the cache with source code for immutable dependency resolution, thus it is strongly recommended to stick to yarn
- Install project dependencies using `yarn install`
- Copy [.env.example](./.env.example) to `.env` & update below variables
  - `DB_CONNECTION_URL` - mySQL connection url in standard form
  - `JWT_SECRET_KEY` - random key used to generate [JWT](https://jwt.io) for authentication
- Start the development server
- Open browser & open [http://localhost:{port}/docs](http://localhost:1234/docs) replacing port with the override in `.env` file or default value of `1234`
  - You'll get the live **API docs** here

## Available project commands

| Command                          | Action                                                                                                |
| -------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `yarn dev`                       | Start the development server                                                                          |
| `yarn clean`                     | Remove build files; if present                                                                        |
| `yarn build`                     | Buils the project with output store in **dist** folder                                                |
| `yarn test`                      | Start project testing                                                                                 |
| `yarn migration:up`              | Execute any pending migrations; only needed if auto migrations are disabled with `SKIP_DB_MIGRATIONS` |
| `yarn migration:down`            | Reverts the changes done on database in last migration                                                |
| `yarn migration:create <name>`   | Create empty migration file with provided `<name>`                                                    |
| `yarn migration:generate <name>` | Generate latest migration file with provided `<name>` based on changes in DB entities                 |

## Project structure

- [src/index.ts](src/index.ts) is the entrypoint for the app, it handles the cors config, api docs, health check, & routes orchestration
- [src/logger.ts](src/logger.ts) exports the logger module
- [src/utils.ts](src/utils.ts) exports various utility functions for pwd hashing & auth token generation
- [src/config.ts](src/config.ts) exports common configuration values
- [src/routes](src/routes) contains all the app endpoints; only v1 for now
  - `src/routes/v1/*` - contains the v1 endpoints for different entities
    - `src/routes/v1/*/router`- contains handlers for different paths under `/v1/*`
    - `src/routes/v1/*/schema`- contains schema for validating data being received from user
    - `src/routes/v1/*/index`- contains actual logic for handling data manipulation
- [src/middleware](src/middleware) contains different middlewares
  - [src/middleware/authentication.ts](src/middleware/authentication.ts) contains middleware for user authentication
  - [src/middleware/validation.ts](src/middleware/validation.ts) contains middleware for parsing data based on schema provided for different routes
- [src/database](src/database) contains database client, migrations, & entities
  - [src/database/client.ts](src/database/client.ts) contains database client & migration utility
  - `src/database/migrations/*.ts` contains migrations generated using `yarn migration:generate`
  - `src/database/entities/*.ts` contains exported database entities to be used for DB operations
- [src/test](src/test) contains the code for testing

## Production deployment

The app has a docker compose file which can be used to pull any required images & start the production server.

To start the production server, create a `.env` from `.env.example` and set database credentials and other variables, then:

```sh
docker compose -f docker.compose.yml up --build
```

However if desired, the app image can be built individually too using:

```sh
docker build -t jungle/assignment .
```

## Scope for improvement

- Implement RBAC with admin being able to manage all users
- Implement tracing for better production observability
- Filtering, sorting tasks based on different params
- Tagging tasks for easier categorization
- Add file upload support
