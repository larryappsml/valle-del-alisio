/** Art direction for the close-up and the corresponding world sprite. */
const manners=Object.freeze({
 celia:['focused','tender'],julian:['happy','laugh'],
 nora:['focused','happy'],mateo:['happy','laugh'],ines:['neutral','tender'],
 vera:['happy','tender'],nil:['neutral','happy'],maia:['focused','happy'],
 elio:['focused','tender'],alba:['happy','laugh'],bruna:['tender','happy'],
 simon:['neutral','tender'],irene:['happy','laugh'],dario:['focused','happy']
});
const memories=Object.freeze({
 celia:'tender',julian:'happy',
 nora:'happy',mateo:'tender',ines:'tender',
 vera:'tender',nil:'tender',maia:'happy',elio:'tender',alba:'happy',
 bruna:'happy',simon:'tender',irene:'tender',dario:'happy'
});
export function voiceMood(id,{moment='greeting',points=0}={}){
 if(moment==='memory')return memories[id]??'tender';
 if(moment==='favourite')return ['alba','nil','irene','dario'].includes(id)?'laugh':'surprise';
 if(moment==='gift')return 'happy';
 if(moment==='archive')return 'focused';
 if(moment==='unavailable')return 'worried';
 return (manners[id]??['neutral','happy'])[Number(points>=25)];
}
export function spriteMood(mood){
 return ({laugh:'happy',tender:'calm',surprise:'surprised'})[mood]??mood;
}
