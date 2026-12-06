const B=require('@babel/standalone');const fs=require('fs');
const src=fs.readFileSync(process.argv[2],'utf8');
const out=B.transform(src,{presets:[['react',{pragma:'React.createElement',pragmaFrag:'React.Fragment'}]],compact:false,retainLines:false}).code;
fs.writeFileSync(process.argv[3],out);console.log('ok',out.length);
