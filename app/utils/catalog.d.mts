export interface Product {id:number;slug:string;name:string;category:string;price:number;description:string;specs:Record<string,string|undefined>}
export const categories: {
  slug: string
  name: string
  description: string
  pageTitle?: string
  imageAlt?: string
}[]
export function filterProducts(items:Product[],category?:string,sort?:string,search?:string):Product[];
export function price(value:number):string;
export function readCatalogQuery(query: Record<string, unknown>, initialCategory?: string): {
  category: string
  sort: 'default' | 'asc' | 'desc'
}
export function eventPayload(event:string,p:Product):Record<string,unknown>;
