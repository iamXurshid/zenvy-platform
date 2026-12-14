import {NextResponse} from "next/server";
import bcrypt from "bcryptjs";
import {prisma} from "@/lib/prisma";
import {createSession} from "@/lib/auth";
import {registerSchema} from "@/lib/validators";
export async function POST(request:Request){
 try{
  const parsed=registerSchema.safeParse(await request.json());
  if(!parsed.success)return NextResponse.json({error:"Invalid registration details."},{status:400});
  const {email,username,password,displayName}=parsed.data;
  const existing=await prisma.user.findFirst({where:{OR:[{email:email.toLowerCase()},{username:username.toLowerCase()}]}});
  if(existing)return NextResponse.json({error:"Email or username is already registered."},{status:409});
  const passwordHash=await bcrypt.hash(password,12);
  const user=await prisma.user.create({data:{email:email.toLowerCase(),username:username.toLowerCase(),passwordHash,displayName,wallets:{create:{type:"CUSTODIAL",accounts:{create:{asset:{connect:{symbol:"USDT"}}}}}}},select:{id:true,email:true,username:true,displayName:true}});
  await createSession(user.id);return NextResponse.json({user},{status:201});
 }catch{return NextResponse.json({error:"Registration failed. Run migrations and seed first."},{status:500});}
}
