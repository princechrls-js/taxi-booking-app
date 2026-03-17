import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { MAPTILER_API_KEY } from '../utils/constants';

const MapViewComponent = ({ userLocation, dropoffLocation, driverLocation, routeCoordinates, children, showPickupLabel = true }) => {
  const lat = userLocation?.latitude || 12.9716;
  const lng = userLocation?.longitude || 77.5946;

  // Pre-compute route as inline array for the HTML
  const routeInline = useMemo(() => {
    if (!routeCoordinates?.length) return '[]';
    return JSON.stringify(
      routeCoordinates
        .filter(c => c && c.latitude !== undefined && c.longitude !== undefined)
        .map(c => [c.latitude, c.longitude])
    );
  }, [routeCoordinates]);

  // Key to force iframe remount when data changes
  const iframeKey = useMemo(() => {
    return `${lat}_${lng}_${dropoffLocation?.latitude || 0}_${dropoffLocation?.longitude || 0}_${routeCoordinates?.length || 0}_${showPickupLabel}`;
  }, [lat, lng, dropoffLocation, routeCoordinates]);

  const html = `<!DOCTYPE html><html><head>
<meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"><\/script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body,#map{width:100%;height:100%}
.pk{position:relative;width:44px;height:44px}
.pk-dot{position:absolute;top:14px;left:14px;width:16px;height:16px;background:#00C853;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 3px rgba(0,200,83,0.2),0 2px 8px rgba(0,200,83,0.4);z-index:3}
.pk-p{position:absolute;top:0;left:0;width:44px;height:44px;border-radius:50%;background:rgba(0,200,83,0.08);animation:pul 2s ease-out infinite}
.pk-r{position:absolute;top:0;left:0;width:44px;height:44px;border-radius:50%;border:2px solid rgba(0,200,83,0.25);animation:pul 2s ease-out 0.6s infinite}
.pk-l{position:absolute;top:-28px;left:50%;transform:translateX(-50%);font:800 10px/1 system-ui,sans-serif;padding:3px 10px;border-radius:10px;background:#00C853;color:#fff;letter-spacing:0.8px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.15)}
.pk-l::after{content:'';position:absolute;bottom:-4px;left:50%;margin-left:-4px;border:4px solid transparent;border-top-color:#00C853}
.dp{position:relative;width:28px;height:40px}
.dp-pin{width:24px;height:24px;background:linear-gradient(135deg,#FF3B30,#FF6259);border:3px solid #fff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 3px 10px rgba(255,59,48,0.35)}
.dp-pin::after{content:'';position:absolute;top:5px;left:5px;width:8px;height:8px;background:#fff;border-radius:50%}
.dp-s{width:14px;height:4px;margin:3px auto 0;background:rgba(0,0,0,0.08);border-radius:50%}
.dp-l{position:absolute;top:-28px;left:50%;transform:translateX(-50%);font:800 10px/1 system-ui,sans-serif;padding:3px 10px;border-radius:10px;background:#FF3B30;color:#fff;letter-spacing:0.8px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.15)}
.dp-l::after{content:'';position:absolute;bottom:-4px;left:50%;margin-left:-4px;border:4px solid transparent;border-top-color:#FF3B30}
@keyframes pul{0%{transform:scale(1);opacity:0.5}100%{transform:scale(2.5);opacity:0}}
</style>
</head><body><div id="map"></div>
<script>
var map=L.map('map',{zoomControl:false,attributionControl:false});
L.tileLayer('https://api.maptiler.com/maps/streets-v2/{z}/{x}/{y}.png?key=${MAPTILER_API_KEY}',{maxZoom:19,tileSize:512,zoomOffset:-1}).addTo(map);
L.control.zoom({position:'topright'}).addTo(map);

var P=[${lat},${lng}];
var hasD=${dropoffLocation?'true':'false'};
var showLabel=${showPickupLabel?'true':'false'};
var D=[${dropoffLocation?.latitude||0},${dropoffLocation?.longitude||0}];
var hasDv=${driverLocation?'true':'false'};
var Dv=[${driverLocation?.latitude||0},${driverLocation?.longitude||0}];
var RL=${routeInline};

// Pickup
var pkHtml=showLabel?'<div class="pk"><div class="pk-p"></div><div class="pk-r"></div><div class="pk-dot"></div><div class="pk-l">PICKUP</div></div>':'<div class="pk"><div class="pk-p"></div><div class="pk-r"></div><div class="pk-dot" style="background:#4285F4"></div></div>';
L.marker(P,{icon:L.divIcon({className:'',html:pkHtml,iconSize:[44,44],iconAnchor:[22,22]}),zIndexOffset:1000}).addTo(map);

// Dropoff
if(hasD){
  L.marker(D,{icon:L.divIcon({className:'',html:'<div class="dp"><div class="dp-l">DROP</div><div class="dp-pin"></div><div class="dp-s"></div></div>',iconSize:[28,40],iconAnchor:[14,40]}),zIndexOffset:900}).addTo(map);
}

// Driver
if(hasDv){
  L.marker(Dv,{icon:L.divIcon({className:'',html:'<div style="font-size:26px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3))">🚗</div>',iconSize:[26,26],iconAnchor:[13,13]}),zIndexOffset:800}).addTo(map);
}

// Draw route function
function drawRoute(coords){
  if(!coords||coords.length<2)return;
  // Outer glow
  L.polyline(coords,{color:'rgba(0,0,0,0.04)',weight:18,lineCap:'round',lineJoin:'round'}).addTo(map);
  // Shadow
  L.polyline(coords,{color:'rgba(0,0,0,0.1)',weight:9,lineCap:'round',lineJoin:'round'}).addTo(map);
  // Main dark line
  L.polyline(coords,{color:'#1A1A2E',weight:5,opacity:0.9,lineCap:'round',lineJoin:'round'}).addTo(map);
  // Animated yellow dashes
  var dash=L.polyline(coords,{color:'#FFCB05',weight:2.5,opacity:0.9,dashArray:'8,14',lineCap:'round',lineJoin:'round'}).addTo(map);
  var off=0;
  setInterval(function(){off--;dash.setStyle({dashOffset:off})},35);
  // Fit bounds to route
  map.fitBounds(L.latLngBounds(coords),{padding:[50,50],maxZoom:15});
}

// If route coords provided from React, draw them
if(RL.length>1){
  drawRoute(RL);
}
// If we have dropoff, ALWAYS fetch from OSRM as well (backup)
else if(hasD){
  var url='https://router.project-osrm.org/route/v1/driving/'+P[1]+','+P[0]+';'+D[1]+','+D[0]+'?overview=full&geometries=geojson';
  console.log('Fetching OSRM route:',url);
  fetch(url)
    .then(function(r){return r.json()})
    .then(function(j){
      console.log('OSRM response:',j.code);
      if(j.code==='Ok'&&j.routes&&j.routes[0]){
        var rc=j.routes[0].geometry.coordinates.map(function(c){return[c[1],c[0]]});
        console.log('Route points:',rc.length);
        drawRoute(rc);
      }
    })
    .catch(function(e){
      console.error('OSRM error:',e);
      // Draw straight line as fallback
      drawRoute([P,D]);
    });
}

// Set initial view
if(!hasD){
  map.setView(P,15);
} else if(RL.length<=1){
  // Temporary fit while waiting for OSRM
  var bds=L.latLngBounds([P,D]);
  map.fitBounds(bds,{padding:[50,50],maxZoom:15});
}
<\/script></body></html>`;

  return (
    <View style={styles.container}>
      <iframe
        key={iframeKey}
        srcDoc={html}
        style={{width:'100%',height:'100%',border:'none',position:'absolute',top:0,left:0}}
        title="RapidGo Map"
      />
      <View style={styles.overlay}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject },
  overlay: { position:'absolute',top:0,left:0,right:0,bottom:0,pointerEvents:'box-none' },
});

export default MapViewComponent;
