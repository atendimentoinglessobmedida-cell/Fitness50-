import {data,KEY,save} from './main';
import {notify} from './feedback';
import {emptyProduct,type ProductData} from './productWeek';

export const productData = () => data.productV2 ?? emptyProduct();
export function commitProduct(next:ProductData) {
 try {
  if(data.productV2&&data.productV2.version!==1)throw new Error('Versão de planejamento desconhecida.');
  if(!data.productV2){
   const raw=localStorage.getItem(KEY);
   const key=KEY+'-backup-migration-produto-v2';
   if(raw!==null&&localStorage.getItem(key)===null){
    localStorage.setItem(key,raw);
    if(localStorage.getItem(key)!==raw)throw new Error('Falha ao verificar o backup prévio.');
   }
  }
 }catch(error){notify(error instanceof Error?error.message:'Não foi possível criar backup.');return false;}
 if(!save({...data,productV2:next}))return false;
 data.productV2=next;
 return true;
}
