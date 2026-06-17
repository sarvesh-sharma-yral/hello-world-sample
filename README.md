# hello-world-sample

Yral onboarding service for `hello-world.sarvesh.yral.com`.

## Local run

```sh
node server.js
curl http://127.0.0.1:8080/
curl http://127.0.0.1:8080/healthz
```

## Server run

```sh
docker compose up -d --build
docker compose ps
```

The stack serves HTTP on port 80 and HTTPS on port 443. For round-robin DNS,
place ACME HTTP-01 challenge files under `acme/.well-known/acme-challenge/`
on both servers before completing certificate validation.
