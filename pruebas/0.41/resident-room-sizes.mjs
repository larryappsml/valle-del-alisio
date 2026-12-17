/** Room footprints in native 16px tiles; the common door stays at (20,20). */
const compact=new Set('aitana alex baltasar elisa erik gael hugo ismael leandro lia mateo silvana sira tomas ulises'.split(' '));
const spacious=new Set('adrian celia gabriel ines marina mia noa olivia rodrigo samuel clara dario'.split(' '));
const older=Object.freeze({
 'home-alba':'alba','home-limonero':'lucia','home-loma':'clara','home-mirador':'bruna','home-patio':'dario'
});
const dims=Object.freeze({compact:[16,24,11],medium:[14,26,9],spacious:[12,28,8]});
export function residentRoomGeometry(id){
 const name=older[id]??(id?.startsWith('home-resident-')?id.slice(14):null);
 if(!name)return null;
 const size=compact.has(name)?'compact':spacious.has(name)?'spacious':'medium';
 const [left,right,back]=dims[size];
 return {left,right,back,front:20,size};
}
export function residentFurnitureTiles(room){
 const first=room.back+3,last=room.front-1;
 return { first,last, left:room.left+1,right:room.right-1 };
}
