export const kinds=['hito','camino','agua','relieve','edificio','conexion','region'];
export const box=k=>k==='edificio'||k==='region';
export const closed=k=>k==='agua'||k==='relieve';
export const toTile=([x,y],{columns,rows})=>[Math.min(columns-1,Math.floor(x*columns)),Math.min(rows-1,Math.floor(y*rows))];
export const unit=(x,n)=>Number(Math.max(0,Math.min(1,x/n)).toFixed(6));
export function validFeature(f){
 return f&&typeof f.id==='string'&&f.id.trim()&&typeof f.label==='string'&&f.label.trim()
 &&kinds.includes(f.kind)&&Array.isArray(f.points)&&f.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(q=>Number.isFinite(q)&&q>=0&&q<=1))
 &&(f.kind==='hito'?f.points.length===1:box(f.kind)?f.points.length===2:f.points.length>=(closed(f.kind)?3:2))
 &&new Set(f.points.map(p=>p.join(','))).size===f.points.length
 &&(!box(f.kind)||(f.points[0][0]!==f.points[1][0]&&f.points[0][1]!==f.points[1][1]))
 &&(f.level===undefined||Number.isInteger(f.level));
}
export function validate(data){
 if(data?.schema!==1||data.reference?.width!==1536||data.reference?.height!==1024||data.reference?.aspect!=='3:2'||!Array.isArray(data.features))throw Error('Formato o proporciones no reconocidos.');
 if(![data.target?.columns,data.target?.rows,data.target?.nativeTile,data.target?.chunkTiles].every(v=>Number.isInteger(v)&&v>0&&v<=8192)||data.target.columns*2!==data.target.rows*3)throw Error('La cuadrícula no conserva la proporción 3:2.');
 if(data.features.some(f=>!validFeature(f))||new Set(data.features.map(f=>f.id)).size!==data.features.length)throw Error('Hay fichas incompletas o duplicadas.');
 const regions=new Set(data.features.filter(f=>f.kind==='region').map(f=>f.id));
 if(data.features.some(f=>f.kind==='conexion'&&[f.fromRegion,f.toRegion].some(id=>id&&!regions.has(id))))throw Error('Hay conexiones a regiones inexistentes.');
 return data;
}
