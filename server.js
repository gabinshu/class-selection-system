const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT  3000;

 中介軟體
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

 資料儲存（記憶體版本，適合雲端部署）
let selections = {};
let stats = {
    totalUsers 0,
    totalSelections 0,
    onlineUsers 0
};

 更新統計
function updateStats() {
    stats.totalUsers = Object.keys(selections).length;
    stats.totalSelections = Object.keys(selections).length;
    stats.onlineUsers = Math.max(1, stats.totalUsers);
}

 API 路由
app.get('apihealth', (req, res) = {
    res.json({ 
        status 'ok', 
        message '伺服器運行正常',
        timestamp new Date().toISOString()
    });
});

app.get('apiselections', (req, res) = {
    updateStats();
    res.json({
        selections selections,
        stats stats
    });
});

app.post('apiselections', (req, res) = {
    const { userName, selection } = req.body;
    
    if (!userName  !selection) {
        return res.status(400).json({ error '缺少必要資料' });
    }
    
    selections[userName] = {
        ...selection,
        timestamp new Date().toISOString()
    };
    
    updateStats();
    
    res.json({
        success true,
        message '選擇已儲存',
        stats stats
    });
});

app.get('apiexport', (req, res) = {
    const exportData = {
        selections selections,
        stats stats,
        exportTime new Date().toISOString()
    };
    res.json(exportData);
});

app.post('apiclear', (req, res) = {
    selections = {};
    stats = {
        totalUsers 0,
        totalSelections 0,
        onlineUsers 0
    };
    res.json({ success true, message '資料已清空' });
});

app.get('apistats', (req, res) = {
    updateStats();
    
    const timeSlotDistribution = {};
    for (const [userName, selection] of Object.entries(selections)) {
        const timeSlot = `${selection.date} ${selection.time}`;
        timeSlotDistribution[timeSlot] = (timeSlotDistribution[timeSlot]  0) + 1;
    }
    
    const detailedStats = {
        ...stats,
        timeSlotDistribution timeSlotDistribution,
        serverStartTime new Date().toISOString(),
        uptime process.uptime(),
        lastUpdate new Date().toISOString()
    };
    
    res.json(detailedStats);
});

 提供主頁面
app.get('', (req, res) = {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

 啟動伺服器
app.listen(PORT, '0.0.0.0', () = {
    console.log('=================================');
    console.log('🚀 班級選擇系統伺服器已啟動！');
    console.log(`📍 Port ${PORT}`);
    console.log('=================================');
    updateStats();
});