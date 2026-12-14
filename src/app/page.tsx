import {getCurrentUser} from "@/lib/auth";
import Dashboard from "@/components/Dashboard";
import AuthPanel from "@/components/AuthPanel";
export default async function Home(){const user=await getCurrentUser();return user?<Dashboard initialUser={user}/>:<AuthPanel/>;}
