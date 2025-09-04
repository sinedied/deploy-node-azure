---
mode: agent
description: Adds the necessary files to turn a standard Node.js server into a server that runs on Azure Functions.
model: Claude Sonnet 4
tools: ['codebase', 'editFiles', 'fetch', 'problems', 'runCommands', 'search', 'searchResults', 'terminalLastCommand', 'usages']
---

Your goal is to take the Node.js server in the current codebase and add the necessary files to turn it into a server that runs on Azure Functions.

## Prerequisites

- Languages supported: Node.js (TypeScript, JavaScript)
- Create the Azure Functions project structure in the root of the server project (e.g., folder where `package.json` is located). If you can't find the root, ask for it.

### Additional validations

**Important**: STOP if the Node.js server does not meet the following requirements. **Do not attempt to fix the Node.js server code, just inform the user that the Node.js server does not meet the requirements and exit.**

1. It must be a backend Node.js server (i.e., not a front-end web app). The build result must not be only static HTML/CSS/JS files.
    
Again, this is super important -- if the above conditions are not met, STOP and don't make any changes.

## Steps

Take these general steps to convert the Node.js server into an Azure Functions app.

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
                "defaultExecutablePath": "",
                "workingDirectory": "",
                "arguments": []
            },
            "enableForwardingHttpRequest": true,
            "enableHttpProxyingRequest": true
        }
    }
    ```

    **IMPORTANT**: Do not remove the properties `enableForwardingHttpRequest` and `enableHttpProxyingRequest`, even if the property is not recognized in the JSON schema. They are required for the server to work correctly with Azure Functions.

    Set `defaultExecutablePath` and (optionally) `arguments` to the correct command to run the server.
        - For Node.js, this is typically `node` with an argument of the path to the compiled JavaScript file (e.g., `server.js`). Don't use `npm` in case it's not installed in the Azure Functions environment.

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

### Update the server code

Modify the server code to listen for HTTP requests on the port specified by the Azure Functions environment variable `FUNCTIONS_CUSTOMHANDLER_PORT`. This is typically done by reading the environment variable in your server code and using it to set the port for the HTTP server.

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

Summarize the changes made in 1 short line and outline the next steps (`azd up`) for the user to deploy the Node.js server on Azure Functions, but do not deploy it yet.
