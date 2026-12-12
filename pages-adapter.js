import {writeFileSync} from 'node:fs';
const production=process.env.NODE_ENV==='production';
export default {
 kit:{
  paths:{base:production?'/beat-projekt':'',relative:false},
  adapter:{
   name:'github-pages',
   async adapt(builder){
    builder.writeClient('docs');
    builder.writePrerendered('docs');
    writeFileSync('docs/.nojekyll','');
   }
  }
 }
};
