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
import { Fill, Stroke, Text } from 'ol/style';

function getColorForId(fid) {
  const colors = ['#006400', '#00008b', '#b03060', '#ff4500', '#ffd700','#7fff00','#00ffff','#ff00ff','#6495ed','#ffdab9','#ff0000','#8b4513'];
  return colors[fid % colors.length];
}



// Untuk menampilkan polygon Riau dengan data .json
const pekanbaru = new VectorLayer({
  background: '#1a2b39',
  source: new VectorSource({
    format: new GeoJSON(),
    url: 'data/BatasPekanbaruJSON.json'
  }),
  style: function(feature) {
    const fid = feature.getId();
    return new Style({
      fill: new Fill({
        color: getColorForId(fid),
      }),
      stroke: new Stroke({
        color: '#333',
        width: 2,
      }),
      text: new Text({
        font: '15px Calibri,sans-serif',
        fill: new Fill({
          color: '#000',
        }),
        stroke: new Stroke({
          color: '#fff',
          width: 3,
        }),
        text: feature.get('NAMOBJ'),
      }),
    });
  },
});

// Untuk menampilkan titik banjir dan icon
const parkir = new VectorLayer({
  source: new VectorSource({
    format: new GeoJSON(),
    url: 'data/data_parkirConvert.json'
  }),
  style: new Style({
    image: new Icon({
      anchor: [0.5, 46],
      anchorXUnits: 'flaticon',
      anchorYUnits: 'pixels',
      src: 'icon/parkir.png',
      width: 32,
      height: 32
    })
  })
});

const popup = new Overlay({
  element: document.getElementById('popup'),
  positioning: 'top-center',
  stopEvent: false,
  offset: [0, -15]
});

const map = new Map({
  target: 'map',
  overlays: [popup],
  layers: [
    new TileLayer({
      source: new OSM()
    }), pekanbaru, parkir
  ],
  view: new View({
    center: fromLonLat([101.438309, 0.510440]),
    zoom: 13
  })
});

map.on('singleclick', function (evt) {
  const feature = map.forEachFeatureAtPixel(evt.pixel, function (feat) {
    return feat;
  });
  if (feature.get('Nama_Pemet') != undefined) {
    const coordinates = feature.getGeometry().getCoordinates();
    const content = '<h3>Nama Titik:</h3>' + '<p>' + feature.get('Nama_Pemet') + '</p><br>' + '<img src="' + feature.get('Foto_Dokum') + '"></img>';
    document.getElementById('popup-content').innerHTML = content;
    popup.setPosition(coordinates);
  } else {
    popup.setPosition(undefined);
  }
});

const featureOverlay = new VectorLayer({
  source: new VectorSource(),
  map: map,
  style: {
    'stroke-color': 'rgba(255, 255, 255, 0.7)',
    'stroke-width': 2,
  },
});

let highlight;

const highlightFeature = function (pixel) {
  const feature = map.forEachFeatureAtPixel(pixel, function (feature) {
    return feature;
  });
  if (feature !== highlight) {
    if (highlight) {
      featureOverlay.getSource().removeFeature(highlight);
    }
    if (feature) {
      featureOverlay.getSource().addFeature(feature);
    }
    highlight = feature;
  }
};

const displayFeatureInfo = function (pixel) {
  const feature = map.forEachFeatureAtPixel(pixel, function (feat) {
    return feat;
  });
  const info = document.getElementById('info');
  if (feature) {
    info.innerHTML = feature.get('NAMOBJ') || '&nbsp;';
  } else {
    info.innerHTML = '&nbsp;';
  }
};

map.on('pointermove', function (evt) {
  if (evt.dragging) {
    popup.setPosition(undefined);
  }
  const pixel = map.getEventPixel(evt.originalEvent);
  highlightFeature(pixel);
  displayFeatureInfo(pixel);
});

const rumbaiCheckbox = document.getElementById('rumbai');
const rumbaiPesisirCheckbox = document.getElementById('rumbaipesisir');
const senapelanCheckbox = document.getElementById('senapelan');
const sukajadiCheckbox = document.getElementById('sukajadi');
const tampanCheckbox = document.getElementById('tampan');
const kotaCheckbox = document.getElementById('kota');
const bukitRayaCheckbox = document.getElementById('bukitraya');
const marpoyanDamaiCheckbox = document.getElementById('marpoyan');
const sailCheckbox = document.getElementById('sail');
const payungsekakiCheckbox = document.getElementById('payungsekaki');
const limapuluhCheckbox = document.getElementById('limapuluh');
const tenayanRayaCheckbox = document.getElementById('tenayanraya');

rumbaiCheckbox.addEventListener('change', function () {

});

rumbaiPesisirCheckbox.addEventListener('change', function () {
  // tambahkan kode untuk menampilkan atau menyembunyikan layer rumbai pesisir
});

senapelanCheckbox.addEventListener('change', function () {
  // tambahkan kode untuk menampilkan atau menyembunyikan layer senapelan
});

sukajadiCheckbox.addEventListener('change', function () {
  // tambahkan kode untuk menampilkan atau menyembunyikan layer sukajadi
});

tampanCheckbox.addEventListener('change', function () {
  // tambahkan kode untuk menampilkan atau menyembunyikan layer tampan
});

kotaCheckbox.addEventListener('change', function () {
  // tambahkan kode untuk menampilkan atau menyembunyikan layer kota
});

bukitRayaCheckbox.addEventListener('change', function () {
  // tambahkan kode untuk menampilkan atau menyembunyikan layer bukit raya
});

marpoyanDamaiCheckbox.addEventListener('change', function () {
  // tambahkan kode untuk menampilkan atau menyembunyikan layer marpoyan damai
});

sailCheckbox.addEventListener('change', function () {
  // tambahkan kode untuk menampilkan atau menyembunyikan layer sail
});

payungsekakiCheckbox.addEventListener('change', function () {
  // tambahkan kode untuk menampilkan atau menyembunyikan layer payungsekaki
});

limapuluhCheckbox.addEventListener('change', function () {
  // tambahkan kode untuk menampilkan atau menyembunyikan layer limapuluh
});

tenayanRayaCheckbox.addEventListener('change', function () {
  // tambahkan kode untuk menampilkan atau menyembunyikan layer tenayan raya
});

