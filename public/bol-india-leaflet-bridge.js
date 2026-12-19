/*
 * Bol India ↔ Leaflet adapter bridge
 * Targets Leaflet 1.9.x (the version used by the current Bol India prototype).
 * This is an application adapter, not a fork or modification of Leaflet.
 */
(function (global) {
  'use strict';

  class BolIndiaLeafletBridge {
    constructor(map, options = {}) {
      if (!global.L || !map) throw new Error('Leaflet and an initialized map are required.');
      this.map = map;
      this.options = options;
      this.mode = 'earth';
      this.filmLayer = global.L.layerGroup().addTo(map);
      this.geoJsonLayers = new Map();
      this.listeners = new Map();
    }

    on(eventName, callback) {
      if (!this.listeners.has(eventName)) this.listeners.set(eventName, new Set());
      this.listeners.get(eventName).add(callback);
      return () => this.listeners.get(eventName)?.delete(callback);
    }

    emit(eventName, detail) {
      (this.listeners.get(eventName) || []).forEach(fn => {
        try { fn(detail); } catch (error) { console.error('[BolIndiaBridge]', error); }
      });
      global.dispatchEvent(new CustomEvent(`bolindia:${eventName}`, { detail }));
    }

    setMode(mode) {
      if (!['earth', 'cinema', 'universe'].includes(mode)) throw new Error(`Unknown map mode: ${mode}`);
      this.mode = mode;
      this.emit('modechange', { mode });
    }

    // Bol India Universe Pattern → Leaflet marker layer.
    // Only theatrical records with valid coordinates are displayed on the cinema map.
    syncTheatricalFilms(patterns, onSelect) {
      this.filmLayer.clearLayers();
      if (!['cinema', 'universe'].includes(this.mode)) return 0;
      let count = 0;
      for (const film of patterns || []) {
        const lat = Number(film.latitude);
        const lng = Number(film.longitude);
        if (film.stage !== 'theatrical' || !Number.isFinite(lat) || !Number.isFinite(lng)) continue;
        if (Math.abs(lat) > 90 || Math.abs(lng) > 180) continue;

        const marker = global.L.marker([lat, lng]);
        const popup = global.L.DomUtil.create('div', 'bolindia-film-popup');
        const title = global.L.DomUtil.create('strong', '', popup);
        title.textContent = film.title || 'Untitled film';
        const id = global.L.DomUtil.create('div', '', popup);
        id.textContent = film.patternId || film.filmId || 'Universe Pattern';
        const status = global.L.DomUtil.create('small', '', popup);
        status.textContent = 'Theatrical release · map visible';
        marker.bindPopup(popup);
        marker.on('click', () => {
          const detail = { patternId: film.patternId, filmId: film.filmId, film };
          this.emit('filmselect', detail);
          if (typeof onSelect === 'function') onSelect(film.patternId, film);
        });
        marker.addTo(this.filmLayer);
        count++;
      }
      this.emit('filmsync', { count, mode: this.mode });
      return count;
    }

    // Add/replace a named GeoJSON layer from Bol India geographic records.
    setGeoJSONLayer(name, geojson, style = {}) {
      this.removeGeoJSONLayer(name);
      const layer = global.L.geoJSON(geojson, {
        style: feature => ({ ...style, ...(feature?.properties?.style || {}) }),
        pointToLayer: (feature, latlng) => global.L.circleMarker(latlng, {
          radius: 6, color: style.color || '#67d5bd', weight: 2,
          fillOpacity: 0.75
        }),
        onEachFeature: (feature, leafletLayer) => {
          const label = feature?.properties?.name || feature?.properties?.title;
          if (label) leafletLayer.bindTooltip(String(label));
        }
      });
      this.geoJsonLayers.set(name, layer);
      layer.addTo(this.map);
      this.emit('geolayerchange', { name, action: 'added' });
      return layer;
    }

    removeGeoJSONLayer(name) {
      const layer = this.geoJsonLayers.get(name);
      if (layer) this.map.removeLayer(layer);
      this.geoJsonLayers.delete(name);
      this.emit('geolayerchange', { name, action: 'removed' });
    }

    focus(lat, lng, zoom = 13) {
      if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) return false;
      this.map.setView([Number(lat), Number(lng)], zoom);
      this.emit('mapfocus', { latitude: Number(lat), longitude: Number(lng), zoom });
      return true;
    }

    destroy() {
      this.filmLayer.clearLayers();
      this.geoJsonLayers.forEach(layer => this.map.removeLayer(layer));
      this.geoJsonLayers.clear();
      this.listeners.clear();
    }
  }

  global.BolIndiaLeafletBridge = BolIndiaLeafletBridge;
})(window);
