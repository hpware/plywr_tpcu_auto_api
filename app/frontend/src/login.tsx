import { useRouter } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";

export default function LoginPage() {
  const router = useRouter();
  const submitAndGetToken = (event: FormEvent<HTMLFormElement>) => {
    toast.promise(
      async () => {
        const startTimer = Date.now();
        // @ts-ignore
        const formData = new FormData(event.currentTarget);
        const username = formData.get("user");
        const password = formData.get("pwd");
        const checkCreds = await fetch("/api/checkCreds", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username,
            password,
          }),
        });

        const response = (await checkCreds.json()) as {
          success?: boolean;
          message?: string;
          accountId?: string;
          error?: string;
        };
        localStorage.setItem("username", String(username!));
        localStorage.setItem("pwd", String(password!));
        router.navigate({
          to: "/",
        });
        const endTimer = Date.now();
        return { ...response, duration: endTimer - startTimer };
      },
      {
        loading: "檢查中...",
        success: (res) =>
          `登入成功！ 帳號是: ${res.accountId}, 運行了 ${res.duration} 秒`,
        error: (err) => `登入失敗：${err.message}`,
      },
    );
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
            <label className="text-left ml-5 block text-sm text-gray-600 mb-1">
              學號
            </label>
            <input
              type="text"
              className="cs"
              required
              name="user"
              id="user"
              placeholder="Ex: 51621201"
            />
            <label className="text-left ml-5 block text-sm text-gray-600 mb-1">
              密碼
            </label>
            <input
              type="password"
              className="cs"
              required
              name="pwd"
              id="pwd"
              placeholder="********"
            />
            <button className="cs" disabled={false}>
              送出
            </button>
            <div className="flex flex-row gap-2 justify-center text-center">
              <span>(非學校提供服務!)</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
