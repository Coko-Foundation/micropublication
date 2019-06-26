FROM node:8.16

# RUN apk add yarn git python build-base
# RUN apt-get update && apt-get install 
RUN apt-get update \ 
  && apt-get install -y curl build-essential apt-transport-https ca-certificates \
  && curl -sS https://dl.yarnpkg.com/debian/pubkey.gpg | apt-key add - \
  && echo "deb https://dl.yarnpkg.com/debian/ stable main" | tee /etc/apt/sources.list.d/yarn.list \
  && apt-get update \
  && apt-get install --no-install-recommends yarn

WORKDIR /usr/src/app

COPY package.json ./
COPY yarn.lock ./
RUN yarn

# COPY . .

EXPOSE 3000

# CMD ["yarn", "server"]
