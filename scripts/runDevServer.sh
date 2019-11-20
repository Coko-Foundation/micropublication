source ./scripts/setupDb.sh
# node ./scripts/seedTeams.js
node ./scripts/seedUsers.js

node_modules/.bin/nodemon --exec 'pubsweet server' --watch server --ext js,graphql
