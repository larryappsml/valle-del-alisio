<?xml version="1.0" encoding="UTF-8"?>
<tileset version="1.10" tiledversion="1.10.2" name="suelo-proyecto" tilewidth="16" tileheight="16" tilecount="43" columns="8">
 <image source="recursos/suelo-proyecto.png" width="128" height="96"/>
  <tile id="0" type="hierba0"/>
  <tile id="1" type="hierba1"/>
  <tile id="2" type="hierba2"/>
  <tile id="3" type="hierba3"/>
  <tile id="4" type="path-0000"/>
  <tile id="5" type="path-0001"/>
  <tile id="6" type="path-0010"/>
  <tile id="7" type="path-0011"/>
  <tile id="8" type="path-0100"/>
  <tile id="9" type="path-0101"/>
  <tile id="10" type="path-0110"/>
  <tile id="11" type="path-0111"/>
  <tile id="12" type="path-1000"/>
  <tile id="13" type="path-1001"/>
  <tile id="14" type="path-1010"/>
  <tile id="15" type="path-1011"/>
  <tile id="16" type="path-1100"/>
  <tile id="17" type="path-1101"/>
  <tile id="18" type="path-1110"/>
  <tile id="19" type="path-1111"/>
  <tile id="20" type="water-0000"/>
  <tile id="21" type="water-0001"/>
  <tile id="22" type="water-0010"/>
  <tile id="23" type="water-0011"/>
  <tile id="24" type="water-0100"/>
  <tile id="25" type="water-0101"/>
  <tile id="26" type="water-0110"/>
  <tile id="27" type="water-0111"/>
  <tile id="28" type="water-1000"/>
  <tile id="29" type="water-1001"/>
  <tile id="30" type="water-1010"/>
  <tile id="31" type="water-1011"/>
  <tile id="32" type="water-1100"/>
  <tile id="33" type="water-1101"/>
  <tile id="34" type="water-1110"/>
  <tile id="35" type="water-1111"/>
  <tile id="36" type="provisional-pena0"/>
  <tile id="37" type="provisional-pena1"/>
  <tile id="38" type="provisional-pena2"/>
  <tile id="39" type="provisional-pena3"/>
  <tile id="40" type="provisional-nieve0"/>
  <tile id="41" type="provisional-nieve1"/>
  <tile id="42" type="provisional-escalera"/>
 <wangsets>
  <wangset name="hierba-senda" type="corner" tile="-1">
   <wangcolor name="hierba" color="#5aa83a" tile="0" probability="1"/>
   <wangcolor name="senda" color="#e0b46a" tile="19" probability="1"/>
   <wangtile tileid="0" wangid="0,1,0,1,0,1,0,1"/>
   <wangtile tileid="1" wangid="0,1,0,1,0,1,0,1"/>
   <wangtile tileid="2" wangid="0,1,0,1,0,1,0,1"/>
   <wangtile tileid="3" wangid="0,1,0,1,0,1,0,1"/>
   <wangtile tileid="4" wangid="0,1,0,1,0,1,0,1"/>
   <wangtile tileid="5" wangid="0,1,0,2,0,1,0,1"/>
   <wangtile tileid="6" wangid="0,1,0,1,0,2,0,1"/>
   <wangtile tileid="7" wangid="0,1,0,2,0,2,0,1"/>
   <wangtile tileid="8" wangid="0,2,0,1,0,1,0,1"/>
   <wangtile tileid="9" wangid="0,2,0,2,0,1,0,1"/>
   <wangtile tileid="10" wangid="0,2,0,1,0,2,0,1"/>
   <wangtile tileid="11" wangid="0,2,0,2,0,2,0,1"/>
   <wangtile tileid="12" wangid="0,1,0,1,0,1,0,2"/>
   <wangtile tileid="13" wangid="0,1,0,2,0,1,0,2"/>
   <wangtile tileid="14" wangid="0,1,0,1,0,2,0,2"/>
   <wangtile tileid="15" wangid="0,1,0,2,0,2,0,2"/>
   <wangtile tileid="16" wangid="0,2,0,1,0,1,0,2"/>
   <wangtile tileid="17" wangid="0,2,0,2,0,1,0,2"/>
   <wangtile tileid="18" wangid="0,2,0,1,0,2,0,2"/>
   <wangtile tileid="19" wangid="0,2,0,2,0,2,0,2"/>
  </wangset>
  <wangset name="hierba-agua" type="corner" tile="-1">
   <wangcolor name="hierba" color="#5aa83a" tile="0" probability="1"/>
   <wangcolor name="agua" color="#3a8ee0" tile="35" probability="1"/>
   <wangtile tileid="0" wangid="0,1,0,1,0,1,0,1"/>
   <wangtile tileid="1" wangid="0,1,0,1,0,1,0,1"/>
   <wangtile tileid="2" wangid="0,1,0,1,0,1,0,1"/>
   <wangtile tileid="3" wangid="0,1,0,1,0,1,0,1"/>
   <wangtile tileid="20" wangid="0,1,0,1,0,1,0,1"/>
   <wangtile tileid="21" wangid="0,1,0,2,0,1,0,1"/>
   <wangtile tileid="22" wangid="0,1,0,1,0,2,0,1"/>
   <wangtile tileid="23" wangid="0,1,0,2,0,2,0,1"/>
   <wangtile tileid="24" wangid="0,2,0,1,0,1,0,1"/>
   <wangtile tileid="25" wangid="0,2,0,2,0,1,0,1"/>
   <wangtile tileid="26" wangid="0,2,0,1,0,2,0,1"/>
   <wangtile tileid="27" wangid="0,2,0,2,0,2,0,1"/>
   <wangtile tileid="28" wangid="0,1,0,1,0,1,0,2"/>
   <wangtile tileid="29" wangid="0,1,0,2,0,1,0,2"/>
   <wangtile tileid="30" wangid="0,1,0,1,0,2,0,2"/>
   <wangtile tileid="31" wangid="0,1,0,2,0,2,0,2"/>
   <wangtile tileid="32" wangid="0,2,0,1,0,1,0,2"/>
   <wangtile tileid="33" wangid="0,2,0,2,0,1,0,2"/>
   <wangtile tileid="34" wangid="0,2,0,1,0,2,0,2"/>
   <wangtile tileid="35" wangid="0,2,0,2,0,2,0,2"/>
  </wangset>
 </wangsets>
</tileset>
