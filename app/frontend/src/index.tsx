import { useEffect } from "react";
import { toast } from "sonner";

export default function Page() {
  useEffect(() => {
    toast.success("Loading...");
  }, []);
  return <div className="text-center"></div>;
}
