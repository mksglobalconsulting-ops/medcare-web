import React from 'react';
import { Image } from 'react-native';
import brand from '../../assets/brand.json'; // proportions des logos, générées par scripts/build-brand-assets.py

/**
 * LOGO MEDCARE
 *  - variant "mark" : emblème seul, le cœur (assets/logo-mark.png)  → petits formats
 *  - variant "full" : emblème + mot Medcare (assets/logo-full.png)
 * Pour changer de logo : remplacez les fichiers du dossier branding/ puis lancez
 *   python3 scripts/build-brand-assets.py
 * Le mot « Med » est bleu marine : à afficher sur fond CLAIR uniquement.
 */
const SOURCES = {
  mark: { src: require('../../assets/logo-mark.png'), ratio: brand.mark },
  full: { src: require('../../assets/logo-full.png'), ratio: brand.full },
};

export default function Logo({ size = 96, variant = 'mark', style }) {
  const { src, ratio } = SOURCES[variant] || SOURCES.mark;
  return <Image source={src} style={[{ width: size, height: size / ratio }, style]} resizeMode="contain" />;
}
