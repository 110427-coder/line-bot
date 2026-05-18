require('dotenv').config();
const express = require('express');
const line = require('@line/bot-sdk');

// 1. 設定 LINE Messaging API 的環境變數
const config = {
  channelAccessToken: process.env.CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.CHANNEL_SECRET
};

// 建立 LINE 官方的 Client 物件
const client = new line.Client(config);

const app = express();

// 2. 建立 /webhook 路由，並加上 line.middleware 來驗證 request 來源是否合法
app.post('/webhook', line.middleware(config), (req, res) => {
  // 處理收到的每個事件
  Promise
    .all(req.body.events.map(handleEvent))
    .then((result) => res.json(result))
    .catch((err) => {
      console.error('Webhook error:', err);
      res.status(500).end();
    });
});

// 3. 事件處理與訊息判斷邏輯
function handleEvent(event) {
  // 若事件不是「訊息」或是「文字訊息」，則忽略不處理
  if (event.type !== 'message' || event.message.type !== 'text') {
    return Promise.resolve(null);
  }

  // 取得使用者傳送的文字
  const userText = event.message.text.trim();
  let replyText = '';

  // 根據使用者輸入內容判斷回覆邏輯
  if (userText === '你好') {
    replyText = '我是XXX的機器人';
  } else {
    replyText = '請輸入 你好';
  }

  // 使用 Reply Token 傳送回覆訊息
  return client.replyMessage(event.replyToken, {
    type: 'text',
    text: replyText
  });
}

// 啟動 Express 伺服器
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`LINE Bot webhook server is running on port ${port}`);
});
