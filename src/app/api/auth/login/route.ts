import {NextResponse} from "next/server";
import bcrypt from "bcryptjs";
import {prisma} from "@/lib/prisma";
import {createSession} from "@/lib/auth";
export async function POST(request:Request){
 const body=await request.json().catch(()=>null);
 if(!body||typeof body.email!=="string"||typeof body.password!=="string")return NextResponse.json({error:"Email and password are required."},{status:400});
 const user=await prisma.user.findUnique({where:{email:body.email.toLowerCase()}});
 if(!user||!user.isActive||!(await bcrypt.compare(body.password,user.passwordHash)))return NextResponse.json({error:"Invalid email or password."},{status:401});
 await createSession(user.id);return NextResponse.json({user:{id:user.id,email:user.email,username:user.username,displayName:user.displayName}});
}
