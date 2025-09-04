#!/bin/bash

# Deploy server
az webapp up --name nodejs-test-server --resource-group rg-yolasors-nodejs-test --runtime "node|22-lts" --os-type linux

# Deploy static client
az webapp up --html --name nodejs-test-client --resource-group rg-yolasors-nodejs-test --os-type linux
