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
        } else {
          throw new Error("請輸入完整的學年度（3位數）並選擇學期");
        }
      },
      {
        loading: "查詢中...",
        success: "查詢成功",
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
