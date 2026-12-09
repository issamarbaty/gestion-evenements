import React, { useState } from 'react';
import { URL_API } from '../services/api';
import ImageStitch from './ImageStitch';

export const urlPhoto = (url) => {
  if (!url) return null;
  const match = url.match(/^(?:https?:\/\/[^/]+)?\/storage\/(.+)$/i);
  if (!match) return url;
  return URL_API.replace(/\/api\/?$/, '').replace(/\/$/, '') + '/storage/' + match[1];
};

// Photo téléversée (URL du backend) ; à défaut, image de remplacement Stitch
const Photo = ({ url, fallback, className = '', alt = '' }) => {
  const [cassee, setCassee] = useState(null);
  const source = urlPhoto(url);
  if (source && cassee !== source) return <img className={className} src={source} alt={alt} loading="lazy" onError={() => setCassee(source)} />;
  return fallback ? <ImageStitch nom={fallback} className={className} alt={alt} /> : null;
};

export default Photo;
