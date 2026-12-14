import {NextResponse} from "next/server";
import {getCurrentUser} from "@/lib/auth";
export async function GET(){const user=await getCurrentUser();if(!user||!user.isActive)return NextResponse.json({error:"Unauthorized"},{status:401});return NextResponse.json({user});}
