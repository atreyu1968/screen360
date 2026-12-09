'use strict';
const ScreenDeviceModel=(function deviceModel(){
 function isNdiLabel(label){return /(?:^|[^a-z0-9])ndi(?:$|[^a-z0-9])/i.test(String(label??""));}
 function sortDevices(devices,kind,preferNdi){return devices.filter(d=>d.kind===kind&&d.deviceId).sort((a,b)=>preferNdi?Number(isNdiLabel(b.label))-Number(isNdiLabel(a.label)):0);}
 function usedDevice(entries,key,kind,id){return !!id&&entries.some(e=>e.key!==key&&e.kind===kind&&e.id===id);}
 function requiresExplicit(key){return ["cameraNDI","micNDI"].includes(key);}
 return {isNdiLabel,sortDevices,usedDevice,requiresExplicit};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ScreenDeviceModel;
if(typeof window!=='undefined')window.ScreenDeviceModel=ScreenDeviceModel;
