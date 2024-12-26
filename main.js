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
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';

function getColorForId(fid) {
  const colors = [
    '#556B2F', '#5F9EA0', '#ff4500', '#FF8C00',
    '#FFD700', '#3CB371', '#b03060', '#FF1493', '#4B0082', '#00008b', '#800080', '#708090'];
  return colors[fid % colors.length];
}

// Untuk menampilkan polygon Riau dengan data .json
const pekanbaru = new VectorLayer({
  background: '#1a2b39',
  source: new VectorSource({
    format: new GeoJSON(),
    url: 'data/BatasPekanbaruJSON.json'
  }),
  style: function (feature) {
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

const parkirSource = new VectorSource();

const parkir = new VectorLayer({
  source: parkirSource,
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

async function fetchParkirData() {
  try {
    const response = await fetch('http://localhost:3000/api/parkir');
    const data = await response.json();
    console.log('Data from API:', data);
    
    parkirSource.clear();
    
    data.forEach(point => {
      const feature = new Feature({
        geometry: new Point(fromLonLat([point.longitude, point.latitude])),
        Nama_Pemet: point.nama_pemet,
        Foto_Dokum: point.foto_dokum,
        visible: true
      });
      
      parkirSource.addFeature(feature);
    });
  } catch (error) {
    console.error('Error fetching parking data:', error);
  }
}

fetchParkirData();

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

const kecamatanMapping = {
  'rumbai': ['rumbai'],
  'rumbaipesisir': ['rumbaipesisir'],
  'payungsekaki': ['payungsekaki'],
  'senapelan': ['senapelan'],
  'pekanbarukota': ['pekanbarukota'],
  'limapuluh': ['limapuluh', '50'],
  'sukajadi': ['sukajadi'],
  'sail': ['sail'],
  'tenayanraya': ['tenayan raya'],
  'bukitraya': ['bukitraya'],
  'marpoyan': ['marpoyandamai'],
  'tampan': ['tampan'],
};

function determineKecamatan(feature) {
  const address = feature.get('Nama_Pemet').toLowerCase();

  for (const [kecamatan, keywords] of Object.entries(kecamatanMapping)) {
    if (keywords.some(keyword => address.includes(keyword))) {
      return kecamatan;
    }
  }

  return null;
}

function filterPoints() {
  const selectedKecamatan = Array.from(document.querySelectorAll('#filter-section input:checked'))
    .map(checkbox => checkbox.id);

  parkirSource.getFeatures().forEach(feature => {
    const featureKecamatan = determineKecamatan(feature);

    if (featureKecamatan && selectedKecamatan.includes(featureKecamatan)) {
      feature.set('visible', true);
    } else {
      feature.set('visible', false);
    }
  });

  parkir.setStyle(function (feature) {
    if (feature.get('visible') === false) {
      return null; 
    }

    return new Style({
      image: new Icon({
        anchor: [0.5, 46],
        anchorXUnits: 'flaticon',
        anchorYUnits: 'pixels',
        src: 'icon/parkir.png',
        width: 32,
        height: 32
      })
    });
  });
}

document.querySelectorAll('#filter-section input').forEach(checkbox => {
  checkbox.addEventListener('change', filterPoints);
});

filterPoints();

map.on('singleclick', function (evt) {
  const feature = map.forEachFeatureAtPixel(evt.pixel, function (feat) {
    return feat.get('visible') !== false ? feat : null;
  });

  if (feature && feature.get('Nama_Pemet') !== undefined) {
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
    return feature.get('visible') !== false ? feature : null;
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
    return feat.get('visible') !== false ? feat : null;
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