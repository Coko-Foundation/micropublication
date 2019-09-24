NODE_ENV='test'

source ./scripts/resetDb.sh
node ./scripts/seedTeams.js
node ./scripts/seedTestUsers.js

pubsweet server
