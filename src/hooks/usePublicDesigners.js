import { useEffect, useState } from 'react';
import { api, apiBase } from '../utils/api';

function toStudio(row) {
  const portfolio = [
    ...row.portfolio.map(id => apiBase + '/designer/' + row.public_id + '/portfolio/' + id),
    ...row.images,
  ];
  return {
    id: row.public_id, slug: row.slug, labelName: row.label_name, name: row.label_name,
    featured: row.featured, city: row.city, bio: row.bio, specialisation: row.specialisation,
    sellerType: row.sellerType, joinedDate: row.joinedDate, yearsExperience: row.yearsExperience,
    status: 'Approved', signatureMotifs: [], rating: 0, followers: row.followers||0, reviewCount: 0,
    portfolioImages: portfolio, avatar: portfolio[0] || '/images/weaver-loom.jpg',
    coverImage: portfolio[1] || portfolio[0] || '/images/weaver-loom.jpg',
  };
}

export function usePublicDesigners() {
  const [studios, setStudios] = useState([]);
  useEffect(() => {
    let controller;
    async function refresh() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      try {
        let cursor = '';
        const result = [];
        do {
          const { data, next } = await api('/designer?limit=100' + cursor, { signal });
          result.push(...data.filter(s=>s.slug!=='xipini-house').map(toStudio));
          cursor = next ? '&before=' + next : '';
        } while (cursor);
        if (!signal.aborted) setStudios(result);
      } catch {
        if (!signal.aborted) setStudios([]);
      }
    }
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('designers-changed', refresh);
    return () => {
      controller?.abort();
      window.removeEventListener('focus', refresh);
      window.removeEventListener('designers-changed', refresh);
    };
  }, []);
  return studios;
}
