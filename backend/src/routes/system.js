const express = require('express');
const router = express.Router();
const os = require('os');

// 系统启动时间
const systemStartTime = Date.now();

// 获取系统信息
router.get('/', async (req, res) => {
    try {
        const uptime = Date.now() - systemStartTime;
        const days = Math.floor(uptime / 86400000);
        const hours = Math.floor((uptime % 86400000) / 3600000);
        const minutes = Math.floor((uptime % 36000000) / 60000);

        res.json({
            success: true,
            data: {
                version: '1.0.0',
                uptime: {
                    milliseconds: uptime,
                    text: `${days}天 ${hours}小时 ${minutes}分钟`
                },
                startTime: new Date(systemStartTime).toISOString(),
                currentTime: new Date().toISOString(),
                platform: {
                    os: os.platform(),
                    arch: os.arch(),
                    nodeVersion: process.version,
                    hostname: os.hostname()
                },
                memory: {
                    total: Math.round(os.totalmem() / 1024 / 1024) + 'MB',
                    free: Math.round(os.freemem() / 1024 / 1024) + 'MB',
                    used: Math.round((os.totalmem() - os.freemem()) / 1024 / 1024) + 'MB'
                },
                cpu: {
                    cores: os.cpus().length,
                    model: os.cpus()[0]?.model || 'Unknown'
                },
                network: Object.entries(os.networkInterfaces())
                    .reduce((acc, [name, interfaces]) => {
                        const ipv4 = interfaces.find(i => i.family === 'IPv4' && !i.internal);
                        if (ipv4) acc[name] = ipv4.address;
                        return acc;
                    }, {})
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取系统信息失败'
        });
    }
});

module.exports = router;