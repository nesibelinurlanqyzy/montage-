import React,{useEffect,useMemo,useRef,useState,useCallback} from 'react';
import {AbsoluteFill,Composition,registerRoot,staticFile,useCurrentFrame,useVideoConfig,delayRender,continueRender,cancelRender,getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree,useFrame} from '@react-three/fiber';
import {Pipeline} from './pipeline.js';
import {loadAssets,framesFor,buildStage} from './stage.js';
const url=p=>staticFile(p);let assets;const getAssets=()=>assets||(assets=loadAssets(url));
const Film=({A,samples})=>{const frame=useCurrentFrame(),{fps,width,height}=useVideoConfig();const gl=useThree(s=>s.gl),scene=useThree(s=>s.scene),camera=useThree(s=>s.camera);
  useFrame(()=>{},1); // positive priority: R3F must not draw over the accumulated frame
  const st=useMemo(()=>({stage:buildStage(gl,scene,camera,A,width,height),pipe:new Pipeline(gl,width,height)}),[gl,scene,camera,A,width,height]);
  useEffect(()=>{const h=delayRender('frame '+frame,{timeoutInMilliseconds:600000});let dead=false;const t=frame/fps;const need=(t>4.6&&t<10.6)||(t>14.7&&t<24.8);
    (async()=>{if(need)st.stage.setVideo(await framesFor(A,t));if(dead)return;st.pipe.render(st.stage,t,frame,samples);gl.getContext().finish();})().then(()=>continueRender(h)).catch(cancelRender);return()=>{dead=true;continueRender(h);};},[frame,st,A,samples,fps,gl]);
  return null;};
export const Ad=({samples})=>{const{width,height}=useVideoConfig();const[A,setA]=useState(null);const[h]=useState(()=>delayRender('assets',{timeoutInMilliseconds:600000}));useEffect(()=>{getAssets().then(a=>{setA(a);continueRender(h);}).catch(cancelRender);},[h]);
  return <AbsoluteFill style={{background:'#EAE1FA'}}>{A&&<ThreeCanvas width={width} height={height} dpr={1} frameloop="never" gl={{antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'}}><Film A={A} samples={samples}/></ThreeCanvas>}</AbsoluteFill>;};
const Root=()=><Composition id="ClaudeCourse" component={Ad} durationInFrames={900} fps={30} width={1080} height={1920} defaultProps={{samples:10}}/>;
registerRoot(Root);
