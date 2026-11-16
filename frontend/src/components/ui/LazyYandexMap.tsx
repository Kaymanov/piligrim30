'use client';
import { useCopy } from '@/components/providers/HomepageProvider';
import { useState } from 'react';
import { LegalIcon } from './LegalIcon';

export function LazyYandexMap({constructorId,height=300,title='Карта'}:{constructorId:string;height?:number;title?:string}) {
  const t=useCopy();const [active,setActive]=useState(false),[failed,setFailed]=useState(false);
  const iframeSrc=`https://yandex.ru/map-widget/v1/?um=constructor%3A${constructorId}&source=constructor`;
  const staticSrc=`https://api-maps.yandex.ru/services/constructor/1.0/static/?um=constructor%3A${constructorId}&width=600&height=${height}&lang=ru_RU`;
  if(active)return <iframe src={iframeSrc} width="100%" height={height} className="p-map-frame" title={title} loading="lazy"/>;
  return <button type="button" onClick={()=>setActive(true)} className={`p-map-preview${failed?' p-map-preview-fallback':''}`} style={{height}} aria-label={`${t('contact.map')}: ${title}`}>
    {/* A direct external static preview keeps the interactive map unloaded until requested. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {!failed&&<img src={staticSrc} width={600} height={height} alt="" loading="lazy" onError={()=>setFailed(true)} className="p-map-static"/>}
    <span className="p-map-overlay"><span className="p-map-preview-card"><span className="p-feature-icons"><span className="p-icon-well"><LegalIcon name="location-pin-area" size={26}/></span></span><strong>{t('contact.map')}</strong><span>{title}</span></span></span>
  </button>;
}
