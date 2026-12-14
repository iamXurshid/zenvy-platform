import {NextResponse} from "next/server";
import {Prisma} from "@prisma/client";
import {getCurrentUser} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
import {transferSchema} from "@/lib/validators";
export async function GET(){
 const user=await getCurrentUser();if(!user)return NextResponse.json({error:"Unauthorized"},{status:401});
 const rows=await prisma.transaction.findMany({where:{OR:[{senderId:user.id},{receiverId:user.id}]},orderBy:{createdAt:"desc"},take:30,include:{sender:{select:{username:true}},receiver:{select:{username:true}}}});
 return NextResponse.json({transactions:rows.map(t=>({id:t.id,type:t.type,status:t.status,assetSymbol:t.assetSymbol,amount:t.amount.toString(),sender:t.sender?.username??null,receiver:t.receiver?.username??null,createdAt:t.createdAt.toISOString()}))});
}
export async function POST(request:Request){
 if(process.env.DEMO_MODE!=="true")return NextResponse.json({error:"Demo transfers disabled."},{status:403});
 const sender=await getCurrentUser();if(!sender)return NextResponse.json({error:"Unauthorized"},{status:401});
 const parsed=transferSchema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid transfer details."},{status:400});
 const {recipientUsername,amount,assetSymbol,idempotencyKey}=parsed.data;const value=new Prisma.Decimal(amount);
 if(value.lte(0))return NextResponse.json({error:"Amount must be positive."},{status:400});
 try{
  const result=await prisma.$transaction(async tx=>{
   const prior=await tx.transaction.findUnique({where:{idempotencyKey}});if(prior)return prior;
   const recipient=await tx.user.findUnique({where:{username:recipientUsername.toLowerCase()}});
   if(!recipient||!recipient.isActive)throw new Error("RECIPIENT_NOT_FOUND");
   if(recipient.id===sender.id)throw new Error("SELF_TRANSFER");
   const from=await tx.account.findFirst({where:{wallet:{userId:sender.id},asset:{symbol:assetSymbol}}});
   const to=await tx.account.findFirst({where:{wallet:{userId:recipient.id},asset:{symbol:assetSymbol}}});
   if(!from||!to)throw new Error("ACCOUNT_NOT_FOUND");if(from.balance.lt(value))throw new Error("INSUFFICIENT_FUNDS");
   const tr=await tx.transaction.create({data:{type:"INTERNAL_TRANSFER",status:"COMPLETED",assetSymbol,amount:value,senderId:sender.id,receiverId:recipient.id,idempotencyKey,completedAt:new Date()}});
   await tx.account.update({where:{id:from.id},data:{balance:{decrement:value}}});await tx.account.update({where:{id:to.id},data:{balance:{increment:value}}});
   await tx.ledgerEntry.createMany({data:[{transactionId:tr.id,accountId:from.id,direction:"DEBIT",amount:value},{transactionId:tr.id,accountId:to.id,direction:"CREDIT",amount:value}]});return tr;
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable});
  return NextResponse.json({transaction:{id:result.id,status:result.status}},{status:201});
 }catch(e){const m=e instanceof Error?e.message:"";const map:Record<string,[string,number]>={RECIPIENT_NOT_FOUND:["Recipient not found.",404],SELF_TRANSFER:["Cannot transfer to yourself.",400],ACCOUNT_NOT_FOUND:["Wallet account not found.",400],INSUFFICIENT_FUNDS:["Insufficient demo balance.",400]};const x=map[m];return NextResponse.json({error:x?.[0]??"Transfer failed."},{status:x?.[1]??500});}
}
