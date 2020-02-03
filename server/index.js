const express = require('express');
const path = require('path');
const compression = require('compression')
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const fs = require('fs');
const ss = require('socket.io-stream');
const { getAudioDurationInSeconds } = require('get-audio-duration')

app.use(express.static(path.join(__dirname, '../build')));
app.use(compression())

let musicArr = [];
const serverStartTime = +new Date();
let currentMusic = 0;

app.get('/', function (req, res) {
  res.sendFile(path.join(__dirname, '../build', 'index.html'));
});

fs.readdir(__dirname + '/tracks/', (err, files) => {
 musicArr = files;
});

io.on('connection', function (socket) {
  socket.on('stream', async (data) => {
    const stream = ss.createStream();
    const now = +new Date();
    const duration = await getAudioDurationInSeconds(__dirname + '/tracks/' + musicArr[currentMusic]);
    if((now - serverStartTime) / 1000 > duration){
      currentMusic = currentMusic + 1;
      if(currentMusic > musicArr.length - 1){
        currentMusic = 0;
      }
    }
    const filename = __dirname + '/tracks/' + musicArr[currentMusic];
    const name = musicArr[currentMusic].split(' - ');
    const singer = name[0].replace(/_/gi, ' ');
    const sing = name[1].replace(/_/gi, ' ').replace('.mp3', '');
    ss(socket).emit('audio-stream', stream, {name: filename, singer: singer, sing: sing});
    fs.createReadStream(filename).pipe(stream);
  });
});

http.listen(process.env.PORT || 8081, function () {
  console.log(`listening on *:${process.env.PORT || 8081}`);
});
