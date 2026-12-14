// Барлық үлкен жазулар — диктордың сөзіне синхрон (секунд, Whisper таймкодтары)
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BigTitle} from './Overlay';
import {C} from '../theme';

export const Titles: React.FC<{t: number}> = () => (
  <AbsoluteFill>
    <BigTitle text="1950 ЖЫЛДАР" from={0.25} to={3.0} y={300} size={150} sub="70 ЖЫЛДАН АСТАМ БҰРЫН" />
    <BigTitle text="≈167 м²" from={7.45} to={8.75} y={300} size={150} sub="27 ТОННА · ENIAC" />
    <BigTitle text="1956" from={8.92} to={12.3} y={290} sub="DARTMOUTH" subColor="#2f5d9e" />
    <BigTitle text="ЖАСАНДЫ ИНТЕЛЛЕКТ" from={16.7} to={19.8} y={300} size={84} sub="ЖАҢА ҒЫЛЫМ САЛАСЫ" />
    <BigTitle text="1966" from={20.02} to={22.95} y={290} />
    <BigTitle text="ELIZA" from={23.42} to={25.5} y={290} size={170} color="#4dff88" sub="АЛҒАШҚЫ ЧАТ-БОТ" subColor="#1f7a46" />
    <BigTitle text="1997" from={29.58} to={33.0} y={290} />
    <BigTitle text="DEEP BLUE" from={35.74} to={35.92} y={290} size={130} color="#7fb2ff" sub="ЖЕҢДІ · 3½ : 2½" />
    <BigTitle text="2012" from={36.4} to={38.9} y={290} sub="ImageNet · AlexNet" subColor="#1f5fbf" />
    <BigTitle text="2022" from={41.72} to={43.2} y={290} />
    <BigTitle text="ChatGPT" from={44.7} to={45.8} y={300} size={150} color="#ffffff" sub="ӘЛЕМДІ ДҮР СІЛКІНДІРДІ" subColor="#10a37f" />
    <BigTitle text="СУРЕТ · МУЗЫКА" from={53.7} to={55.7} y={300} size={86} />
    <BigTitle text="ВИДЕО · САЙТ" from={55.8} to={57.9} y={300} size={86} />
    <BigTitle text="ЕҢ ҚЫЗЫҒЫ..." from={58.4} to={60.1} y={330} size={96} color="#ffffff" />
    <BigTitle text="БӘРІН ЖИ ЖАСАДЫ" from={63.5} to={66.4} y={300} size={86} sub="CLAUDE" subColor={C.claude} />
  </AbsoluteFill>
);
