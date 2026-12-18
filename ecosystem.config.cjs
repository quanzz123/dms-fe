module.exports = {
  apps: [
    {
      name: 'nhut-tung-dms-cms-frontend',
      script: '.output/server/index.mjs',
      env: {
        NODE_ENV: 'production',
        PORT: 3112,
        HOST: '0.0.0.0'
      }
    }
  ]
};
