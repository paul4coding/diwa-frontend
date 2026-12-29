import { describe, expect, it } from 'vitest';
import { toLightImages } from '../utils/localImages';

describe('toLightImages', () => {
  it('remplace les anciennes images du site par leur version WebP', () => {
    const json = JSON.stringify([{ image: '/MGRX8.png' }, { logo: '/assets/brands/MG_Logo.png' }, { image: '/sav-bg.jpg' }]);
    expect(JSON.parse(toLightImages(json))).toEqual([
      { image: '/MGRX8.webp' }, { logo: '/assets/brands/MG_Logo.webp' }, { image: '/sav-bg.webp' },
    ]);
  });

  it('ne touche pas aux autres images', () => {
    const json = JSON.stringify({ a: '/hero-1.jpg', b: 'vehicules/images/chevrolet-2.png', c: 'https://exemple.tg/x.png' });
    expect(toLightImages(json)).toBe(json);
  });
});
