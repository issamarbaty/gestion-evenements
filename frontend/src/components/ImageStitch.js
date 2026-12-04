import React from 'react';
import { IMAGES } from '../assets/imagesStitch';

// Image originale Stitch : copie locale (public/images/stitch) sinon URL d'origine
const ImageStitch = ({ nom, className = '', alt }) => {
  const img = IMAGES[nom];
  if (!img) return null;
  return (
    <img
      className={className}
      src={img.local}
      alt={alt !== undefined ? alt : img.alt}
      loading="lazy"
      onError={(e) => {
        if (e.currentTarget.dataset.repli) return;
        e.currentTarget.dataset.repli = '1';
        e.currentTarget.src = img.url;
      }}
    />
  );
};

export default ImageStitch;
