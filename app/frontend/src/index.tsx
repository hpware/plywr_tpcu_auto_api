import Sidebar from "../components/webSidebar";

export default function Page() {
  const user = localStorage.getItem("username");
  return (
    <div>
      <Sidebar />
      <div className="pt-1 pl-1">
        <span className="font-bold text-2xl pl-3">嗨! {user}!</span>
      </div>
    </div>
  );
}
