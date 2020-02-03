import React, {PureComponent, SyntheticEvent} from 'react';
import Visualizer from './Visualizer/Visualizer';
import './App.module.scss';
import ss from 'socket.io-stream';
import io from 'socket.io-client';
import Slider from 'rc-slider';
import DateRangePicker from './picker';
// @ts-ignore
import 'rc-slider/assets/index.css';
import ReactSVG from 'react-svg';
import playButton from './play.svg';
import pauseButton from './pause.svg';
import ProgressBar from './ProgressBar/ProgressBar';
import style from './App.module.scss';

interface HTMLAudioEvent extends Event {
  target: HTMLAudioElement & EventTarget;
}


type IProps = {};

type IState = {
    started: boolean;
    currentTime: number;
    audioDuration: number,
    isPlay: boolean;
    singer: string;
    sing: string;
    isPause: boolean;
};

class App extends PureComponent<IProps, IState> {
    state: IState = {
        started: false,
        currentTime: 0,
        audioDuration: 0,
        isPlay: false,
        singer: '',
        sing: '',
        isPause: false
    };

    audio: null  | HTMLMediaElement = null;

    componentDidMount() {
        this.audio = document.getElementById('audio') as HTMLMediaElement;
    }

    handlePause = (): void => {
        if (!this.audio) return;

        if (!this.state.isPause) {
            this.audio.pause();
        } else {
            this.audio.play();
        }
        this.setState({isPause: !this.state.isPause});
    };

    private handleTimeUpdate = (event: SyntheticEvent<HTMLAudioElement, HTMLAudioEvent>): void => {
      this.setState({
        currentTime: (event.target as HTMLAudioElement).currentTime,
        audioDuration: (event.target as HTMLAudioElement).duration
      })
    };

    handleRadio = () => {
        // const socket = io.connect(window.location.href);
        const socket = io.connect('http://localhost:8081/');
        socket.emit('stream');
        ss(socket).on('audio-stream', (stream: { on: (arg0: string, arg1: (chunk: any) => void) => void; }, data: { singer: string; sing: string; }) => {
            const parts: any[] = [];
            this.setState({
                singer: data.singer,
                sing: data.sing
            })
            stream.on('data', (chunk) => {
                parts.push(chunk);
            });
            stream.on('end', () => {
                if (!this.audio) return;
                this.audio.src = (window.URL || window.webkitURL).createObjectURL(new Blob(parts));
                this.setState(() => ({started: true, isPlay: true}));
                this.audio.play();
                this.setState(() => ({isPlay: false}));
            });
        });
    };

    handleVolume = (value:number) => {
        if(!this.audio) return;
        this.audio.volume = Number(value) / 100
    };

    render() {
        const {started, audioDuration, currentTime, isPlay, singer, sing, isPause} = this.state;
        return (
            <div className={style.App}>
                <DateRangePicker value={''} onChange={(e) => console.log(e)}/>

                {/*<ProgressBar duration={(currentTime / audioDuration) * 100}/>*/}
                {/*{singer && sing ? <div className={'sing-name'}>{singer} - {sing}</div> : null}*/}
                {/*<div className={style.sliderWrapper}>*/}
                {/*    <Slider vertical*/}
                {/*            min={0}*/}
                {/*            step={1}*/}
                {/*            onChange={this.handleVolume}*/}
                {/*            defaultValue={100}*/}
                {/*            max={100}/>*/}
                {/*</div>*/}

                {/*<div className={style.appContainer}>*/}
                {/*    {!started ? <ReactSVG src={playButton} onClick={this.handleRadio}*/}
                {/*                          className={style.handleRadioButton}></ReactSVG> : null}*/}

                {/*    {started ? <div className={style.controllerContainer} onClick={this.handlePause}>*/}
                {/*        {*/}
                {/*            <ReactSVG src={!isPause ? pauseButton : playButton}*/}
                {/*                      className={style.handleRadioButton}></ReactSVG>*/}
                {/*        }*/}
                {/*    </div> : null}*/}
                {/*    <audio controls id="audio"*/}
                {/*           onTimeUpdate={this.handleTimeUpdate}*/}
                {/*           onEnded={this.handleRadio}*/}
                {/*           className={style.audioTag}*/}
                {/*    />*/}
                {/*    {started ? <Visualizer isPlay={isPlay} audio={this.audio}/> : null}*/}
                {/*</div>*/}
            </div>
        );
    }
}

export default App;
