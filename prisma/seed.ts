import {PrismaClient} from "@prisma/client";
const prisma=new PrismaClient();
async function main(){
 const usdt=await prisma.asset.upsert({where:{symbol:"USDT"},update:{},create:{symbol:"USDT",name:"Tether USD",decimals:6}});
 await prisma.asset.upsert({where:{symbol:"BTC"},update:{},create:{symbol:"BTC",name:"Bitcoin",decimals:8}});
 await prisma.asset.upsert({where:{symbol:"ETH"},update:{},create:{symbol:"ETH",name:"Ethereum",decimals:18}});
 const treasury=await prisma.user.upsert({where:{username:"demo_treasury"},update:{},create:{email:"demo-treasury@zenvy.invalid",username:"demo_treasury",passwordHash:"SYSTEM_ACCOUNT_NO_LOGIN",displayName:"ZENVY Demo Treasury",wallets:{create:{type:"CUSTODIAL",label:"Demo treasury",accounts:{create:{assetId:usdt.id,balance:"1000000"}}}}}});
 console.log("Seeded assets and demo treasury",treasury.id);
}
main().finally(()=>prisma.$disconnect());
