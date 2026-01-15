import { type FormEvent } from "react";
import { toast } from "sonner";

export default function LoginPage() {
  const submitAndGetToken = async (e: FormEvent) => {};
  return (
    <div className="absolute inset-0 flex justify-center">
      <div className="flex flex-col justify-center text-center">
        <div>
          <h1 className="font-bold text-2xl">請登入</h1>
          <form
            className="flex flex-col"
            onSubmit={(e) => {
              e.preventDefault();
              submitAndGetToken(e);
            }}
          >
            <label>學號</label>
            <input type="text" />
            <label>密碼</label>
            <input type="password" />
          </form>
        </div>
      </div>
    </div>
  );
}
