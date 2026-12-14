import {NextResponse} from "next/server";
import {Prisma} from "@prisma/client";
import {getCurrentUser} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
export async function POST(){
 if(process.env.NODE_ENV==="production"||process.env.DEMO_MODE!=="true")return NextResponse.json({error:"Demo faucet disabled."},{status:403});
 const user=await getCurrentUser();if(!user)return NextResponse.json({error:"Unauthorized"},{status:401});
 try{await prisma.$transaction(async tx=>{
  const treasury=await tx.user.findUnique({where:{username:"demo_treasury"}});const asset=await tx.asset.findUnique({where:{symbol:"USDT"}});
  if(!treasury||!asset)throw new Error("SEED_REQUIRED");
  const from=await tx.account.findFirst({where:{wallet:{userId:treasury.id},assetId:asset.id}});const to=await tx.account.findFirst({where:{wallet:{userId:user.id},assetId:asset.id}});
  const amount=new Prisma.Decimal("100");if(!from||!to||from.balance.lt(amount))throw new Error("TREASURY_UNAVAILABLE");
  const tr=await tx.transaction.create({data:{type:"DEPOSIT",status:"COMPLETED",assetSymbol:"USDT",amount,receiverId:user.id,description:"Demo faucet credit",completedAt:new Date()}});
  await tx.account.update({where:{id:from.id},data:{balance:{decrement:amount}}});await tx.account.update({where:{id:to.id},data:{balance:{increment:amount}}});
  await tx.ledgerEntry.createMany({data:[{transactionId:tr.id,accountId:from.id,direction:"DEBIT",amount},{transactionId:tr.id,accountId:to.id,direction:"CREDIT",amount}]});
 },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});return NextResponse.json({ok:true,credited:"100",asset:"USDT"});}
 catch{return NextResponse.json({error:"Run database seed first, then retry."},{status:500});}
}
