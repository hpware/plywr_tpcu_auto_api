import { CalendarDaysIcon, LogOutIcon, MenuIcon } from "lucide-react";
import { Link, useRouter } from "@tanstack/react-router";
import { toast } from "sonner";

export default function Sidebar() {
  const router = useRouter();
  const sideButtons = [
    {
      type: "link",
      to: "/class_schedule",
      icon: CalendarDaysIcon,
      text: "課表",
    },
    /*{
      type: "link",
      to: "/",
      icon: CalendarDaysIcon,
      text: "課表",
    }, */
    {
      type: "action",
      icon: LogOutIcon,
      toFunction: () => {
        localStorage.removeItem("user");
        localStorage.removeItem("pwd");
        router.navigate({ to: "/login" });
        toast.success("已移除登入資訊!");
      },
      text: "登出",
    },
  ];
  return (
    <div className="flex flex-row justify-between px-2 py-1 rounded border bg-stone-400/20 my-2 mx-1">
      {/* title */}
      <div className="my-auto">
        <Link to="/">
          <span>校務 {":>"}</span>
        </Link>
      </div>

      <div className="flex flex-row">
        {sideButtons.map((button, index) => {
          if (button.type === "link") {
            return (
              <Link key={index} to={button.to}>
                <button className="cs flex flex-row gap-1">
                  <button.icon className="p-0.5" />
                  <span className="hidden md:block">{button.text}</span>
                </button>
              </Link>
            );
          } else if (button.type === "action") {
            return (
              <button
                key={index}
                className="cs flex flex-row gap-1"
                onClick={button.toFunction}
              >
                <button.icon className="p-0.5" />
                <span className="hidden md:block">{button.text}</span>
              </button>
            );
          }
        })}
      </div>
    </div>
  );
}
