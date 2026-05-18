// PM2 ecosystem — rode com: pm2 start ecosystem.config.js
module.exports = {
  apps: [
    {
      name: 'pekyshop',
      script: 'node_modules/.bin/next',
      args: 'start',
      cwd: '/var/www/pekyshop',
      instances: 'max',          // usa todos os CPUs
      exec_mode: 'cluster',
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      // reinicia automaticamente em caso de crash
      watch: false,
      max_memory_restart: '512M',
      error_file: '/var/log/pekyshop/err.log',
      out_file: '/var/log/pekyshop/out.log',
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
  ],
}
