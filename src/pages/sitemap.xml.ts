import {loadContent,siteUrl} from '../data/content.mjs';
export function GET(){const base=siteUrl(),data=loadContent();return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+(base&&!data.site.seo.noindex?'<url><loc>'+base+'/</loc></url>':'')+'</urlset>',{headers:{'Content-Type':'application/xml'}});}
