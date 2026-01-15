import { useState, type FormEvent } from "react";
import { toast } from "sonner";

export default function LoginPage() {
  const submitAndGetToken = async (e: FormEvent) => {
    toast.success("Clicked!");
  };
  return (
    <div className="absolute inset-0 flex justify-center">
      <div className="flex flex-col justify-center text-center">
        <div>
          <h1 className="font-bold text-2xl">登入校務系統 (好看版)</h1>
          <form
            className="flex flex-col"
            onSubmit={(e) => {
              e.preventDefault();
              submitAndGetToken(e);
            }}
          >
            <label className="text-left ml-5">學號</label>
            <input
              type="text"
              className="cs"
              required
              name="user"
              id="user"
              placeholder="Ex: 51621201"
            />
            <label className="text-left ml-5">密碼</label>
            <input
              type="password"
              className="cs"
              required
              name="pwd"
              id="pwd"
              placeholder="********"
            />
            <button className="cs">送出</button>
            <div className="flex flex-row gap-2 justify-center text-center">
              <span>(非學校提供服務!)</span>
              <span>|</span>
              <a
                href="https://garden.yhw.tw/blog/plywr-tpcu-about"
                className="cs"
                target="_blank"
              >
                關於此服務
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
