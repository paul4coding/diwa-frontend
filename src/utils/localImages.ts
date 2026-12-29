/**
 * Images du site remplacées par une version WebP légère.
 * Le contenu CMS enregistré avant ce changement cite encore les anciens fichiers.
 */
const LEGACY_IMAGES =
  /\/(sav-bg|mechanic|paralax-ISUZU|paralax1|paralax2|paralaxForShop|chevrolet|MG5|MGRX8|for|dark-section-bg-image|ribbon|ChevroletTahoeExécutif|assets\/moteur|assets\/brands\/(?:MG|BAIC|ISUZU|CHEVROLET)_Logo)\.(?:png|jpg)(?=")/g;

/** Remplace les anciens chemins dans un contenu CMS (JSON). */
export const toLightImages = (json: string) =>
  json.replace(LEGACY_IMAGES, (_match, name) => `/${name}.webp`);
