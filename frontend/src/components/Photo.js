import React, { useState } from 'react';
import ImageStitch from './ImageStitch';

// Photo téléversée (URL du backend) ; à défaut, image de remplacement Stitch
const Photo = ({ url, fallback, className = '', alt = '' }) => {
  const [cassee, setCassee] = useState(false);
  if (url && !cassee) return <img className={className} src={url} alt={alt} loading="lazy" onError={() => setCassee(true)} />;
  return fallback ? <ImageStitch nom={fallback} className={className} alt={alt} /> : null;
};

export default Photo;
