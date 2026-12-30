# create-svelte

Everything you need to build a Svelte project, powered by [`create-svelte`](https://github.com/sveltejs/kit/tree/master/packages/create-svelte).

# SvelteKit Project Setup

This project is configured to use SvelteKit with two different adapters: an auto adapter for local development and the Cloudflare Pages adapter for deployment. Follow the instructions below to run the project in a development environment or prepare it for deployment on Cloudflare Pages.

## Prerequisites

- Node.js installed on your machine
- A Cloudflare Pages account for deployment

## Installation

First, clone the repository and install the dependencies:

    git clone <your-repository-url>
    cd <your-project-directory>
    npm install

## Testing

This project uses [Vitest](https://vitest.dev/) for unit testing. The tests are centralized in the `/tests` directory and are configured to run automatically on every build pushed to Cloudflare Pages.

You can also run the tests manually using the following commands:

### Run tests in watch mode (for development)
This command will start the test runner and watch for any file changes, re-running tests automatically.

```bash
npm test
```

### Run tests once (for CI/CD or pre-commit checks)
This command runs the entire test suite once and exits. This is the same command used in the Cloudflare Pages build process.

```bash
npm run test:ci
```

### Check test coverage
To run the tests and see a detailed coverage report in your terminal, use:

```bash
npx vitest run --coverage
```

## Country Data

The data of the site is in the repository:

- `src/lib/server/resources/countryData.json`: countries, population and languages
- `src/lib/server/resources/countries-110m.json`: shapes of the map

To change the data, edit the file and commit it. Each build runs `npm run preprocess`, which checks the data and creates
the files in `static/data`. Do not edit those by hand. The build stops if a value is missing, has the wrong type or appears twice. It cannot know if a number is true.

Cloudflare has no disk while the site runs, so the site never reads these files directly. It serves the files in `static/data`.
R2 is only used for the preview picture of shared links (`og.png`).

## Running Locally

To run the project locally using the auto adapter, simply start the development server:

    npm run dev

This will serve your application on http://localhost:3000 by default. The auto adapter is selected automatically for local development.

### Running Locally on VSCode with Debugger

Create a launch.json in the .vscode folder and paste the following configuration:

    {
        // server - runs dev server in dev mode, allowing for breakpoints on server side code.
        // chrome - uses Chrome and allows for breakpoints for client side code.
        // Both (Client & Server) - debugging for both the server side and the client side.
        
        "version": "0.2.0",
        "configurations": [
            {
                "name": "server",
                "request": "launch",
                "runtimeArgs": ["run-script", "dev"],
                "runtimeExecutable": "npm",
                "skipFiles": ["<node_internals>/**"],
                "type": "node",
                "console": "integratedTerminal"
            },
            {
                "type": "chrome",
                "request": "launch",
                "name": "chrome",
                "url": "http://localhost:5173",
                "webRoot": "${workspaceFolder}"
            }
        ],
        "compounds": [
            {
                "name": "Both (Client & Server)",
                "configurations": ["server", "chrome"]
            }
        ]
    }

## Language data

How the numbers were chosen, and which sources are accepted: [docs/data-decisions-30122026.md](docs/data-decisions-30122026.md).

## Deploying to Cloudflare Pages

To prepare your application for deployment on Cloudflare Pages, you need to set an environment variable to switch to the Cloudflare Pages adapter. This can be done in two ways:

### 1. Environment Variable in Cloudflare Pages Settings

When configuring your project on Cloudflare Pages, set the following environment variable:

- Name: ADAPTER
- Value: cloudflare

This tells your application to use the Cloudflare Pages adapter for the build process on Cloudflare.

### 2. Local Testing with Cloudflare Pages Adapter

If you wish to test the Cloudflare Pages adapter locally, you can run:

    npm run build:cloudflare
    
**Note:** The built site may not function exactly as expected locally because it's optimized for Cloudflare Pages.

## Deployment

After setting the environment variable in your Cloudflare Pages project settings, push your changes to the connected Git repository. Cloudflare Pages will automatically build and deploy your site using the settings configured.
