import { currentUser } from "@clerk/nextjs/server";
import { supabase } from "@/lib/supabase";

export async function getAuthenticatedUser() {
  const user = await currentUser();
  if (!user) return null;

  // Check if user exists in Supabase
  const { data: existingUser } = await supabase
    .from("users")
    .select("id")
    .eq("id", user.id)
    .single();

  // If not, create them
  if (!existingUser) {
    await supabase.from("users").insert({
      id: user.id,
      email: user.emailAddresses[0].emailAddress,
      display_name: user.firstName ? `${user.firstName} ${user.lastName}` : "User",
    });
  }

  return user;
}