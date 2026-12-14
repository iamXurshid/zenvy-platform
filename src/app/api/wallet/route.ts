import {NextResponse} from "next/server";
import {getCurrentUser} from "@/lib/auth";
import {prisma} from "@/lib/prisma";
export async function GET(){
 const user=await getCurrentUser();if(!user)return NextResponse.json({error:"Unauthorized"},{status:401});
 const wallets=await prisma.wallet.findMany({where:{userId:user.id},include:{accounts:{include:{asset:true}}}});
 return NextResponse.json({wallets:wallets.map(w=>({id:w.id,type:w.type,label:w.label,assets:w.accounts.map(a=>({symbol:a.asset.symbol,name:a.asset.name,balance:a.balance.toString()}))}))});
}
