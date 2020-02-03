import React, {useEffect, useState} from 'react';
import style from './visualizer.module.scss';

const createAudioVisualize = (audio) => {
    const context = new AudioContext();
    const src = context.createMediaElementSource(audio);
    const analyser = context.createAnalyser();

    const canvas = document.getElementById("canvas");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext("2d");
    src.connect(analyser);
    analyser.connect(context.destination);
    analyser.fftSize = 256;

    var bufferLength = analyser.frequencyBinCount;
    console.log(bufferLength);

    var dataArray = new Uint8Array(bufferLength);

    var WIDTH = canvas.width;
    var HEIGHT = canvas.height;

    var barWidth = (WIDTH / bufferLength);
    var barHeight;
    var x = 0;

    function renderFrame() {
      requestAnimationFrame(renderFrame);

      x = 0;

      analyser.getByteFrequencyData(dataArray);

      ctx.fillStyle = "#f6f6f6";
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      for (var i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i];

        var r = barHeight + (35 * (i / bufferLength));
        var g = 150 * (i / bufferLength);
        var b = 150;

        ctx.fillStyle = "rgb(" + r + "," + g + "," + b + ")";
        ctx.fillRect(x, HEIGHT - barHeight, barWidth, barHeight);

        x += barWidth + 1;
      }
    }

    audio.play();
    renderFrame();
}
const Visualizer = ({isPlay, audio}) => {
  const [isCalled, setIsCalled] = useState(false);
  useEffect(() => {
    if(!isCalled && isPlay){
      setIsCalled(true);
      createAudioVisualize(audio);
    }
  });
  return (<canvas id="canvas" className={style.visualizer}></canvas>)
};

export default Visualizer
