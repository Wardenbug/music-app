import React from 'react';
import style from './progressbar.module.scss';

const ProgressBar = ({duration}) => {
  return (
    <div className={style.progressBar}>
      <div className={style.currentProgress} style={{
        transform: `translateX(${duration}%)`
      }}></div>
    </div>)
}

export default ProgressBar;
