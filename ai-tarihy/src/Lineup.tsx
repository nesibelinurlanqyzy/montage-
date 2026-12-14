import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Stage} from './three/Stage';
import {Rig, Lights} from './three/Rig';
import {Character, CharProps} from './three/Character';
import {Ground} from './three/World';
import '@fontsource/montserrat/900.css';
const L: Partial<CharProps>[] = [
  {hat: 'fedora', coat: 'coat', mustache: true, build: 'round', body: '#7a3b2e'},
  {hat: 'pony', coat: 'dress', body: '#8a2e5c', earrings: true, build: 'slim'},
  {hat: 'bald', coat: 'lab', body: '#f4f4f0', glasses: 'round', beard: true, build: 'tall', emotion: 'think', action: 'chin'},
  {hat: 'side', coat: 'suit', body: '#2f3d4f', tie: '#c9a227', glasses: 'square', action: 'talk'},
  {hat: 'bob', coat: 'sweater', body: '#3f7f6e', build: 'short', emotion: 'happy', action: 'wave'},
  {hat: 'pomp', coat: 'jacket', body: '#b5472f', emotion: 'excited', action: 'cheer'},
  {hat: 'afro', coat: 'hoodie', body: '#2b67c9', skin: '#c98d68', action: 'hold', props: 'phone'},
  {hat: 'beanie', coat: 'coat', body: '#c9a227', hatColor: '#d7263d', emotion: 'surprised', action: 'walk'},
  {hat: 'curly', coat: 'vest', body: '#5b3f8c', tie: '#d7263d', emotion: 'worried'},
  {hat: 'bun', coat: 'lab', body: '#f4f4f0', props: 'clipboard', action: 'point', emotion: 'focus'},
];
export const Lineup: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill>
      <Stage bg="#d8cfc0">
        <color attach="background" args={['#d8cfc0']} />
        <Rig pos={[0, 2.2, 7.5]} look={[0, 1.6, 0]} fov={45} />
        <Lights />
        <Ground color="#b9ae9e" />
        {L.map((p, i) => <Character key={i} t={t} seed={i + 3} {...p} position={[((i % 5) - 2) * 1.1, i < 5 ? 1.9 : 0, i < 5 ? -1.5 : 0]} />)}
      </Stage>
    </AbsoluteFill>
  );
};
