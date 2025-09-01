import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default icon issue with webpack
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Custom red icon for the user's location
const userIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const ProviderMap = ({ providers, userLocation }) => {
  // Center the map on the user's location if available, otherwise use the first provider's location or a default
  const mapCenter = userLocation 
    ? [userLocation.lat, userLocation.lng] 
    : (providers.length > 0 ? [providers[0].latitude, providers[0].longitude] : [22.3072, 73.1812]);

  return (
    <MapContainer center={mapCenter} zoom={12} style={{ height: '100%', width: '100%', borderRadius: '12px' }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {/* Display provider markers */}
      {providers.map(provider => (
        <Marker key={provider.id} position={[provider.latitude, provider.longitude]}>
          <Popup>
            <strong>{provider.name}</strong><br />
            Rating: {provider.rating} ★<br />
            ${provider.price_per_hour}/hr
          </Popup>
        </Marker>
      ))}

      {/* Display user marker */}
      {userLocation && (
        <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
          <Popup>You are here</Popup>
        </Marker>
      )}

      {/* Display dashed lines from user to providers */}
      {userLocation && providers.map(provider => (
        <Polyline
          key={`line-${provider.id}`}
          positions={[
            [userLocation.lat, userLocation.lng],
            [provider.latitude, provider.longitude]
          ]}
          color="gray"
          weight={2}
          opacity={0.7}
          dashArray="5, 10"
        />
      ))}
    </MapContainer>
  );
};

export default ProviderMap;