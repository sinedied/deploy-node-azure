---
mode: agent
description: Adds the necessary files to turn a standard Node.js web app into a server that runs on Azure Functions.
model: Claude Sonnet 4
tools: ['codebase', 'editFiles', 'fetch', 'problems', 'runCommands', 'search', 'searchResults', 'terminalLastCommand', 'usages']
---

Your goal is to take the a Node.js web app in the current codebase and add the necessary files to turn it into a server that runs on Azure Functions.

## Prerequisites

- Languages supported: Node.js (TypeScript, JavaScript)
- Create the Azure Functions project structure in the root of the Node.js project (e.g., folder where `package.json` is located). If you can't find the root, ask for it.

### Additional validations

**Important**: STOP if the Node.js app does not meet the following requirements. **Do not attempt to fix the Node.js app code, just inform the user that the Node.js app does not meet the requirements and exit.**

1. It must be a frontend Node.js app building to ONLY static HTML/CSS/JS files (i.e., not a back-end Node.js server).
    
Again, this is super important -- if the above conditions are not met, STOP and don't make any changes.

## Steps

Take these general steps to convert the Node.js web app into an Azure Functions app.

### Create the Azure Functions project structure

Add the necessary files to run the Node.js server as a custom handler in Azure Functions.

1. Create a `host.json` file with the following content:
    ```json
    {
        "version": "2.0",
        "extensions": {
            "http": {
                "routePrefix": ""
            }
        },
        "customHandler": {
            "description": {
                "defaultExecutablePath": "node",
                "workingDirectory": "",
                "arguments": ["server.js"]
            },
            "enableForwardingHttpRequest": true,
            "enableHttpProxyingRequest": true
        }
    }
    ```

    **IMPORTANT**: Do not remove the properties `enableForwardingHttpRequest` and `enableHttpProxyingRequest`, even if the property is not recognized in the JSON schema. They are required for the server to work correctly with Azure Functions.

1. Create a folder named `handler` in the root of the server project. Inside the folder, create a file named `function.json` with the following content:
    ```json
    {
        "bindings": [
            {
                "authLevel": "anonymous",
                "type": "httpTrigger",
                "direction": "in",
                "name": "req",
                "methods": ["get", "post", "put", "delete", "patch", "head", "options"],
                "route": "{*route}"
            },
            {
                "type": "http",
                "direction": "out",
                "name": "res"
            }
        ]
    }
    ```

1. Create a `local.settings.json` file with the following content:
    ```json
    {
        "IsEncrypted": false,
        "Values": {
            "FUNCTIONS_WORKER_RUNTIME": "node",
        }
    }
    ```

1. Create a `.funcignore` file in the root of the server project that is suitable for the server's runtime.

1. Create a `server.js` file at the root of the project (next to `package.json`) with the following content (adjust the static files location if needed):

    ```javascript
    const express = require('express');
    const path = require('path');

    // Configurable static files location
    const STATIC_FILES_DIR = 'dist';

    const app = express();
    const port = process.env.FUNCTIONS_CUSTOMHANDLER_PORT || process.env.PORT || 3000;

    app.use(express.static(path.join(__dirname, STATIC_FILES_DIR)));

    // Handle SPA routing - serve index.html for all non-static routes
    app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, STATIC_FILES_DIR, 'index.html'));
    });

    app.listen(port, () => {
    console.log(`Server running on port ${port}`);
    console.log(`Serving static files from: ${path.join(__dirname, STATIC_FILES_DIR)}`);
    });
    ```

1. Add `express` as a dependency in `package.json` if it's not already there:

    ```json
    "dependencies": {
        "express": "^4.18.2"
    }
    ```

## Add AzD template

Create an `infra` folder and an `azure.yaml` file so that the server can be deployed using the Azure Developer CLI (AzD).

First, use the terminal to download a zip of this repository: https://github.com/anthonychu/create-functions-mcp-server . Extract the zip into a folder named `unzip`. Copy the `azure.yaml` file and the `infra` folder to your server project. Delete the zip file and `unzip` folder after copying the files.

Next, modify the `azure.yaml` file to match the runtime/language of the  server project.

In the Bicep files, change the function app's name to reflect the server project name.

Also in the Bicep files, change the runtime and runtime version to based on the following rules:
- For Node.js, use `node` and `20` or `22`

## Additional files

Don't worry about adding additional files like a README. Also don't worry about running in depth tests.

## Summarize the changes

Summarize the changes made in 1 short line and outline the next steps (`azd up`) for the user to deploy the Node.js app on Azure Functions, but do not deploy it yet.
