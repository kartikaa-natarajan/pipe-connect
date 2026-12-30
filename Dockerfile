FROM public.ecr.aws/docker/library/node:22-alpine AS test
WORKDIR /app
COPY levels.js validate.js ./
RUN node validate.js && touch passed

FROM public.ecr.aws/docker/library/nginx:alpine
COPY --from=test /app/passed /tmp/passed
COPY index.html levels.js /usr/share/nginx/html/
