import React from 'react';
import { createRoot } from 'react-dom/client';
import Verity from './figma/Verity';
import './figma/index.css';

function setFigmaHashRoute() {
  const pathname = window.location.pathname;
  const search = new URLSearchParams(window.location.search);
  if (!window.location.hash) {
    const routes = {
      '/explore': '/search',
      '/search': '/search',
      '/businesses': '/discover',
      '/discover': '/discover',
      '/compare': '/compare',
      '/categories': '/categories',
      '/check-website': '/checker',
      '/checker': '/checker',
      '/products': '/products',
      '/services': '/services',
      '/ask': '/ask',
      '/write': '/write',
      '/request-business': '/request-listing',
      '/request-listing': '/request-listing',
      '/write-a-review': '/write',
      '/login': '/auth/signin',
      '/signup': '/auth/signup',
      '/forgot-password': '/auth/forgot',
      '/reset-password': '/auth/reset',
      '/how-it-works': '/how',
      '/how': '/how',
      '/trust': '/trust',
      '/about': '/about',
      '/guidelines': '/guidelines',
      '/help': '/help',
      '/contact': '/contact',
      '/preferences': '/preferences',
      '/cookies': '/cookies',
      '/terms': '/terms',
      '/privacy': '/privacy',
      '/for-businesses': '/for-businesses',
    };

    let route = routes[pathname];
    if (pathname.startsWith('/auth/')) route = pathname;
    if (pathname.startsWith('/write/')) route = pathname;
    if (pathname.startsWith('/compare/')) route = pathname;
    if (pathname.startsWith('/search/')) route = pathname;
    if (!route) {
      if (pathname.startsWith('/categories/')) {
        const parts = pathname.split('/').filter(Boolean);
        const parent = parts[1];
        const child = parts[2];
        route = `/categories/${parent}${child ? `?sub=${encodeURIComponent(child)}` : ''}`;
      } else if (pathname.startsWith('/category/')) {
        const categoryMap = {
          'home-living': 'home',
          'electronics-technology': 'technology',
          'financial-services': 'finance',
          'shopping-fashion': 'shopping',
          'travel-hospitality': 'travel',
          'food-restaurants': 'shopping',
          'health-wellness': 'wellness',
        };
        route = `/categories/${categoryMap[pathname.split('/')[2]] || 'shopping'}`;
      } else if (pathname.startsWith('/company/')) {
        const parts = pathname.split('/').filter(Boolean);
        const slug = parts[1];
        if (parts[2] === 'reviews') {
          route = `/review/${parts[3]}`;
        } else {
          route = `/business/${slug}`;
        }
      } else if (pathname.startsWith('/product/')) {
        const model = pathname.split('/').filter(Boolean)[1];
        route = `/product/${encodeURIComponent(model || '')}`;
      } else if (pathname.startsWith('/service/')) {
        const id = pathname.split('/').filter(Boolean)[1];
        route = `/service/${encodeURIComponent(id || '')}`;
      } else if (pathname.startsWith('/review/')) {
        const id = pathname.split('/').filter(Boolean)[1];
        route = `/review/${encodeURIComponent(id || '')}`;
      } else if (pathname.startsWith('/reviewer/')) {
        route = '/discover';
      }
    }

    if (route) {
      let query = route === '/search' || route === '/discover'
        ? search
        : new URLSearchParams();
      if (route === '/write' && search.get('company')) {
        query = new URLSearchParams();
        query.set('business', search.get('company') || '');
      }
      if (route === '/write' && search.get('product')) {
        window.location.hash = `#/write/products?item=${encodeURIComponent(search.get('product') || '')}`;
        return;
      }
      const qs = query.toString();
      window.history.replaceState({}, '', '/');
      window.location.hash = `#${route}${qs ? `?${qs}` : ''}`;
    }
  }
}

setFigmaHashRoute();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Verity />
  </React.StrictMode>,
);
