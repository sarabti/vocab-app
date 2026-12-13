"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LogOut, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    const { error } = await createClient().auth.signOut();
    if (error) {
      setLoading(false);
      return toast.error(error.message);
    }
    toast.success("Logged out");
    router.push("/login");
    router.refresh();
  }

  return (
    <Button
      variant="destructive"
      onClick={logout}
      disabled={loading}
      size="sm"
      className="w-auto shrink-0"
    >
      {loading ? (
        <Loader2 className="animate-spin" aria-hidden />
      ) : (
        <LogOut aria-hidden />
      )}
      {loading ? "Logging out…" : "Log out"}
    </Button>
  );
}
