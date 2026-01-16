import { useState } from "react";
import TopBar from "../../components/TopBar";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";

export default function ClassSchedule() {
  const [year, setYear] = useState("");
  const [semester, setSemester] = useState("");

  const handleYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // @ts-ignore
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 3) {
      setYear(value);
    }
  }; //getClassSchedule

  const handleSubmit = () => {
    toast.promise(
      async () => {
        if (year.length === 3 && semester) {
          console.log(
            `Fetching schedule for year: ${year}, semester: ${semester}`,
          );

          // Get credentials from localStorage
          const username = localStorage.getItem("username");
          const password = localStorage.getItem("pwd");

          if (!username || !password) {
            throw new Error("找不到登入資訊，請重新登入");
          }

          // Make API call to get class schedule
          const response = await fetch("/api/getClassSchedule", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              username,
              password,
              year,
              semester,
            }),
          });

          const result = (await response.json()) as {
            success?: boolean;
            data?: any;
            message?: string;
            error?: string;
            accountId?: string;
          };

          if (!result.success) {
            throw new Error(result.message || result.error || "查詢失敗");
          }

          console.log("Class schedule data:", result.data);

          // TODO: Display the schedule data in the UI
          // For now, just return success with course count
          const courseCount = result.data?.courses?.length || 0;
          return `成功取得 ${courseCount} 門課程資料`;
        } else {
          throw new Error("請輸入完整的學年度（3位數）並選擇學期");
        }
      },
      {
        loading: "查詢中...",
        success: (message) => message,
        error: (error) => `查詢失敗: ${error.message}`,
      },
    );
  };

  return (
    <div>
      <TopBar />
      <div className="pt-4 pl-4 space-y-4">
        <div>
          <label className="block mb-2 font-medium">
            你想查什麼時候的課表?
          </label>

          <div className="flex gap-4 items-center">
            <div>
              <label className="block text-sm text-gray-600 mb-1">學年度</label>
              <input
                type="text"
                value={year}
                onChange={handleYearChange}
                placeholder="例如: 114"
                className="border border-gray-300 rounded px-3 py-2 w-32"
                maxLength={4}
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">學期</label>
              <select
                value={semester}
                // @ts-ignore
                onChange={(e) => setSemester(e.target.value)}
                className="cs border border-gray-300 rounded px-3 py-2"
              >
                <option value="">選擇學期</option>
                <option value="1">第一學期</option>
                <option value="2">第二學期</option>
              </select>
            </div>

            <button
              onClick={handleSubmit}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 mt-6"
            >
              查詢
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
