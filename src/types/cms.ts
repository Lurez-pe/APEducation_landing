import type { Announcement, AnnouncementType, HeroSlide } from '../types';
export type UserRole = 'admin' | 'editor' | 'viewer';
export interface UserProfile { id:string; email:string; fullName:string; role:UserRole; isActive:boolean }
export interface HeroSlideRecord extends HeroSlide { slug:string; ctaLabel?:string; ctaHref?:string; sortOrder:number; published:boolean; updatedAt?:string }
export interface HeroSlideInput { id?:string; slug:string; title:string; subtitle?:string; description:string; imageHeroDesktop:string; imageHeroMobile?:string; imageHeroMobileTall?:string; ctaLabel?:string; ctaHref?:string; sortOrder:number; published:boolean }
export interface AnnouncementRecord extends Announcement { sortOrder:number; updatedAt?:string }
export interface AnnouncementInput { id?:string; slug:string; type:AnnouncementType; date:string; title:string; description:string; meta:string; image?:string; video?:string; cta?:{label:string;href:string}|null; featured:boolean; published:boolean; expiresAt?:string; sortOrder:number }
export interface ApiResult<T> { data:T|null; error:string|null; source?:'remote'|'fallback' }
