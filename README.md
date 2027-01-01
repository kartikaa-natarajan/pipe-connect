# Pipe Connect: CI/CD on AWS with automated level testing

A browser puzzle game (drag to connect matching dots and fill every square), deployed to AWS automatically on every `git push`. A build-time validator blocks unsolvable levels before they reach players.

## Architecture

![Pipe Connect architecture](pipe-connect-architecture.png)

## How it works

1. A push to `main` starts CodePipeline.
2. CodeBuild runs `docker build`. The first Docker stage runs `validate.js`, which solves each level by backtracking. An unsolvable level fails the build.
3. The image is pushed to ECR, tagged with the commit ID.
4. ECS performs a rolling deployment of the new image.

## Demo

### Pipeline run

![Pipeline run](demo/pipeline.gif)

### Playing the deployed game

![Game demo](demo/game.gif)

### The game running on ECS Fargate

![The game running on ECS Fargate](screenshots/1-game.png)

### A push deployed through Source, Build and Deploy

![A push deployed through Source, Build and Deploy](screenshots/2-pipeline.png)

### The ECS service running the new task

![The ECS service running the new task](screenshots/3-ecs-service.png)

### A deliberately unsolvable level (local test)

Green is moved so that it traps the red dot in its corner.

![A deliberately unsolvable level (local test)](screenshots/4-broken-level.png)

### The validator blocking the build

![The validator blocking the build](screenshots/5-blocked-build.png)

## Design decisions

- **ECS Fargate:** no servers to manage. For a static game alone, S3 and CloudFront would be cheaper; I used containers to learn them.
- **Multi-stage Dockerfile:** tests run in a Node stage, and the final image contains only Nginx and the game.
- **ARM64:** the build and runtime use the same CPU architecture.

## Problems I solved

| Problem | Cause | Fix |
|---|---|---|
| Docker Desktop: WSL unresponsive | WSL commands were timing out | Repaired WSL |
| CodeBuild `YAML_FILE_ERROR` | A colon followed by a space in a command was read as a key | Quoted the colon: `cut -d':' -f5` |
| New ECS tasks exited with code 255 | The image was built for ARM, but the task ran on x86_64 | Set the task definition to ARM64 |
| CodeBuild limit of 0 concurrent x86 builds | Account quota | Stayed on ARM for both build and runtime |

## Run locally

```bash
docker build -t pipe-connect .
docker run --rm -p 8080:80 pipe-connect
```

Open http://localhost:8080.

## Current limitations and next steps

- AWS resources were created with the CLI and console; next is infrastructure as code.
- No load balancer, so the public IP changes on each deployment and the site is HTTP only.
- Automatic rollback and blue/green deployment are not enabled yet.
- The game has one level.

The live service is switched off between demos to avoid cost.

