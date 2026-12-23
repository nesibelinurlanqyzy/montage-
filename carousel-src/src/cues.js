// Single source of truth: slide length, text and sound cues (seconds).
// The animation, the audio mix and the storyboard all read this file.
export const FPS = 30;
export const SLIDES = {
  1: { dur: 7.5, blur: [[0,.7],[3,3.8],[6.95,7.5]], bg: 'black', cues: [
    [0.0,'whoosh_big',.8],[0.30,'pop',.35],[0.45,'pop',.35],[0.62,'pop',.35],[0.80,'pop',.35],[1.0,'impact_soft',.6],
    [1.35,'whoosh',.4,-.5],[1.5,'whoosh',.4,.5],[1.65,'whoosh',.35,-.2],[1.8,'whoosh',.35,.3],
    [2.5,'riser',.55],[3.5,'impact_big',1],[3.55,'shimmer',.5],[4.15,'pop',.6],[7.0,'whoosh_big',.6]]},
  2: { dur: 8.5, blur: [[1.3,2.4],[5,5.4],[7.9,8.5]], bg: 'orange', cues: [
    [0.0,'whoosh',.6],[0.5,'impact_soft',.4],[1.3,'whoosh',.4,-.6],[1.5,'whoosh',.4,.6],[1.7,'whoosh',.4,-.3],
    [1.95,'click',.7,-.4],[2.15,'click',.7,0],[2.35,'click',.7,.4],
    [2.8,'pop',.6,-.3],[3.4,'pop',.6],[4.0,'pop',.6,.3],[4.6,'pop',.6],
    [2.7,'riser',.35],[5.1,'impact_big',.8],[5.15,'shimmer',.55],[8.0,'whoosh_big',.55]]},
  3: { dur: 8.5, blur: [[1.2,2.3],[4.9,5.6],[7.9,8.5]], bg: 'black', cues: [
    [0.0,'portal',.7],[0.55,'pop',.4],[0.7,'pop',.4],[0.85,'pop',.4],[1.25,'whoosh_big',.8],[2.1,'impact_soft',.95],
    [2.7,'whoosh',.5,-.7],[3.1,'pop',.45,-.4],[3.3,'pop',.45],[3.5,'pop',.45,.4],
    [4.3,'pop',.6,-.3],[4.75,'pop',.6],[5.2,'pop',.6,.3],[5.75,'shimmer',.5],[7.95,'whoosh_big',.6]]},
  4: { dur: 8.5, blur: [[2.6,4.4],[7.9,8.5]], bg: 'white', cues: [
    [0.0,'whoosh',.5],[0.9,'type',.55],[2.55,'click',1],[2.62,'impact_soft',.5],
    [2.9,'whoosh',.45,-.5],[3.15,'click',.6,-.3],[3.4,'click',.6,.3],[3.65,'click',.6,-.2],[3.9,'click',.6,.2],[4.15,'click',.6,.4],
    [4.7,'impact_big',.7],[4.75,'shimmer',.6],[8.0,'whoosh_big',.55]]},
  5: { dur: 8, blur: [[0,.8],[1.3,3],[7.35,8]], bg: 'orange', cues: [
    [0.0,'whoosh_big',.6],[0.55,'impact_soft',.7],[1.4,'whoosh',.5,-.6],[1.65,'pop',.55,-.5],[1.8,'whoosh',.5,.6],[2.05,'pop',.55,.5],
    [2.2,'whoosh',.5],[2.45,'pop',.55],[4.4,'whoosh',.25,-.4],[6.0,'whoosh',.25,.4],[7.5,'whoosh_big',.5]]},
  6: { dur: 8.5, blur: [[1.6,2.9],[3.6,4.3],[7.9,8.5]], bg: 'black', cues: [
    [0.0,'whoosh',.6],[0.25,'pop',.35],[0.9,'impact_soft',.4],[1.7,'card',.7,-.5],[2.05,'card',.7,.5],[2.4,'card',.7],
    [2.9,'riser',.55],[3.9,'impact_big',1],[3.95,'cash',.75],[4.6,'shimmer',.4],[8.0,'whoosh_big',.55]]},
  7: { dur: 8.5, blur: [[.5,1.2],[1.3,2],[2.1,3.2],[4.75,5.6],[7.9,8.5]], bg: 'orange', cues: [
    [0.0,'whoosh_big',.55],[0.6,'swipe',.45,-.3],[1.4,'swipe',.45],[2.2,'swipe',.45,.3],[2.7,'whoosh',.5],[3.0,'impact_soft',.4],
    [3.55,'key',.8],[3.72,'key',.8],[3.89,'key',.8],[4.06,'key',.8],[4.23,'key',.8],[4.40,'key',.8],
    [4.8,'whoosh',.4],[5.25,'click',1],[5.3,'impact_soft',.7],[5.4,'pop',.6,-.4],[5.55,'pop',.6,.4],[5.7,'pop',.55],[5.45,'shimmer',.45],[8.0,'whoosh_big',.5]]},
};
