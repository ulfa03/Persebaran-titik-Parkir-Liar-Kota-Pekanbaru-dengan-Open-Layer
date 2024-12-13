import './style.css';
import { Map, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import { Icon, Style } from 'ol/style.js';
import { Vector as VectorSource } from 'ol/source.js';
import VectorLayer from 'ol/layer/Vector';
import GeoJSON from 'ol/format/GeoJSON.js';
import { fromLonLat } from 'ol/proj.js';
import Overlay from 'ol/Overlay.js';

const container = document.getElementById('popup');
const content_element = document.getElementById('popup-content');
const closer = document.getElementById('popup-closer');
//Create overlay popup
const overlay = new Overlay({
  element: container,
  autoPan: {
    animation: {
      duration: 250,
    },
  },
});
//End.

// Untuk menampilkan polygon Riau dengan data .json
const pekanbaru = new VectorLayer({
  source: new VectorSource({
    format: new GeoJSON(),
    url: 'data/BatasPekanbaruJSON.json'
  })
});

// end.
// Untuk menampilkan titik banjir dan icon

const parkir = new VectorLayer({
  source: new VectorSource({
    format: new GeoJSON(),
    url: 'data/data_parkirConvert.json'
  }),
  style: new Style({
    image: new Icon(({
      anchor: [0.5, 46],
      anchorXUnits: 'flaticon',
      anchorYUnits: 'pixels',
      src: 'icon/parkir.png',
      width: 32,
      height: 32
    }))
  })
});

const map = new Map({
  target: 'map',
  overlays: [overlay],
  layers: [
    new TileLayer({
      source: new OSM(),
    }), pekanbaru, parkir// memanggil variabel data
  ],
  view: new View({
    center: fromLonLat([101.438309, 0.510440]),
    zoom: 13
  })
});

// map.addOverlay(overlay); //untuk menambah overlay
// // JS for click popup
// map.on('singleclick', function (evt) {
//   const feature = map.forEachFeatureAtPixel(evt.pixel, function(feature) {
//     return feature;
//   });
//   if (!feature) {
//     return;
//   }
//   const coordinate = evt.coordinate;
//   const content = '<h3>Alamat: ' + feature.get('Nama Pemetaan');
//   content_element.innerHTML = content;
//   overlay.setPosition(coordinate);
// });

// //Click handler to hide popup
// closer.onclick = function () {
//   overlay.setPosition(undefined);
//   closer.blur();
//   return false;
// };

// map.addOverlay(overlay); //untuk menambah overlay
// JS for click popup
map.on('singleclick', function (evt) {
  const feature = map.forEachFeatureAtPixel(evt.pixel, function (feature) {
    return feature;
  });
  if (!feature) {
    return;
  }
  const coordinate = evt.coordinate;
  const content = '<h3>Nama Titik:</h3>' + '<p>' +feature.get('Nama_Pemet') + '</p><br>' + '<img src="'+feature.get('Foto_Dokum')+'"></img>';
  
  content_element.innerHTML = content;
  overlay.setPosition(coordinate);
});

//Click handler to hide popup
closer.onclick = function () {
  overlay.setPosition(undefined);
  closer.blur();
  return false;
};