FROM node:8.16.0-alpine

WORKDIR /usr/src/app

RUN apk add yarn git python build-base

COPY package.json ./
COPY yarn.lock ./
RUN yarn

COPY . .

EXPOSE 3000

CMD ["yarn", "server"]
