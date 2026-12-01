db.getSiblingDB('carcara_db').createUser({
  user: 'carcara_app',
  pwd: process.env.MONGO_APP_PASSWORD,
  roles: [{ role: 'readWrite', db: 'carcara_db' }],
})
